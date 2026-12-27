import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { applyMediaEdit } from './MediaEdits/hooks/applyMediaEdit'
import { clampUploadEditsCrop } from './MediaEdits/hooks/clampUploadEditsCrop'
import { deleteOrphanedEdit } from './MediaEdits/hooks/deleteOrphanedEdit'
import { redirectCreateCropToEdit } from './MediaEdits/hooks/redirectCreateCropToEdit'
import { redirectReplaceToEdit } from './MediaEdits/hooks/redirectReplaceToEdit'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  hooks: {
    beforeOperation: [clampUploadEditsCrop],
    beforeChange: [redirectReplaceToEdit],
    afterChange: [redirectCreateCropToEdit],
    afterRead: [applyMediaEdit],
    afterDelete: [deleteOrphanedEdit],
  },
  endpoints: [
    {
      // The visual editor's admin preview resolves bare media IDs from form state via a
      // plain REST fetch (see src/heros/DefaultHero/AdminPreview.tsx, Secciones/AdminItem.tsx).
      // `GET /api/media/:id` carries this request's own `payloadAPI: 'REST'`, which
      // `applyMediaEdit` deliberately skips (see that hook's comment) — so it was showing the
      // original image instead of the active edit. Calling `findByID` without forwarding
      // `req` makes it build a fresh local request (payloadAPI defaults to `'local'` only
      // when not already set), so the edit swap applies, matching what the public site sees.
      handler: async (req) => {
        const id = req.routeParams?.id as string
        const doc = await req.payload.findByID({ collection: 'media', id, depth: 0 })
        return Response.json(doc)
      },
      method: 'get',
      path: '/:id/with-edit',
    },
  ],
  fields: [
    {
      name: 'mediaEditStatus',
      type: 'ui',
      label: 'Estado de edición',
      admin: {
        position: 'sidebar',
        components: {
          Field: '@/components/admin/MediaEditStatus#MediaEditStatus',
        },
      },
    },
    {
      name: 'alt',
      type: 'text',
      //required: true,
    },
    {
      name: 'imageType',
      type: 'select',
      label: 'Tipo de imagen',
      defaultValue: 'unset',
      options: [
        { label: 'Logo', value: 'logo' },
        { label: 'Galería', value: 'gallery' },
        { label: 'Créditos', value: 'creditos' },
        { label: 'No definido', value: 'unset' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
    {
      name: 'enableLink',
      type: 'checkbox',
      label: 'Redirige a un link',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Si se activa, esta imagen será clicable y redirigirá a la URL indicada.',
      },
    },
    {
      name: 'linkUrl',
      type: 'text',
      label: 'URL de redirección',
      admin: {
        position: 'sidebar',
        condition: (_, siblingData) => Boolean(siblingData?.enableLink),
      },
    },
    {
      name: 'latitude',
      type: 'number',
      label: 'Latitud (GPS)',
      admin: {
        position: 'sidebar',
        description:
          'Extraída automáticamente de los metadatos EXIF de la imagen al subirla, si están disponibles.',
        components: {
          Field: '@/components/admin/GpsCapture#GpsCaptureField',
        },
      },
    },
    {
      name: 'longitude',
      type: 'number',
      label: 'Longitud (GPS)',
      admin: {
        position: 'sidebar',
      },
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    // Allows creating the doc first (via MCP) and attaching the real file in a follow-up update
    filesRequiredOnCreate: false,
    mimeTypes: [
      'image/*',
      'video/*',
      'application/gpx+xml',
      'application/octet-stream',
      'application/xml',
      'text/xml',
      '.gpx',
    ],
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],

    modifyResponseHeaders: ({ headers }) => {
      const isSvg = headers.get('content-disposition')?.toLowerCase().includes('.svg')
      if (isSvg && headers.get('content-type') === 'application/xml') {
        headers.set('content-type', 'image/svg+xml; charset=utf-8')
      }
      return headers
    },
  },
}
