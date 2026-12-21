import coverCats from "../assets/shelf-cats.webp";
import coverSun from "../assets/shelf-sun.webp";
import coverFog from "../assets/shelf-fog.webp";
import coverWhale from "../assets/shelf-whale.webp";
import coverBoats from "../assets/shelf-boats.webp";
import coverGlow from "../assets/shelf-glow.webp";
import coverGhosts from "../assets/shelf-ghosts.webp";
import coverGirl from "../assets/shelf-girl.webp";

/* Shelf screen data — promoted from TEST/shelf-final (V4 active, V3
   reserved). Sample shelf content mirrors the approved reference frames:
   My Shelf fan + 2×2 collections, Bookstore feature + 2×3 genres.
   Static demo data for now (no DB yet); tomorrow a data layer can replace
   these exports without touching the Shelf components. */

export interface ShelfCollection {
  id: string;
  title: string;
  meta: string;
  covers: [string, string, string];
}

export interface ShelfGenre {
  id: string;
  emoji: string;
  title: string;
  sub: string;
}

export interface ShelfFeature {
  title: string;
  sub: string;
  cover: string;
  alt: string;
}

/** Blurred Paper Boats artwork behind the Shelf screen. */
export const SHELF_AMBIENT = coverBoats;

/** My Shelf fan hero covers, back-to-front fan order (a → d). */
export const SHELF_HERO_COVERS: { ghosts: string; fog: string; boats: string; whale: string } = {
  ghosts: coverGhosts,
  fog: coverFog,
  boats: coverBoats,
  whale: coverWhale,
};

/* Read & Finished (paper boats · sunburst · cats), Saved Lines (ghosts ·
   whale · glow), In Progress (fog · big-eye portrait · paper boats),
   Short Essays (glow · sunburst · ghosts). */
export const SHELF_COLLECTIONS: ShelfCollection[] = [
  { id: "finished", title: "Read & Finished", meta: "14 books", covers: [coverBoats, coverSun, coverCats] },
  { id: "lines", title: "Saved Lines", meta: "42 notes", covers: [coverGhosts, coverWhale, coverGlow] },
  { id: "progress", title: "In Progress", meta: "3 books", covers: [coverFog, coverGirl, coverBoats] },
  { id: "essays", title: "Short Essays", meta: "19 essays", covers: [coverGlow, coverSun, coverGhosts] },
];

export const SHELF_FEATURE: ShelfFeature = {
  title: "Paper Boats",
  sub: "Lantern stories carried across dark water.",
  cover: coverBoats,
  alt: "Paper Boats cover: a boy sitting among glowing paper boats on dark water",
};

export const SHELF_GENRES: ShelfGenre[] = [
  { id: "horror", emoji: "💀", title: "Horror", sub: "Beneath the surface" },
  { id: "thriller", emoji: "🔪", title: "Thriller", sub: "Cobalt & stillness" },
  { id: "romance", emoji: "🌹", title: "Romance", sub: "Memory & dusk" },
  { id: "mystery", emoji: "🔍", title: "Mystery", sub: "Curiosity & wonder" },
  { id: "folklore", emoji: "🏮", title: "Folklore", sub: "Morning rituals" },
  { id: "essays", emoji: "🖋️", title: "Essays", sub: "Quiet portraits" },
];
