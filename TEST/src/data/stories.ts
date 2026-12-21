import cover3 from "../assets/cover3.webp";
import cover4 from "../assets/cover4.webp";
import cover6 from "../assets/cover6.webp";

export interface Story {
  img: string;
  tag: string;
  minutes: number;
  author: string;
  title: string;
  excerpt: string;
  /** "r,g,b" triplet — drives ambient glow + coloured card shadow per story */
  glow: string;
}

// SET_A: historical Stitch remote URLs (obsolete obsidian variant).
// SET_B: local Asset covers, same thematic mapping as home-dash
// (Timberline=cover3 windows, Clay=cover6 golden figure, Still=cover4 whale).
export const SET_A: Story[] = [
  {
    img: "https://lh3.googleusercontent.com/aida/ALJJyrAaDQVLFJYO3jdors3p-AmbYE7EY8ARBOnsWjgZr1o074rLBq9oKj8GkUscrqG_aZP-vG0wrFuxaKhxYBpWCTW61g5MOogeQrlx5t60WmmOSFcoyyo3q4L0Zkm4njp3RLMCF3VV3QMlI_8RAuyhYjFcDuByzEFDMATDNcnS1lrVJfH_G3_fKtgcLPOejPlZwBty2Em5cwbZFS8_eTcnlV31S1ZpQlnz9pz9DFkb6ERAGYi6t42GuGtD58MBYqp5",
    tag: "Featured",
    minutes: 3,
    author: "Clara Vance",
    title: "The Architecture of Quiet Attention",
    excerpt: "How unhurried morning pages gently retrain a fragmented mind to linger on a single thought.",
    glow: "168,164,110",
  },
  {
    img: "https://lh3.googleusercontent.com/aida/ALJJyrBV4fnRPqlp3eL3PoN8q36Y8W37QZtOwXUS4qC8mLP3oQW-IfmuZPVLo4ppRwzngAQapLf5_Rc6vHKmNLJxjHZZFHX4nL2WCiMpw5faVk5soq564aeJaaA4QgB77P9_zzFEQOuEN17sn1jrWBPbh6J19Zol_OTHDR2jT0HHfrq_PK4lNt3O3i-zWhHaCtgRgGb7KNNlE1JU4kM2RBa7My-tb9wVedvfH2t0i-YIITEMJsJDaQ-mkadpTxQ4",
    tag: "Up Next",
    minutes: 5,
    author: "Julian Mercer",
    title: "Letters from a Winter Lighthouse",
    excerpt: "Keeper's logs from a solitary headland, written across three weeks of North Atlantic gales.",
    glow: "110,125,140",
  },
  {
    img: "https://lh3.googleusercontent.com/aida/ALJJyrD2KTFjUwKz1lyjAtKrquCQ9ZAhtLuClYd-Lblcr9Rrv2VxTP-TSh7M15WSnDWkFXn40fegSSwJJduTVA9vkjrX_eNNkpdgHN6JeswUdgVHuQhFmWo4aY74vpjoEYwZAHdFS5tKeiYet47WH071XhKImLKbhy-q-my5TQFcyvVQDplJJYx3y7xK41bqJA8RJHGcxfa3WOY19NO-icOkgwkwCLhtUIC7eACLX66FNa8zjdwe9OkoUfMjdjRv1Bw",
    tag: "Up Next",
    minutes: 2,
    author: "Soren Lindqvist",
    title: "Why We Remember Rain on Stone",
    excerpt: "Why petrichor and cool slate unlock deeper autobiographical memory than any photograph.",
    glow: "118,126,112",
  },
];

export const SET_B: Story[] = [
  {
    img: cover3,
    tag: "Featured",
    minutes: 4,
    author: "Elena Rostova",
    title: "First Light on the Timberline",
    excerpt: "Why the quiet hour before sunrise above the tree line resets our sense of scale.",
    glow: "232,168,108",
  },
  {
    img: cover6,
    tag: "Up Next",
    minutes: 6,
    author: "Kenji Sato",
    title: "Patience of Wet Clay",
    excerpt: "What throwing stoneware by hand teaches an impatient mind about unhurried repetition.",
    glow: "214,156,92",
  },
  {
    img: cover4,
    tag: "Warm-up",
    minutes: 3,
    author: "Maren Solberg",
    title: "Still Water Cabin",
    excerpt: "Three quiet evenings by a still mountain lake with only a lantern and a notebook.",
    glow: "70,110,160",
  },
];
