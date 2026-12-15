import stillCover from "../assets/still-water-cabin-cover.webp";
import thumbTimberline from "../assets/thumb-timberline.webp";
import thumbClay from "../assets/thumb-clay.webp";
import thumbStill from "../assets/thumb-still.webp";
import ambTimberline from "../assets/amb-timberline.webp";
import ambClay from "../assets/amb-clay.webp";
import ambStill from "../assets/amb-still.webp";
import timberlineTxt from "../content/first-light-on-the-timberline.md.txt?raw";
import clayTxt from "../content/patience-of-wet-clay.md.txt?raw";
import stillTxt from "../content/still-water-cabin.md.txt?raw";

/* Main catalogue — the three current stories, unified.
   Full texts live verbatim in src/content/*.md.txt (metadata + mini story +
   expanded full story, same format the user supplied for Still Water Cabin).
   Cover artwork (15 Dec 2026 promotion): user Asset covers mapped per story
   (Timberline=cover3 first-light windows, Clay=cover6 golden figure,
   Still=cover4 whale) regenerated into the existing thumb/cover/amb files
   — same fields and consumers, artwork only. Genre is shown on home-card
   pills. No read counters. */

export interface Story {
  slug: string;
  title: string;
  author: string;
  authorInitials: string;
  avatarBg: string;
  avatarFg: string;
  genre: string;
  minutes: number;
  description: string;
  openingLine: string;
  bio: string;
  illustrationCredit: string;
  likes: number;
  /** large detail cover (Still Water: generated baked-text cover) */
  coverImg: string;
  /** card thumbnail (no baked text; = coverImg for the other two) */
  thumbImg: string;
  /** tiny 320px derivative for the blurred ambient washes (Home amb-img,
      mobile halo, app-amb) — same colour field, a fraction of the bytes
      and GPU raster cost of blurring the full artwork (13 Dec 2026 perf). */
  ambImg: string;
  glow: string; // "r,g,b"
  remoteImg: string; // card artwork: local thumb for Timberline/Clay; Still Water still the exact TEST SET_B lh3 url (login-gated for anonymous agents)
  excerpt: string;
  miniParas: string[];
  fullParas: string[];
  /** paragraphs shown sharp before the halfway gate in the mini reader */
  gateSharp: number;
}

function parseParas(section: string): string[] {
  return section
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#") && l !== "---")
        .join(" ")
        .replace(/\*/g, "")
        .trim(),
    )
    .filter(Boolean);
}

function splitTxt(txt: string): { mini: string[]; full: string[] } {
  const parts = txt.split("\n---\n");
  const rest = parts.slice(1).join("\n---\n") || txt;
  const heading = rest.match(/###\s*Full story/i);
  const fullIdx = heading?.index ?? -1;
  const miniSection = fullIdx >= 0 ? rest.slice(0, fullIdx) : rest;
  const fullSection = fullIdx >= 0 ? rest.slice(fullIdx) : "";
  return { mini: parseParas(miniSection), full: parseParas(fullSection) };
}

function wordCount(p: string): number {
  return p.split(/\s+/).filter(Boolean).length;
}

/** First paragraph boundary at/after 50% of mini words (spoiler-safe for all
 *  three stories: premise established, reveal not yet started). */
function gateFor(paras: string[]): number {
  const total = paras.reduce((s, p) => s + wordCount(p), 0);
  let cum = 0;
  for (let i = 0; i < paras.length; i++) {
    cum += wordCount(paras[i]);
    if (cum / total >= 0.5) return Math.min(i + 1, Math.max(1, paras.length - 2));
  }
  return Math.max(1, paras.length - 2);
}

interface RawStory extends Omit<Story, "miniParas" | "fullParas" | "gateSharp"> {
  txt: string;
}

const RAW: RawStory[] = [
  {
    slug: "first-light-on-the-timberline",
    title: "First Light on the Timberline",
    author: "Elena Rostova",
    authorInitials: "ER",
    avatarBg: "#26332B",
    avatarFg: "#F3EFE6",
    genre: "Nature",
    minutes: 4,
    description:
      "Above the last stunted pine, a mountain hut stands where the valley's weather reports arrive a day late and the sunrise can be timed to the minute. Every dawn for eleven summers, its warden has recorded the exact second first light touches the wooden cross on the ridge. Then, on the final morning of the season, the light arrives out of sequence—too early for the cross, already warming the one small tree she planted herself.",
    openingLine: "Above the treeline there is nowhere for the morning to hide.",
    bio: "Elena Rostova is a Slovenian-born mountain ecologist and essayist whose work follows the slow movement of alpine boundaries—treelines, snowlines, the thin places where one climate hands over to another. Her field notes and short essays appear in European nature journals. She spends her summers as a hut warden above the tree line and her winters in Ljubljana, writing both seasons down.",
    illustrationCredit: "Sanna Vilkuna",
    likes: 186,
    coverImg: thumbTimberline,
    thumbImg: thumbTimberline,
    ambImg: ambTimberline,
    remoteImg: thumbTimberline, // user-supplied mountain sunrise thumb (13 Dec 2026), local
    excerpt: 'Why the quiet hour before sunrise above the tree line resets our sense of scale.',
    glow: "232,168,108",
    txt: timberlineTxt,
  },
  {
    slug: "patience-of-wet-clay",
    title: "Patience of Wet Clay",
    author: "Kenji Sato",
    authorInitials: "KS",
    avatarBg: "#33261D",
    avatarFg: "#F3EFE6",
    genre: "Craft",
    minutes: 6,
    description:
      "In a back-room Kyoto studio, an impatient young potter has thrown three hundred cylinders that collapsed at exactly the same height. Her teacher allows her no finished work, no glaze, no firing—only repetition, until the morning the clay in her hands finally stops listening to her hurry. What changes is not the clay. It is the speed at which she is willing to be taught.",
    openingLine: "The wheel remembers impatience longer than the hands do.",
    bio: "Kenji Sato is a Kyoto-born ceramicist and essayist who writes about the discipline of the throwing wheel and the long education of the hands. Trained in a family kiln tradition in Shigaraki, he now divides his time between the studio and teaching beginners who arrive, as he puts it, \"in a great deal of hurry.\" His short prose on craft appears regularly in Japanese and translated journals.",
    illustrationCredit: "Aoi Tachibana",
    likes: 143,
    coverImg: thumbClay,
    thumbImg: thumbClay,
    ambImg: ambClay,
    remoteImg: thumbClay, // user-supplied potter thumb (13 Dec 2026), local
    excerpt: 'What throwing stoneware by hand teaches an impatient mind about unhurried repetition.',
    glow: "214,156,92",
    txt: clayTxt,
  },
  {
    slug: "still-water-cabin",
    title: "Still Water Cabin",
    author: "Maren Solberg",
    authorInitials: "MS",
    avatarBg: "#1C2224",
    avatarFg: "#F3EFE6",
    genre: "Mystery",
    minutes: 3,
    description:
      "Ten miles past the last logging road, a single timber cabin sits beside a mountain lake so windless its surface never ripples. Smoke rises in a dead-straight thread; warm amber light spills from the study window onto the glass-dark water. Every evening, an archivist sits at the desk inside, cataloging silence—until the night he steps onto the porch and notices that the cabin reflected in the lake is four minutes behind the one at his back.",
    openingLine: "The smoke from the stone chimney rose in a plumb line toward the stars, because nothing at Lake Vesper was allowed to move.",
    bio: "Maren Solberg is a Norwegian-born speculative writer and former maritime weather observer whose fiction explores remote geography, acoustic phenomena, and quiet psychological unease. Her short stories have appeared in Nordic literary journals and audio anthologies. She divides her time between Bergen and an off-grid cabin without internet access.",
    illustrationCredit: "Henrik Dalgaard",
    likes: 214,
    coverImg: stillCover,
    thumbImg: thumbStill,
    ambImg: ambStill,
    remoteImg: thumbStill, // local cabin artwork — the old lh3 URL now 302s to a Google login page
    excerpt: 'Three quiet evenings by a still mountain lake with only a lantern and a notebook.',
    glow: "70,110,160",
    txt: stillTxt,
  },
];

export const STORIES: Story[] = RAW.map(({ txt, coverImg, slug, ...meta }) => {
  const { mini, full } = splitTxt(txt);
  return {
    ...meta,
    slug,
    coverImg,
    miniParas: mini,
    fullParas: full,
    gateSharp: gateFor(mini),
  };
});

export function getStory(slug: string): Story {
  return STORIES.find((s) => s.slug === slug) ?? STORIES[0];
}
