/**
 * Curated, production-stable Unsplash imagery for the marketing site.
 *
 * We hot-link specific Unsplash photos (the `images.unsplash.com/photo-…`
 * form), which is permitted by the Unsplash API guidelines and requires no
 * runtime key. URLs are centralized here so art direction can be swapped in
 * one place. Sizing/quality params keep payloads lean while staying crisp on
 * 4K displays.
 */

const tune = (id: string, w = 2400, q = 70) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

export const IMAGERY = {
  /** Full-bleed cinematic hero — calm, deep-blue operations atmosphere. */
  hero: tune('photo-1451187580459-43490279c0fa', 2880, 75),
  /** Secondary CTA band background. */
  ctaBand: tune('photo-1483728642387-6c3bdd6c93e5', 2400, 70),
  /** Product / dashboard ambience. */
  product: tune('photo-1551288049-bebda4e38f71', 1800, 75),
  /** Feature tiles. */
  features: {
    triage: tune('photo-1518770660439-4636190af475', 1200),
    realtime: tune('photo-1504384308090-c894fdcc538d', 1200),
    knowledge: tune('photo-1456513080510-7bf3a84b82f8', 1200),
  },
  /** Customer avatars for social proof. */
  avatars: [
    tune('photo-1500648767791-00dcc994a43e', 256, 80),
    tune('photo-1494790108377-be9c29b29330', 256, 80),
    tune('photo-1507003211169-0a1dd7228f2d', 256, 80),
    tune('photo-1438761681033-6461ffad8d80', 256, 80),
  ],
} as const;

/** Unsplash attribution (kept in the footer to honor API guidelines). */
export const UNSPLASH_ATTRIBUTION = {
  label: 'Photography by Unsplash',
  href: 'https://unsplash.com',
} as const;
