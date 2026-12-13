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

// Artwork URLs are injected verbatim from the Stitch exports
// (today_obsidian_dark.html / fanned_carousel_horizon_gradient_blur/code.html).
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
    img: "https://lh3.googleusercontent.com/aida/ALJJyrAzbN_HxhuvIk5vgKqdOkoxc2sYCWGXZvJQdWtzyqYFmxh8O_U4X3naXDafPXuPz4YDFi84vY73AzY2amJpBefa-a_qezFUli0RLCwk6nf5Ex-lSRdJ8f5xyQC8UKOMq1WzQeeZhKBRIzJvuLBOiW6ytk4VgZfci8A9KHnVQIl-_07r-jy8qttNQlqw1YW8bhmfawAG2fmw9KT97WP4nVtG6OtfCXM8M_81CcCS2EB8oXbprG9Cf0AAGdQ",
    tag: "Featured",
    minutes: 4,
    author: "Elena Rostova",
    title: "First Light on the Timberline",
    excerpt: "Why the quiet hour before sunrise above the tree line resets our sense of scale.",
    glow: "232,168,108",
  },
  {
    img: "https://lh3.googleusercontent.com/aida/ALJJyrAXUe4s2Yyvbgi7J_FgRh0GzxRh2FSfHsSR9Etv3aDAFoR-eTsLmTnpP8MKc_CgSRt_dTeB3lOjHmZl7LFAGA32tv2j0d9_o0_mv2GxVkEa6oKOWxu5EAiU_QikJ-eCkv52prZ4FHr7f6qMzw4DFjlA4D0kcX3tDroqUrd4TyIk6tuw9XwU8AcbOtuoFn3U97OA69x-2COFvdmIZMBsT3t_Bx4J9QvWyYUaYreQbOxVOSszU7K27Z9IwQ9GcWI",
    tag: "Up Next",
    minutes: 6,
    author: "Kenji Sato",
    title: "Patience of Wet Clay",
    excerpt: "What throwing stoneware by hand teaches an impatient mind about unhurried repetition.",
    glow: "196,120,84",
  },
  {
    img: "https://lh3.googleusercontent.com/aida/ALJJyrDi6zAgstOy0YQon5KxKYRv9qkDLdhngR3ZavAXeRFrWYEgo_0U4vQeRKm4ZTusL1ITiR8pv1tYOB0Z7bi1Z5yQ8SRLUwjM1kWF4wYEYPZseTtpVDLlg7YsZHGU7CYbmb-kDjQPCHSJ99dTK6uJksvMYowoSSEq8U1Q3djwme-KW86CVmxnlq8RjEj3YREFOG9lx9apOLN4jAu0TLaJ76QnUzzyohLtuFEcPeSra4HusUDLM0fiMqjhg3E",
    tag: "Warm-up",
    minutes: 3,
    author: "Maren Solberg",
    title: "Still Water Cabin",
    excerpt: "Three quiet evenings by a still mountain lake with only a lantern and a notebook.",
    glow: "88,138,118",
  },
];
