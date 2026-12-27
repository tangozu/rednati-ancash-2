'use client'

import React, { HTMLAttributes } from 'react'
import { motion, type Variants } from 'framer-motion'

import type { DefaultHeroBlock as DefaultHeroBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { Carousel } from '@/components/Carousel'
import { EmailButton } from '@/components/Buttons/emailButton'
import { WhatsappButton } from '@/components/Buttons/whatsappButton'
import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'
import { EditableText } from '@/components/admin/VisualEditor/EditableText'
import { EditableRichText } from '@/components/admin/VisualEditor/EditableRichText'
import { useInAdminPanel } from '@/utilities/InAdminPanelContext'
import { EditableHeroCarousel } from './EditableHeroCarousel'

const EASE = [0.16, 1, 0.3, 1] as const

const imgVariants: Variants = {
  hidden: { scale: 1.1 },
  visible: { scale: 1, transition: { duration: 2.8, ease: [0.22, 1, 0.36, 1] } },
}

const metaVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE, delay: 1.0 } },
}

const titleVariants: Variants = {
  hidden: { opacity: 0, y: 70 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: 1.4 },
  },
}

const subVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE, delay: 2.8 } },
}

const scrollVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 1, ease: EASE, delay: 3.2 } },
}

export const DefaultHero: React.FC<
  DefaultHeroBlockProps & HTMLAttributes<HTMLElement> & { fieldPath?: string }
> = ({
  imagenesDeFondo,
  highlight,
  title,
  subtitleV2,
  emailContact,
  whatsappContact,
  duration,
  location,
  id,
  className,
  fieldPath,
}) => {
  const inAdminPanel = useInAdminPanel()
  const editing = inAdminPanel && Boolean(fieldPath)

  return (
    <section
      id={id}
      className={cn('relative min-h-screen w-full overflow-hidden bg-bg text-cream', className)}
    >
      {editing ? (
        <EditableHeroCarousel path={`${fieldPath}.imagenesDeFondo`} />
      ) : (
        imagenesDeFondo &&
        imagenesDeFondo.length > 0 && (
          <Carousel
            variant="slide"
            autoplay
            autoplayDelay={5000}
            showArrows={false}
            ariaLabel="Imágenes destacadas"
            className="absolute inset-0"
            slides={imagenesDeFondo.map(
              (entry, i) =>
                typeof entry.image === 'object' &&
                entry.image && (
                  <motion.div
                    key={entry.id ?? i}
                    className="h-full w-full"
                    initial="hidden"
                    animate="visible"
                    variants={imgVariants}
                  >
                    <Media
                      imgClassName="h-full w-full object-cover"
                      videoClassName="object-cover object-center h-full w-full"
                      priority
                      resource={entry.image}
                    />
                  </motion.div>
                ),
            )}
          />
        )
      )}

      <div className="mx-auto container ">
        <div className="relative z-10 flex min-h-screen flex-col justify-between w-fit mr-auto px-4 sm:px-8">
          <div className="absolute mt-16 -z-10 inset-0 w-full bg-bg/60" />
          <div className="mt-24 flex flex-col items-start gap-4 mr-auto">
            <motion.div
              className="flex flex-wrap items-center gap-4 sm:gap-5"
              initial="hidden"
              animate="visible"
              variants={metaVariants}
            >
              {editing ? (
                <EditableText
                  as="span"
                  className="text-xs uppercase tracking-[0.28em] text-cream"
                  path={`${fieldPath}.highlight`}
                  placeholder="Destacado…"
                />
              ) : (
                <span className="text-xs uppercase tracking-[0.28em] text-cream">{highlight}</span>
              )}
            </motion.div>

            <motion.h1
              className="max-w-full  font-display text-xl font-black leading-[0.88] tracking-[-0.03em] text-cream sm:max-w-5xl 3xs:text-3xl sm:text-5xl md:text-7xl"
              initial="hidden"
              animate="visible"
              variants={titleVariants}
            >
              {editing ? (
                <EditableText as="span" path={`${fieldPath}.title`} placeholder="Título…" />
              ) : (
                title
              )}
            </motion.h1>

            <motion.div
              className="mt-8 max-w-full sm:max-w-sm md:max-w-md"
              initial="hidden"
              animate="visible"
              variants={subVariants}
            >
              {editing ? (
                <EditableRichText
                  className="wrap-break-word font-body text-earth-accent text-base md:text-lg leading-relaxed"
                  path={`${fieldPath}.subtitleV2`}
                  placeholder="Subtítulo…"
                />
              ) : (
                subtitleV2 && (
                  <RichText
                    data={subtitleV2}
                    enableProse={false}
                    enableGutter={false}
                    className="wrap-break-word font-body text-earth-accent text-base md:text-lg leading-relaxed"
                  />
                )
              )}
            </motion.div>

            <motion.div
              className="mt-10 flex flex-wrap items-center gap-4"
              initial="hidden"
              animate="visible"
              variants={subVariants}
            >
              {emailContact?.email && <EmailButton email={emailContact.email} />}
              {whatsappContact?.phone && <WhatsappButton phone={whatsappContact.phone} />}
            </motion.div>
          </div>

          <motion.div
            className="flex items-center gap-3.5"
            initial="hidden"
            animate="visible"
            variants={scrollVariants}
          >
            <div className="relative h-14 w-px overflow-hidden bg-cream/15">
              <div className="animate-scroll-line absolute inset-x-0 top-0 h-full bg-earth" />
            </div>
            <div className=" flex flex-col items-end gap-1.5 text-right sm:bottom-8 sm:right-8 md:bottom-10 md:right-10">
              {editing ? (
                <>
                  <EditableText
                    as="span"
                    className="text-xs uppercase tracking-[0.2em] text-cream"
                    path={`${fieldPath}.duration`}
                    placeholder="Duración…"
                  />
                  <EditableText
                    as="span"
                    className="text-xs uppercase tracking-[0.2em] text-cream"
                    path={`${fieldPath}.location`}
                    placeholder="Ubicación…"
                  />
                </>
              ) : (
                <>
                  <span className="text-xs uppercase tracking-[0.2em] text-cream">{duration}</span>
                  <span className="text-xs uppercase tracking-[0.2em] text-cream">{location}</span>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
