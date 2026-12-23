import { Product } from "@/types/store";

export const FREE_SHIPPING_THRESHOLD = 4999;
export const STANDARD_SHIPPING_FEE = 250;

export const formatPrice = (num: number): string =>
  "₹" + num.toLocaleString("en-IN");

export const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80";

export const products: Product[] = [
  {
    id: "zub-01",
    name: "Leather Weekender Bag",
    category: "BAGS",
    price: 14900,
    sku: "ZB-01",
    description:
      "Cabin-sized architectural weekender cut from 2.2mm vegetable-tanned bridle hide with solid cast brass buckles and reinforced base studs.",
    dimensions: "54 × 28 × 30 cm",
    material: "2.2mm Full-Grain Bridle Hide / Solid Brass",
    swatches: [
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-02",
    name: "Classic Bifold Wallet",
    category: "WALLETS",
    price: 2950,
    sku: "ZB-02",
    description:
      "Six-slot architectural bifold with skived pockets, full-length currency divider, and hand-burnished beeswax edges.",
    dimensions: "11.2 × 8.8 × 1.1 cm",
    material: "1.4mm Vegetable-Tanned Calfskin / Waxed Linen",
    swatches: [
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://images.unsplash.com/photo-1606503825008-909a67e63c3d?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Saddle",
        hex: "#A46434",
        img: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-03",
    name: "Bridle Leather Belt",
    category: "BELTS",
    price: 3600,
    sku: "ZB-03",
    description:
      "Single-piece 38mm harness leather strap paired with a CNC-milled solid brass roller buckle and hand-creased borders.",
    dimensions: "38mm Width / 4.0mm Thickness",
    material: "4.0mm English Bridle Bend / Solid Brass",
    swatches: [
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-04",
    name: "Structured Tote Bag",
    category: "BAGS",
    price: 11500,
    sku: "ZB-04",
    description:
      "Self-standing vertical tote engineered for 16-inch laptops, featuring hand-riveted shoulder straps and an internal zip pocket.",
    dimensions: "38 × 36 × 13 cm",
    material: "2.0mm Full-Grain Vegetable-Tanned Hide",
    swatches: [
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-05",
    name: "Minimal Card Sleeve",
    category: "WALLETS",
    price: 1850,
    sku: "ZB-05",
    description:
      "Ultra-slim four-card sleeve with central folded-bill slot, saddle-stitched with waxed Irish linen thread.",
    dimensions: "10.0 × 7.2 × 0.5 cm",
    material: "1.2mm Full-Grain Shoulder Hide",
    swatches: [
      {
        name: "Saddle",
        hex: "#A46434",
        img: "https://images.unsplash.com/photo-1606503825008-909a67e63c3d?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-06",
    name: "Reversible Dress Belt",
    category: "BELTS",
    price: 4100,
    sku: "ZB-06",
    description:
      "Dual-face Obsidian and Espresso calfskin dress belt with a twist-lock solid brass buckle for formal and smart-casual wear.",
    dimensions: "32mm Width / 3.2mm Thickness",
    material: "Dual-Layer Calfskin / Cast Brass Twist Buckle",
    swatches: [
      {
        name: "Obsidian / Espresso",
        hex: "#1C1410",
        img: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-07",
    name: "Leather Passport Holder",
    category: "ACCESSORIES",
    price: 2650,
    sku: "ZB-07",
    description:
      "Structured travel folio housing passport, boarding passes, three travel cards, and a brass pen loop.",
    dimensions: "14.2 × 10.5 × 1.0 cm",
    material: "1.6mm Vegetable-Tanned Hide",
    swatches: [
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://images.unsplash.com/photo-1606503825008-909a67e63c3d?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-08",
    name: "Brass Key Fob",
    category: "ACCESSORIES",
    price: 1250,
    sku: "ZB-08",
    description:
      "Hand-stamped bridle leather loop fitted with a solid Japanese-style brass shackle and split ring.",
    dimensions: "11.5 × 2.2 cm",
    material: "3.5mm Bridle Strap / Solid Cast Brass",
    swatches: [
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Saddle",
        hex: "#A46434",
        img: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-09",
    name: "Ambur Leather Boots",
    category: "SHOES",
    price: 5400,
    sku: "ZB-09",
    description:
      "Handcrafted in Tamil Nadu from full-grain leather with stitched leather unit soles and reinforced heel counters.",
    dimensions: "UK 6 – 12 / Goodyear Welted",
    material: "Full-Grain Calfskin / Leather Unit Sole",
    swatches: [
      {
        name: "Espresso",
        hex: "#3D2314",
        img: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=80",
      },
      {
        name: "Obsidian",
        hex: "#0A0A0A",
        img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-10",
    name: "Classic Leather Loafers",
    category: "SHOES",
    price: 4200,
    sku: "ZB-10",
    description:
      "Supple slip-on casual loafers crafted with breathable leather lining and cushioned buffed leather bends.",
    dimensions: "UK 6 – 12 / Hand-Lasted",
    material: "Vegetable-Tanned Upper / Leather Outsole",
    swatches: [
      {
        name: "Cognac",
        hex: "#8B5A2B",
        img: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
  {
    id: "zub-11",
    name: "Artisan Leather Sliders",
    category: "SLIPPERS",
    price: 2150,
    sku: "ZB-11",
    description:
      "Wide-strap vegetable-tanned leather sliders mounted on contoured Kolhapuri-inspired leather soles.",
    dimensions: "UK 6 – 11 / Contoured Footbed",
    material: "Bridle Leather Strap / Buffed Leather Sole",
    swatches: [
      {
        name: "Saddle",
        hex: "#A46434",
        img: "https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=900&q=80",
      },
    ],
  },
];

export const categories = [
  {
    title: "Wallets",
    filter: "WALLETS" as const,
    countLabel: "12 Models",
    img: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Tote Bags",
    filter: "BAGS" as const,
    countLabel: "08 Models",
    img: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Belts",
    filter: "BELTS" as const,
    countLabel: "09 Models",
    img: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Travel Goods",
    filter: "ACCESSORIES" as const,
    countLabel: "15 Models",
    img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
  },
];
