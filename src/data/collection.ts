export type GarmentSize = "XS" | "S" | "M" | "L" | "XL";

export interface Garment {
  id: string;
  indexLabel: string;
  slug: string;
  title: string;
  colorway: string;
  category: string;
  price: number;
  description: string;
  material: string;
  fabricShort: string;
  fit: string;
  fitDetail: string;
  madeIn: string;
  sizes: GarmentSize[];
  unavailableSizes?: GarmentSize[];
  sizeNote: string;
  frontImage: string;
  backImage: string;
  lookbookImage: string;
  /** Subtle per-garment studio wall tone when lifted off the rail */
  studioTone: string;
}

export const COLLECTION: Garment[] = [
  {
    id: "01",
    indexLabel: "01 / 08",
    slug: "hoodie-in-oat",
    title: "Hoodie",
    colorway: "in Oat",
    category: "JERSEY",
    price: 120,
    description:
      "Heavyweight loopback with a double-layer hood. No drawcord, no logo, nothing to fiddle with.",
    material: "Loopback cotton, 480 gsm",
    fabricShort: "480 gsm loopback cotton",
    fit: "Boxy, cropped sleeve",
    fitDetail: "Boxy, dropped shoulder",
    madeIn: "Portugal",
    sizes: ["XS", "S", "M", "L", "XL"],
    sizeNote: "Relaxed boxy cut",
    frontImage: "/images/garments/01-front.png",
    backImage: "/images/garments/01-back.png",
    lookbookImage: "/images/lookbook/cutout-01.png",
    studioTone: "#e7e2da",
  },
  {
    id: "02",
    indexLabel: "02 / 08",
    slug: "overshirt-in-bone",
    title: "Overshirt",
    colorway: "in Bone",
    category: "SHIRTING",
    price: 145,
    description:
      "A shirt cut like a jacket. Two chest pockets, a deep back pleat and a twill that softens with every wash.",
    material: "Heavy cotton twill, 340 gsm",
    fabricShort: "340 gsm cotton twill",
    fit: "Relaxed, drops at the hip",
    fitDetail: "Relaxed, drops at the hip",
    madeIn: "Portugal",
    sizes: ["S", "M", "L", "XL"],
    sizeNote: "Fits true to size",
    frontImage: "/images/garments/02-front.png",
    backImage: "/images/garments/02-back.png",
    lookbookImage: "/images/lookbook/cutout-02.png",
    studioTone: "#ebe7e1",
  },
  {
    id: "03",
    indexLabel: "03 / 08",
    slug: "camp-shirt-in-stone",
    title: "Camp Shirt",
    colorway: "in Stone",
    category: "SHIRTING",
    price: 110,
    description:
      "Stone-washed linen with a flat camp collar. Wear it buttoned to the top or open over a tee.",
    material: "Washed linen, 195 gsm",
    fabricShort: "Washed linen",
    fit: "Straight, long sleeve",
    fitDetail: "Straight, long sleeve",
    madeIn: "Lithuania",
    sizes: ["XS", "S", "M", "L", "XL"],
    unavailableSizes: ["XL"],
    sizeNote: "Fits true to size",
    frontImage: "/images/garments/03-front.png",
    backImage: "/images/garments/03-back.png",
    lookbookImage: "/images/lookbook/cutout-03.png",
    studioTone: "#d7d5d1",
  },
  {
    id: "04",
    indexLabel: "04 / 08",
    slug: "field-jacket-in-moss",
    title: "Field Jacket",
    colorway: "in Moss",
    category: "OUTERWEAR",
    price: 210,
    description:
      "Four bellowed patch pockets in dry-waxed cotton ripstop. Structured enough for the street, light enough for layering.",
    material: "Dry-waxed cotton, 290 gsm",
    fabricShort: "290 gsm waxed cotton",
    fit: "Regular utility cut",
    fitDetail: "Regular, room for knitwear",
    madeIn: "Portugal",
    sizes: ["XS", "S", "M", "L", "XL"],
    sizeNote: "Fits true to size",
    frontImage: "/images/garments/04-front.png",
    backImage: "/images/garments/04-back.png",
    lookbookImage: "/images/lookbook/cutout-04.png",
    studioTone: "#dfe0d9",
  },
  {
    id: "05",
    indexLabel: "05 / 08",
    slug: "overcoat-in-charcoal",
    title: "Overcoat",
    colorway: "in Charcoal",
    category: "OUTERWEAR",
    price: 380,
    description:
      "Single-breasted brushed virgin wool tailored with soft shoulders and a deep back vent. Built to fall clean over everything.",
    material: "Brushed virgin wool, 520 gsm",
    fabricShort: "520 gsm virgin wool",
    fit: "Tailored knee-length drape",
    fitDetail: "Longline, clean shoulder",
    madeIn: "Italy",
    sizes: ["XS", "S", "M", "L", "XL"],
    unavailableSizes: ["XS"],
    sizeNote: "Size down for closer fit",
    frontImage: "/images/garments/05-front.png",
    backImage: "/images/garments/05-back.png",
    lookbookImage: "/images/lookbook/cutout-05.png",
    studioTone: "#dad8d4",
  },
  {
    id: "06",
    indexLabel: "06 / 08",
    slug: "crewneck-in-midnight",
    title: "Crewneck",
    colorway: "in Midnight",
    category: "KNITWEAR",
    price: 165,
    description:
      "Full-fashioned Scottish lambswool knitted in deep heritage cable stitches. Warm without bulk, ribbed to hold its shape.",
    material: "Scottish lambswool, 5 gauge",
    fabricShort: "5-gauge Scottish lambswool",
    fit: "Relaxed raglan shoulder",
    fitDetail: "Relaxed, ribbed cuffs & hem",
    madeIn: "Scotland",
    sizes: ["XS", "S", "M", "L", "XL"],
    sizeNote: "Fits true to size",
    frontImage: "/images/garments/06-front.png",
    backImage: "/images/garments/06-back.png",
    lookbookImage: "/images/lookbook/cutout-06.png",
    studioTone: "#dcdee1",
  },
  {
    id: "07",
    indexLabel: "07 / 08",
    slug: "chore-jacket-in-rust",
    title: "Chore Jacket",
    colorway: "in Rust",
    category: "OUTERWEAR",
    price: 195,
    description:
      "Eight-wale cotton corduroy dyed in warm terracotta. Three reinforced patch pockets, horn buttons, and a crisp workshop drape.",
    material: "Wide-wale corduroy, 380 gsm",
    fabricShort: "380 gsm 8-wale corduroy",
    fit: "Boxy workshop cut",
    fitDetail: "Boxy, straight hem",
    madeIn: "Portugal",
    sizes: ["XS", "S", "M", "L", "XL"],
    sizeNote: "Fits true to size",
    frontImage: "/images/garments/07-front.png",
    backImage: "/images/garments/07-back.png",
    lookbookImage: "/images/lookbook/cutout-07.png",
    studioTone: "#e7dfd8",
  },
  {
    id: "08",
    indexLabel: "08 / 08",
    slug: "bomber-in-pitch",
    title: "Bomber",
    colorway: "in Pitch",
    category: "OUTERWEAR",
    price: 240,
    description:
      "Matte Japanese technical nylon with a light water-repellent finish. Clean welt pockets, tonal zip, and dense merino-blend ribbing.",
    material: "Matte nylon twill, 240 gsm",
    fabricShort: "Matte technical nylon",
    fit: "Cropped, ribbed hem",
    fitDetail: "Cropped waist, roomy sleeve",
    madeIn: "Portugal",
    sizes: ["XS", "S", "M", "L", "XL"],
    sizeNote: "Fits true to size",
    frontImage: "/images/garments/08-front.png",
    backImage: "/images/garments/08-back.png",
    lookbookImage: "/images/lookbook/cutout-08.png",
    studioTone: "#dad8d5",
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: "SHOP",
    links: [
      { label: "Outerwear", filterCategory: "OUTERWEAR" },
      { label: "Shirting", filterCategory: "SHIRTING" },
      { label: "Knitwear", filterCategory: "KNITWEAR" },
      { label: "Jersey", filterCategory: "JERSEY" },
    ],
  },
  {
    heading: "STUDIO",
    links: [
      { label: "About", href: "#studio" },
      { label: "Workshops", href: "#studio" },
      { label: "Journal", href: "#newsletter" },
      { label: "Stockists", href: "#whole-rail" },
    ],
  },
  {
    heading: "HELP",
    links: [
      { label: "Shipping", href: "#newsletter" },
      { label: "Returns", href: "#newsletter" },
      { label: "Repairs", href: "#studio" },
      { label: "Contact", href: "#newsletter" },
    ],
  },
];
