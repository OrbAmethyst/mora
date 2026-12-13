import { SET_B } from "./data/stories";
import stillCover from "./assets/still-water-cabin-cover.jpg";

/* TEST ONLY — detail-page data for the three current stories.
   Still Water Cabin is user-supplied verbatim (TEST/content/still-water-cabin.md.txt).
   The other two were authored to the same template (TEST/content/*.md.txt);
   their detail cover reuses the existing card thumbnail until generated
   covers are supplied, like the baked-text Still Water cover.
   Cover URLs + glow are derived from canonical SET_B — do not copy by hand. */

export interface DetailStory {
  slug: string;
  title: string;
  author: string;
  authorInitials: string;
  avatarBg: string;
  avatarFg: string;
  genre: string; // detail page only — never on thumbnails
  minutes: number;
  description: string;
  bio: string;
  illustrationCredit: string;
  readCount: string;
  likes: number;
  coverImg: string;
  glow: string; // "r,g,b"
}

type Meta = Omit<DetailStory, "coverImg" | "glow">;

const META: Record<string, Meta> = {
  "first-light-on-the-timberline": {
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
    bio: "Elena Rostova is a Slovenian-born mountain ecologist and essayist whose work follows the slow movement of alpine boundaries—treelines, snowlines, the thin places where one climate hands over to another. Her field notes and short essays appear in European nature journals. She spends her summers as a hut warden above the tree line and her winters in Ljubljana, writing both seasons down.",
    illustrationCredit: "Sanna Vilkuna",
    readCount: "2,314",
    likes: 186,
  },
  "patience-of-wet-clay": {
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
    bio: "Kenji Sato is a Kyoto-born ceramicist and essayist who writes about the discipline of the throwing wheel and the long education of the hands. Trained in a family kiln tradition in Shigaraki, he now divides his time between the studio and teaching beginners who arrive, as he puts it, \"in a great deal of hurry.\" His short prose on craft appears regularly in Japanese and translated journals.",
    illustrationCredit: "Aoi Tachibana",
    readCount: "1,962",
    likes: 143,
  },
  "still-water-cabin": {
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
    bio: "Maren Solberg is a Norwegian-born speculative writer and former maritime weather observer whose fiction explores remote geography, acoustic phenomena, and quiet psychological unease. Her short stories have appeared in Nordic literary journals and audio anthologies. She divides her time between Bergen and an off-grid cabin without internet access.",
    illustrationCredit: "Henrik Dalgaard",
    readCount: "1,840",
    likes: 214,
  },
};

const ORDER = ["first-light-on-the-timberline", "patience-of-wet-clay", "still-water-cabin"];

export const DETAIL_STORIES: DetailStory[] = SET_B.map((s, i) => {
  const slug = ORDER[i];
  return {
    ...META[slug],
    coverImg: slug === "still-water-cabin" ? stillCover : s.img,
    glow: s.glow,
  };
});

export function getDetailStory(slug: string | null): DetailStory {
  return DETAIL_STORIES.find((s) => s.slug === slug) ?? DETAIL_STORIES[2];
}
