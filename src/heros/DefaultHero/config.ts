import type { Block } from 'payload'

import { defaultLexical } from '@/fields/defaultLexical'

/**
 * The Hero used to be its own top-level `hero` field (with a `type` select, since the
 * project originally expected more than one hero variant) separate from the page's
 * `layout` blocks array, shown in its own "Hero" admin tab. It's a block now instead,
 * interchangeable with every other content block — addable/removable/reorderable the same
 * way, with `blockType` itself as the discriminator Payload already gives every block, so
 * the old `type` select is gone too. Existing pages' pre-migration `hero` field data is
 * moved into a `defaultHero` block by `scripts/migrate-hero-to-block.ts`.
 */
export const DefaultHero: Block = {
  slug: 'defaultHero',
  interfaceName: 'DefaultHeroBlock',
  labels: {
    singular: 'Hero',
    plural: 'Heroes',
  },
  fields: [
    {
      name: 'imagenesDeFondo',
      type: 'array',
      minRows: 1,
      required: true,
      labels: {
        singular: 'Imagen de fondo',
        plural: 'Imágenes de fondo',
      },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'region',
      type: 'text',
      defaultValue: 'Independencia',
      required: true,
    },
    {
      name: 'highlight',
      type: 'text',
      defaultValue: 'Arte Comunitario',
      required: true,
    },
    {
      name: 'title',
      type: 'text',
      defaultValue: 'SHANCAYÁN',
      required: true,
    },
    {
      name: 'subtitleV2',
      type: 'richText',
      editor: defaultLexical,
      required: true,
    },
    {
      name: 'emailContact',
      type: 'group',
      fields: [
        {
          name: 'email',
          type: 'text',
          defaultValue: '[correo pendiente]',
          required: true,
        },
      ],
    },
    {
      name: 'whatsappContact',
      type: 'group',
      fields: [
        {
          name: 'phone',
          type: 'text',
        },
      ],
    },
    {
      name: 'duration',
      type: 'text',
      defaultValue: '2–3 horas',
      required: true,
    },
    {
      name: 'location',
      type: 'text',
      defaultValue: 'Huaraz · Áncash · Perú',
      required: true,
    },
  ],
}
