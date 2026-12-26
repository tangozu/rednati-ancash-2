import type { CollectionBeforeOperationHook } from 'payload'
import sharp from 'sharp'

/**
 * Four things handled here. Only the focal-point remap (point 3) runs unconditionally;
 * everything else needs `req.file` to exist, which — critically — it usually *doesn't*
 * at this point for a plain re-crop of an existing doc (no new file picked): the admin's
 * crop/focal editor submits only `uploadEdits` query params in that case, and Payload's
 * own internal re-fetch-from-storage (inside `generateFileData`, which runs *after*
 * every `beforeOperation` hook, this one included) is what eventually populates
 * `req.file`. A `create`, or an `update` where the user also replaced the file, always
 * has `req.file` set this early, since the browser attached it directly.
 *
 * 1. Resize-before-crop mismatch: `widthInPixels`/`heightInPixels` are computed
 *    client-side against the *original* image. If `payload-img-convert` (which
 *    *prepends* its own `beforeOperation` hook ahead of whatever a collection already
 *    has, and only runs when `req.file` is present) already shrank `req.file`, those
 *    pixel values are sized for an image much bigger than what's actually left to crop —
 *    `left/top` (derived from the `x`/`y` percentages against the *current*, smaller
 *    image) stay correct, but the requested width/height overshoots it, and the
 *    overflow-clamp below (point 2) saturates it to "the rest of the canvas" — the crop
 *    silently becomes almost the full image width or height ("only the focal point
 *    applied, not the full crop").
 *
 *    Fix: the crop's `width`/`height` *percentages* are also in the query, and are
 *    resolution-independent — `widthInPixels` should equal `crop.width% * originalWidth`.
 *    That lets us back out the resolution the browser actually measured
 *    (`impliedOriginalWidth = widthInPixels / (crop.width / 100)`) and compare it to the
 *    image's current (possibly already-resized) dimensions, giving the exact scale
 *    factor to apply — without needing to know whether or why a resize happened.
 *
 * 2. Rounding overflow: `left`/`top` are derived server-side from the crop `x`/`y`
 *    percentages (`cropImage.js`: `left = floor(x/100 * width)`), independently of
 *    `widthInPixels`/`heightInPixels`. Rounding between the two can push `left + width` a
 *    pixel or two past the image bounds, and Sharp's `extract()` throws
 *    `extract_area: bad extract area`, failing the whole upload.
 *
 *    Fix: trim `widthInPixels`/`heightInPixels` down to whatever still fits past
 *    `left`/`top` — at most a pixel or two smaller, imperceptible to the user.
 *
 * 3. Focal point is relative to the wrong image. The crop UI's focal-point picker
 *    operates on the *original, uncropped* preview, so `uploadEdits.focalPoint.x/y` is a
 *    percentage of that full image. But the focal point is only ever displayed against
 *    the *cropped* result (the `media-edits` doc's own image) — applying the original's
 *    percentage there unchanged points at the wrong spot unless the crop happens to
 *    start at (0, 0), since it's reading the same percentage against a smaller, offset
 *    canvas. The fix is pure percentage arithmetic, no pixel dimensions needed, because
 *    both the crop box and the focal point are already expressed as percentages of the
 *    same source image:
 *
 *      remappedX% = (focalX% - crop.x%) / crop.width%  * 100
 *      remappedY% = (focalY% - crop.y%) / crop.height% * 100
 *
 *    This is stashed on `req.context.remappedFocalPoint` for both operations:
 *    `redirectCreateCropToEdit` (afterChange, create) and `redirectReplaceToEdit`
 *    (beforeChange, update) both read it instead of using the raw, un-remapped
 *    `uploadEdits.focalPoint` / `data.focalX`/`focalY`. Needing no pixel dimensions is
 *    exactly why this one check can't be gated behind `req.file` like the rest — doing
 *    so meant it silently never ran for plain re-crops, which is the common case.
 *
 * 4. Crop-on-create would otherwise bake straight into the "original" — there's no
 *    previous doc yet for `redirectReplaceToEdit` to protect. For `create`, this strips
 *    the crop *and* the focal point out of the query entirely, so Payload saves the
 *    plain, uncropped file as the original with its focal point left at the untouched
 *    default (center) — the user's chosen focal point is only meaningful for the
 *    cropped result, not the pristine original. The crop box (in pixels, already
 *    pixel-corrected per point 1/2) is stashed alongside the remapped focal point on
 *    `req.context` for `redirectCreateCropToEdit` (`afterChange`) to apply itself,
 *    directly onto a `media-edits` doc — a completely separate write, so there's
 *    nothing for it to conflict with.
 */
export const clampUploadEditsCrop: CollectionBeforeOperationHook = async ({ req, operation }) => {
  if (operation !== 'create' && operation !== 'update') return

  const uploadEdits = req.query?.uploadEdits as
    | {
        crop?: { height?: string; width?: string; x?: string; y?: string }
        focalPoint?: { x?: string; y?: string }
        heightInPixels?: string
        widthInPixels?: string
      }
    | undefined

  if (!uploadEdits?.crop) return

  const cropXPct = Number(uploadEdits.crop.x ?? 0)
  const cropYPct = Number(uploadEdits.crop.y ?? 0)
  const cropWidthPct = Number(uploadEdits.crop.width)
  const cropHeightPct = Number(uploadEdits.crop.height)

  // Percentage-only remap — independent of `req.file`, must run even when Payload
  // hasn't populated it yet (the common "re-crop an existing doc" case; see above).
  const focalXPct = isFiniteNumber(uploadEdits.focalPoint?.x) ? Number(uploadEdits.focalPoint?.x) : 50
  const focalYPct = isFiniteNumber(uploadEdits.focalPoint?.y) ? Number(uploadEdits.focalPoint?.y) : 50
  const remappedFocalX =
    cropWidthPct > 0 ? clampPct(((focalXPct - cropXPct) / cropWidthPct) * 100) : 50
  const remappedFocalY =
    cropHeightPct > 0 ? clampPct(((focalYPct - cropYPct) / cropHeightPct) * 100) : 50
  req.context = req.context || {}
  req.context.remappedFocalPoint = { x: Math.round(remappedFocalX), y: Math.round(remappedFocalY) }

  if (!req.file || uploadEdits.widthInPixels == null || uploadEdits.heightInPixels == null) {
    return
  }

  const { height: currentHeight, width: currentWidth } = await sharp(req.file.data).metadata()
  if (!currentWidth || !currentHeight) return

  if (cropWidthPct > 0 && cropHeightPct > 0) {
    const impliedOriginalWidth = Number(uploadEdits.widthInPixels) / (cropWidthPct / 100)
    const impliedOriginalHeight = Number(uploadEdits.heightInPixels) / (cropHeightPct / 100)
    const scaleW = currentWidth / impliedOriginalWidth
    const scaleH = currentHeight / impliedOriginalHeight

    uploadEdits.widthInPixels = String(
      Math.max(1, Math.round(Number(uploadEdits.widthInPixels) * scaleW)),
    )
    uploadEdits.heightInPixels = String(
      Math.max(1, Math.round(Number(uploadEdits.heightInPixels) * scaleH)),
    )
  }

  const left = Math.floor((cropXPct / 100) * currentWidth)
  const top = Math.floor((cropYPct / 100) * currentHeight)

  const maxWidthAfterLeft = Math.max(1, currentWidth - left)
  const maxHeightAfterTop = Math.max(1, currentHeight - top)

  if (Number(uploadEdits.widthInPixels) > maxWidthAfterLeft) {
    uploadEdits.widthInPixels = String(maxWidthAfterLeft)
  }
  if (Number(uploadEdits.heightInPixels) > maxHeightAfterTop) {
    uploadEdits.heightInPixels = String(maxHeightAfterTop)
  }

  if (operation === 'create') {
    req.context.pendingCropForCreate = {
      left,
      top,
      width: Number(uploadEdits.widthInPixels),
      height: Number(uploadEdits.heightInPixels),
    }
    delete uploadEdits.crop
    delete uploadEdits.widthInPixels
    delete uploadEdits.heightInPixels
    delete uploadEdits.focalPoint
  }
}

const isFiniteNumber = (value: string | undefined): boolean =>
  value != null && value !== '' && Number.isFinite(Number(value))

const clampPct = (value: number): number => Math.min(100, Math.max(0, value))
