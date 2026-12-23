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
  isNew: boolean;
  imageUrl: string;
  theme: AeroTheme;
  price: number;
}

export const AERO_SHOES: AeroShoe[] = [
  {
    num: "01",
    colourway: "Slate Black",
    model: "Chelsea Boot",
    isNew: false,
    imageUrl: "/images/shoes/01-chelsea-boot.jpg",
    price: 4950,
    theme: {
      name: "Slate",
      bgA: "#9AA8BD",
      bgB: "#E2E8F1",
      bgDeep: "#6F7F99",
      glow: "#F2F6FB",
      ink: "#1E2A44",
      sub: "#3E4E6A",
      esp: "#1E2A44",
      gold: "#A9C3E6",
      burnt: "#5E7690",
      tip: "#7FA6D6",
      pale: "#EEF2F8",
      sh: "#1E2A44",
      disc: "#EAF0F7",
      keyInk: "#1E2A44",
      hexS: "#1E2A44",
    },
  },
  {
    num: "02",
    colourway: "Teal Navy",
    model: "Boat Shoe",
    isNew: true,
    imageUrl: "/images/shoes/02-boat-shoe.jpg",
    price: 3800,
    theme: {
      name: "Oceanic",
      bgA: "#7DB4D6",
      bgB: "#DDEFF8",
      bgDeep: "#4C8DB8",
      glow: "#F0FAFF",
      ink: "#12304A",
      sub: "#2D5470",
      esp: "#12304A",
      gold: "#6FE0DE",
      burnt: "#1E6E74",
      tip: "#3CC1C0",
      pale: "#EAF6FC",
      sh: "#12304A",
      disc: "#E6F4FA",
      keyInk: "#12304A",
      hexS: "#12304A",
    },
  },
  {
    num: "03",
    colourway: "Olive Suede",
    model: "Suede Loafer",
    isNew: false,
    imageUrl: "/images/shoes/03-suede-loafer.jpg",
    price: 4200,
    theme: {
      name: "Olive",
      bgA: "#BFAF78",
      bgB: "#EFE6C6",
      bgDeep: "#9A8A50",
      glow: "#FBF6E2",
      ink: "#33300F",
      sub: "#57532A",
      esp: "#33300F",
      gold: "#D9D08A",
      burnt: "#5F6A2E",
      tip: "#A3B04E",
      pale: "#F8F3DE",
      sh: "#3D3510",
      disc: "#F3EEDB",
      keyInk: "#33300F",
      hexS: "#33300F",
    },
  },
  {
    num: "04",
    colourway: "British Tan",
    model: "Oxford Classic",
    isNew: false,
    imageUrl: "/images/shoes/04-british-tan.jpg",
    price: 4950,
    theme: {
      name: "British Tan",
      bgA: "#D2A47A",
      bgB: "#F4DEC4",
      bgDeep: "#B07E52",
      glow: "#FFF0DE",
      ink: "#3B2416",
      sub: "#6A4630",
      esp: "#3B2416",
      gold: "#E8BE8C",
      burnt: "#7A4A2A",
      tip: "#C98A55",
      pale: "#FBEBDA",
      sh: "#5A3418",
      disc: "#F6ECE2",
      keyInk: "#3B2416",
      hexS: "#3B2416",
    },
  },
  {
    num: "05",
    colourway: "Cognac",
    model: "Double Monk",
    isNew: false,
    imageUrl: "/images/shoes/05-double-monk.jpg",
    price: 5200,
    theme: {
      name: "Cognac",
      bgA: "#EC8961",
      bgB: "#FBCDAA",
      bgDeep: "#CD5C34",
      glow: "#FFE2C8",
      ink: "#2A1A14",
      sub: "#5A3426",
      esp: "#3A1D0E",
      gold: "#F6A35C",
      burnt: "#C2461A",
      tip: "#FF8A3C",
      pale: "#FCE4D4",
      sh: "#78280E",
      disc: "#F4E9E2",
      keyInk: "#2A1A14",
      hexS: "#3A1D0E",
    },
  },
  {
    num: "06",
    colourway: "Mahogany",
    model: "Tassel Loafer",
    isNew: true,
    imageUrl: "/images/shoes/06-tassel-loafer.jpg",
    price: 4400,
    theme: {
      name: "Mahogany",
      bgA: "#E9705F",
      bgB: "#FCCBC0",
      bgDeep: "#C94A3C",
      glow: "#FFE4DC",
      ink: "#4A1410",
      sub: "#7A2C24",
      esp: "#4A1410",
      gold: "#FF9C88",
      burnt: "#B8322A",
      tip: "#FF6F5B",
      pale: "#FDE3DC",
      sh: "#7A1E14",
      disc: "#FAEAE6",
      keyInk: "#4A1410",
      hexS: "#4A1410",
    },
  },
  {
    num: "07",
    colourway: "Oxblood",
    model: "Brogue Oxford",
    isNew: true,
    imageUrl: "/images/shoes/07-brogue-oxford.jpg",
    price: 5100,
    theme: {
      name: "Oxblood",
      bgA: "#B5586B",
      bgB: "#EDB5C0",
      bgDeep: "#8E3446",
      glow: "#F8DDE3",
      ink: "#3A0E18",
      sub: "#5E2232",
      esp: "#3A0E18",
      gold: "#F3C3C8",
      burnt: "#6E1F2E",
      tip: "#D9707F",
      pale: "#F6DCE1",
      sh: "#4A0E1C",
      disc: "#F6E8EB",
      keyInk: "#3A0E18",
      hexS: "#3A0E18",
    },
  },
];

export const BOX_AR = 1.48;
