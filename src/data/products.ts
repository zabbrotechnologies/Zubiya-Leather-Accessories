import { Product } from "@/types/store";

export const FREE_SHIPPING_THRESHOLD = 4999;
export const STANDARD_SHIPPING_FEE = 250;

export const formatPrice = (num: number): string =>
  "₹" + num.toLocaleString("en-IN");

export const products: Product[] = [
  {
    id: "zub-01",
    name: "Monolith Weekender 45L",
    category: "BAGS",
    price: 14900,
    sku: "ZB-BG-01",
    description:
      "Cabin-sized architectural weekender cut from 2.2mm vegetable-tanned bridle hide with solid cast brass buckles and reinforced base studs.",
    dimensions: "54 × 28 × 30 cm",
    material: "2.2mm Full-Grain Bridle Hide / Solid Brass",
    swatches: [
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://placehold.co/600x700/121212/FFFFFF?text=MONOLITH+WEEKENDER",
      },
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://placehold.co/600x700/8B5A2B/FFFFFF?text=MONOLITH+WEEKENDER",
      },
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://placehold.co/600x700/3D2314/FFFFFF?text=MONOLITH+WEEKENDER",
      },
    ],
  },
  {
    id: "zub-02",
    name: "Apex Bifold Wallet",
    category: "WALLETS",
    price: 2950,
    sku: "ZB-WL-02",
    description:
      "Six-slot architectural bifold with skived pockets, full-length currency divider, and hand-burnished beeswax edges.",
    dimensions: "11.2 × 8.8 × 1.1 cm",
    material: "1.4mm Vegetable-Tanned Calfskin / Waxed Linen",
    swatches: [
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://placehold.co/600x700/8B5A2B/FFFFFF?text=APEX+BIFOLD",
      },
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://placehold.co/600x700/121212/FFFFFF?text=APEX+BIFOLD",
      },
      {
        name: "Saddle",
        hex: "#A46434",
        img: "https://placehold.co/600x700/A46434/FFFFFF?text=APEX+BIFOLD",
      },
    ],
  },
  {
    id: "zub-03",
    name: "Architectural Bridle Belt",
    category: "BELTS",
    price: 3600,
    sku: "ZB-BT-03",
    description:
      "Single-piece 38mm harness leather strap paired with a CNC-milled solid brass roller buckle and hand-creased borders.",
    dimensions: "38mm Width / 4.0mm Thickness",
    material: "4.0mm English Bridle Bend / Solid Brass",
    swatches: [
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://placehold.co/600x700/121212/FFFFFF?text=BRIDLE+BELT",
      },
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://placehold.co/600x700/3D2314/FFFFFF?text=BRIDLE+BELT",
      },
    ],
  },
  {
    id: "zub-04",
    name: "Structured Tote 02",
    category: "BAGS",
    price: 11500,
    sku: "ZB-BG-04",
    description:
      "Self-standing vertical tote engineered for 16-inch laptops, featuring hand-riveted shoulder straps and an internal zip pocket.",
    dimensions: "38 × 36 × 13 cm",
    material: "2.0mm Full-Grain Vegetable-Tanned Hide",
    swatches: [
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://placehold.co/600x700/3D2314/FFFFFF?text=STRUCTURED+TOTE",
      },
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://placehold.co/600x700/8B5A2B/FFFFFF?text=STRUCTURED+TOTE",
      },
    ],
  },
  {
    id: "zub-05",
    name: "Minimalist Card Sleeve",
    category: "WALLETS",
    price: 1850,
    sku: "ZB-WL-05",
    description:
      "Ultra-slim four-card sleeve with central folded-bill slot, saddle-stitched with waxed Irish linen thread.",
    dimensions: "10.0 × 7.2 × 0.5 cm",
    material: "1.2mm Full-Grain Shoulder Hide",
    swatches: [
      {
        name: "Saddle",
        hex: "#A46434",
        img: "https://placehold.co/600x700/A46434/FFFFFF?text=CARD+SLEEVE",
      },
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://placehold.co/600x700/121212/FFFFFF?text=CARD+SLEEVE",
      },
    ],
  },
  {
    id: "zub-06",
    name: "Reversible Dress Belt",
    category: "BELTS",
    price: 4100,
    sku: "ZB-BT-06",
    description:
      "Dual-face Obsidian and Espresso calfskin dress belt with a twist-lock solid brass buckle for formal and smart-casual wear.",
    dimensions: "32mm Width / 3.2mm Thickness",
    material: "Dual-Layer Calfskin / Cast Brass Twist Buckle",
    swatches: [
      {
        name: "Obsidian / Espresso",
        hex: "#1C1410",
        img: "https://placehold.co/600x700/1C1410/FFFFFF?text=DRESS+BELT",
      },
    ],
  },
  {
    id: "zub-07",
    name: "Nomad Passport Folio",
    category: "ACCESSORIES",
    price: 2650,
    sku: "ZB-AC-07",
    description:
      "Structured travel folio housing passport, boarding passes, three travel cards, and a brass pen loop.",
    dimensions: "14.2 × 10.5 × 1.0 cm",
    material: "1.6mm Vegetable-Tanned Hide",
    swatches: [
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://placehold.co/600x700/8B5A2B/FFFFFF?text=PASSPORT+FOLIO",
      },
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://placehold.co/600x700/121212/FFFFFF?text=PASSPORT+FOLIO",
      },
    ],
  },
  {
    id: "zub-08",
    name: "Brass Key Fob",
    category: "ACCESSORIES",
    price: 1250,
    sku: "ZB-AC-08",
    description:
      "Hand-stamped bridle leather loop fitted with a solid Japanese-style brass shackle and split ring.",
    dimensions: "11.5 × 2.2 cm",
    material: "3.5mm Bridle Strap / Solid Cast Brass",
    swatches: [
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://placehold.co/600x700/3D2314/FFFFFF?text=BRASS+KEY+FOB",
      },
      {
        name: "Saddle",
        hex: "#A46434",
        img: "https://placehold.co/600x700/A46434/FFFFFF?text=BRASS+KEY+FOB",
      },
    ],
  },
];

export const categories = [
  {
    title: "Wallets",
    filter: "WALLETS" as const,
    countLabel: "12 Models",
    img: "https://placehold.co/560x680/1A1A1A/FFFFFF?text=WALLETS",
  },
  {
    title: "Tote Bags",
    filter: "BAGS" as const,
    countLabel: "08 Models",
    img: "https://placehold.co/560x680/3D2314/FFFFFF?text=TOTE+BAGS",
  },
  {
    title: "Belts",
    filter: "BELTS" as const,
    countLabel: "09 Models",
    img: "https://placehold.co/560x680/24160F/FFFFFF?text=BELTS",
  },
  {
    title: "Travel Goods",
    filter: "ACCESSORIES" as const,
    countLabel: "15 Models",
    img: "https://placehold.co/560x680/5C381E/FFFFFF?text=TRAVEL+GOODS",
  },
];
