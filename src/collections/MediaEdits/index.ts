import type { CollectionConfig } from 'payload'

import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
import { clampUploadEditsCrop } from './hooks/clampUploadEditsCrop'

/**
 * Holds edited versions of `media` docs so the originals are never modified.
 * A `media` doc with a matching `media-edits` doc (via `originalMedia`) gets its
 * file fields transparently swapped on read — see `./hooks/applyMediaEdit`.
 *
 * `originalMedia` is unique: one active edit per original, so there's never
 * ambiguity about which edit "wins". Delete the edit to instantly restore the original.
 */
export const MediaEdits: CollectionConfig = {
  slug: 'media-edits',
  labels: {
    singular: 'Edición de imagen',
    plural: 'Ediciones de imágenes',
  },
  admin: {
    description:
      'Versiones editadas de imágenes de la colección Media. El original nunca se modifica: borra esta edición para restaurarlo.',
    useAsTitle: 'originalMedia',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  hooks: {
    beforeOperation: [clampUploadEditsCrop],
  },
  fields: [
    {
      name: 'originalMedia',
      type: 'relationship',
      relationTo: 'media',
      label: 'Imagen original',
      required: true,
      unique: true,
      admin: {
        description: 'La imagen de la colección Media que esta edición reemplaza en el sitio.',
      },
    },
  ],
  upload: {
    filesRequiredOnCreate: false,
    mimeTypes: ['image/*'],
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
  },
}
