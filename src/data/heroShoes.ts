export interface AeroTheme {
  name: string;
  bgA: string;
  bgB: string;
  bgDeep: string;
  glow: string;
  ink: string;
  sub: string;
  esp: string;
  gold: string;
  burnt: string;
  tip: string;
  pale: string;
  sh: string;
  disc: string;
  keyInk: string;
  hexS: string;
}

export interface AeroShoe {
  num: string;
  colourway: string;
  model: string;
  imageUrl: string;
  theme: AeroTheme;
}

export const AERO_SHOES: AeroShoe[] = [
  {
    num: "01",
    colourway: "Slate Black",
    model: "Chelsea Boot",
    imageUrl: "/images/shoes/01-chelsea-boot.png",
    theme: {
      name: "Slate",
      bgA: "#7D8794",
      bgB: "#D6DCE4",
      bgDeep: "#4D5561",
      glow: "#EDF1F6",
      ink: "#161B22",
      sub: "#38414E",
      esp: "#161B22",
      gold: "#A8B4C4",
      burnt: "#4D5561",
      tip: "#6F7B8C",
      pale: "#E8ECF1",
      sh: "#161B22",
      disc: "#ECEFF3",
      keyInk: "#161B22",
      hexS: "#161B22",
    },
  },
  {
    num: "02",
    colourway: "Teal Navy",
    model: "Boat Shoe",
    imageUrl: "/images/shoes/02-boat-shoe.png",
    theme: {
      name: "Oceanic",
      bgA: "#5F8FA1",
      bgB: "#D2E6EE",
      bgDeep: "#2D5A6B",
      glow: "#EAF5F9",
      ink: "#0F2B36",
      sub: "#244A59",
      esp: "#0F2B36",
      gold: "#7AC2D6",
      burnt: "#1D5E70",
      tip: "#3A94AD",
      pale: "#E4F2F7",
      sh: "#0F2B36",
      disc: "#E6F1F5",
      keyInk: "#0F2B36",
      hexS: "#0F2B36",
    },
  },
  {
    num: "03",
    colourway: "Olive Suede",
    model: "Suede Loafer",
    imageUrl: "/images/shoes/03-suede-loafer.png",
    theme: {
      name: "Olive",
      bgA: "#9C9864",
      bgB: "#E5E2C4",
      bgDeep: "#696538",
      glow: "#F5F3E0",
      ink: "#2B2910",
      sub: "#4C4924",
      esp: "#2B2910",
      gold: "#C9C484",
      burnt: "#5D5A2A",
      tip: "#8F8A47",
      pale: "#F2F0DC",
      sh: "#2B2910",
      disc: "#EFEEDE",
      keyInk: "#2B2910",
      hexS: "#2B2910",
    },
  },
  {
    num: "04",
    colourway: "British Tan",
    model: "Oxford Classic",
    imageUrl: "/images/shoes/04-british-tan.png",
    theme: {
      name: "British Tan",
      bgA: "#CA8E5B",
      bgB: "#F2D7BC",
      bgDeep: "#945B2C",
      glow: "#FFF0DF",
      ink: "#38200F",
      sub: "#633B1F",
      esp: "#38200F",
      gold: "#E8B788",
      burnt: "#8C4E22",
      tip: "#C47A44",
      pale: "#FAEADB",
      sh: "#4A2710",
      disc: "#F6EAE0",
      keyInk: "#38200F",
      hexS: "#38200F",
    },
  },
  {
    num: "05",
    colourway: "Cognac",
    model: "Double Monk",
    imageUrl: "/images/shoes/05-double-monk.png",
    theme: {
      name: "Cognac",
      bgA: "#C9754B",
      bgB: "#F5CEB8",
      bgDeep: "#8E4320",
      glow: "#FFE5D6",
      ink: "#2E150B",
      sub: "#5B2D1B",
      esp: "#2E150B",
      gold: "#F2A87E",
      burnt: "#9E461F",
      tip: "#DE7C4C",
      pale: "#FCE6D9",
      sh: "#4D1D0A",
      disc: "#F5EAE4",
      keyInk: "#2E150B",
      hexS: "#2E150B",
    },
  },
  {
    num: "06",
    colourway: "Mahogany",
    model: "Tassel Loafer",
    imageUrl: "/images/shoes/06-tassel-loafer.png",
    theme: {
      name: "Mahogany",
      bgA: "#B85C4E",
      bgB: "#F0C6BE",
      bgDeep: "#7E2E22",
      glow: "#FDE4DF",
      ink: "#3B120C",
      sub: "#69281F",
      esp: "#3B120C",
      gold: "#E89A8E",
      burnt: "#8E3124",
      tip: "#C96354",
      pale: "#FBE2DD",
      sh: "#4E150E",
      disc: "#F6E7E4",
      keyInk: "#3B120C",
      hexS: "#3B120C",
    },
  },
  {
    num: "07",
    colourway: "Oxblood",
    model: "Brogue Oxford",
    imageUrl: "/images/shoes/07-brogue-oxford.png",
    theme: {
      name: "Oxblood",
      bgA: "#9C4657",
      bgB: "#E6B8C1",
      bgDeep: "#692130",
      glow: "#F7DDE2",
      ink: "#330C15",
      sub: "#591D2B",
      esp: "#330C15",
      gold: "#DEA3AE",
      burnt: "#6E1F2E",
      tip: "#B8586B",
      pale: "#F5DCE1",
      sh: "#3D0E18",
      disc: "#F5E7EA",
      keyInk: "#330C15",
      hexS: "#330C15",
    },
  },
];

export const BOX_AR = 1.85;
