import coverCats from "../assets/shelf-cats.webp";
import coverSun from "../assets/shelf-sun.webp";
import coverFog from "../assets/shelf-fog.webp";
import coverWhale from "../assets/shelf-whale.webp";
import coverBoats from "../assets/shelf-boats.webp";
import coverGlow from "../assets/shelf-glow.webp";
import coverGhosts from "../assets/shelf-ghosts.webp";
import coverGirl from "../assets/shelf-girl.webp";
import thumbTimberline from "../assets/thumb-timberline.webp";
import thumbClay from "../assets/thumb-clay.webp";
import thumbStill from "../assets/thumb-still.webp";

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
   whale · glow), My Notes (fog · big-eye portrait · paper boats),
   Short Essays (glow · sunburst · ghosts). "My Notes" was formerly
   titled "In Progress" — renamed 24 Dec 2026 so it no longer duplicates
   the fan-hero entry to the /in-progress screen. */
export const SHELF_COLLECTIONS: ShelfCollection[] = [
  { id: "finished", title: "Read & Finished", meta: "14 books", covers: [coverBoats, coverSun, coverCats] },
  { id: "lines", title: "Saved Lines", meta: "42 notes", covers: [coverGhosts, coverWhale, coverGlow] },
  { id: "progress", title: "My Notes", meta: "3 notes", covers: [coverFog, coverGirl, coverBoats] },
  { id: "essays", title: "Short Essays", meta: "19 essays", covers: [coverGlow, coverSun, coverGhosts] },
];

export const SHELF_FEATURE: ShelfFeature = {
  title: "Paper Boats",
  sub: "Lantern stories carried across dark water.",
  cover: coverBoats,
  alt: "Paper Boats cover: a boy sitting among glowing paper boats on dark water",
};

/* Placeholder catalogue cards for the Bookstore Trending / All stories
   sections (carried from TEST Bookstore 2, 24 Dec 2026). The real
   3-story catalogue alone cannot fill 2 Trending rows + a remaining
   grid, so Shelf.tsx prepends the real STORIES (tappable → Detail)
   ahead of these 47 placeholder entries (tappable → "coming soon"
   toast). Artwork cycles the existing cover pool with varied focal
   points; replace entries with real stories as the catalogue grows. */
export interface BookstorePlaceholderCard {
  id: string;
  title: string;
  author: string;
  genre: string;
  minutes: number;
  img: string;
  focus: string;
}

const PLACEHOLDER_IMAGES = [
  coverBoats, coverFog, coverSun, coverGlow, coverWhale, coverCats,
  coverGhosts, coverGirl, thumbTimberline, thumbClay, thumbStill,
];
const PLACEHOLDER_FOCUS = ["50% 24%", "50% 50%", "50% 76%"];

const PLACEHOLDER_BOOKS: Array<[string, string, string, number]> = [
  ["Paper Boats Along the Quay", "June Hartley", "Essay", 12],
  ["Hours Before Noon", "Tomás Rivera", "Short Fiction", 9],
  ["Threshold & Quiet", "Ingrid Voss", "Memoir", 15],
  ["Letters from the Sound", "Anaïs Fournier", "Fiction", 11],
  ["The Whale Road Home", "Erik Halvorsen", "Fiction", 14],
  ["Cats in the Winter Orchard", "Miriam Cho", "Essay", 7],
  ["Ghosts of the Low Tide", "Rowan Ellis", "Mystery", 13],
  ["The Girl Who Kept the Light", "Sofia Marek", "Fiction", 10],
  ["A Field Guide to Vanishing", "Petra Lindqvist", "Nature", 8],
  ["The Night Ferry", "Daniel Okafor", "Fiction", 16],
  ["Salt & Cedar", "Hana Yoshida", "Travel", 9],
  ["What the River Keeps", "Marta Iglesias", "Essay", 11],
  ["The Cartographer's Daughter", "Felix Andersen", "Fiction", 18],
  ["Small Hours in Kyoto", "Ren Takahashi", "Memoir", 8],
  ["The Glass Beekeeper", "Aoife Byrne", "Fiction", 12],
  ["Where the Nightingales Wait", "Oscar Lindgren", "Fiction", 17],
  ["The Salt Road Diaries", "Leila Haddad", "Travel", 14],
  ["Iron & Indigo", "Bruno Ferreira", "Craft", 11],
  ["The Archivist's Cat", "Agnes Whitmore", "Mystery", 7],
  ["Low Sun over Alder Creek", "Walter Pruitt", "Nature", 9],
  ["The Summer the Lake Froze Early", "Astrid Møller", "Fiction", 12],
  ["Marginalia", "Theo Barrett", "Essay", 6],
  ["The Pilgrim's Pocket Atlas", "Yasmin Rahal", "Travel", 13],
  ["Hearth: A Year of Slow Mornings", "Clara Whitfield", "Memoir", 10],
  ["The Signal Fire", "Marcus Hale", "Fiction", 15],
  ["The Lighthouse Keeper's Wife", "Freya Lind", "Mystery", 11],
  ["A Short History of Fog", "Peter Almqvist", "Essay", 8],
  ["The Night Orchard", "Mei-Ling Chen", "Poetry", 7],
  ["Crossings: Borders & Tea", "Omar Farouk", "Travel", 16],
  ["The Woodcutter's Almanac", "Henrik Dahl", "Nature", 9],
  ["Glaze & Ash", "Haruto Ishida", "Craft", 8],
  ["The Quietest Room in Lisbon", "Inês Duarte", "Fiction", 13],
  ["What We Keep in Borrowed Houses", "Margaret Ellison", "Memoir", 12],
  ["The Ferryman's Ledger", "Conor Daly", "Fiction", 14],
  ["Small Mercies of Winter Light", "Sanna Korhonen", "Poetry", 5],
  ["The River Archive", "Tomás Rivera", "Mystery", 15],
  ["Letters I Never Sent to the North", "Astrid Møller", "Essay", 9],
  ["The Orchard at the End of the Road", "Yusuf Adeyemi", "Fiction", 10],
  ["On the Care of Old Wooden Boats", "Nils Bergström", "Craft", 7],
  ["The Last Postcard from Vesper Lake", "Agnes Whitmore", "Fiction", 6],
  ["Wintering in the High Valley", "Katherine May", "Nature", 10],
  ["A Grammar of Rain", "Sanna Korhonen", "Poetry", 6],
  ["The Potter's North Road", "Mei-Ling Chen", "Craft", 9],
  ["Notes on a Slow Train", "Clara Whitfield", "Travel", 10],
  ["The House at Gull Point", "Nils Bergström", "Mystery", 13],
  ["Figments & Feathers", "Isabel Duarte", "Poetry", 5],
  ["The Last Orchard Keeper", "Yusuf Adeyemi", "Fiction", 15],
];

export const BOOKSTORE_PLACEHOLDER_CARDS: BookstorePlaceholderCard[] =
  PLACEHOLDER_BOOKS.map(([title, author, genre, minutes], i) => ({
    id: `placeholder-${i + 1}`,
    title,
    author,
    genre,
    minutes,
    img: PLACEHOLDER_IMAGES[i % PLACEHOLDER_IMAGES.length],
    focus: PLACEHOLDER_FOCUS[Math.floor(i / PLACEHOLDER_IMAGES.length) % PLACEHOLDER_FOCUS.length],
  }));

export const SHELF_GENRES: ShelfGenre[] = [
  { id: "horror", emoji: "💀", title: "Horror", sub: "Beneath the surface" },
  { id: "thriller", emoji: "🔪", title: "Thriller", sub: "Cobalt & stillness" },
  { id: "romance", emoji: "🌹", title: "Romance", sub: "Memory & dusk" },
  { id: "mystery", emoji: "🔍", title: "Mystery", sub: "Curiosity & wonder" },
  { id: "folklore", emoji: "🏮", title: "Folklore", sub: "Morning rituals" },
  { id: "essays", emoji: "🖋️", title: "Essays", sub: "Quiet portraits" },
];
