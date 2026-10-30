export type VendorKind = "food" | "grocery";

export interface ProductOption {
  name: string;
  priceMinor: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  priceMinor: number;
  options?: ProductOption[];
  available?: boolean;
}

export interface Vendor {
  id: string;
  slug: string;
  kind: VendorKind;
  name: string;
  category: string;
  image: string;
  rating: number;
  status: "Open" | "Busy" | "Closed";
  eta: string;
  deliveryMinor: number;
  description: string;
  products: Product[];
}

export const vendors: Vendor[] = [
  {
    id: "mamat",
    slug: "mamat-kitchen",
    kind: "food",
    name: "MamaT Kitchen",
    category: "Nigerian meals",
    image: "/images/jollof-chicken.webp",
    rating: 4.7,
    status: "Open",
    eta: "15–25 mins",
    deliveryMinor: 50000,
    description: "Fresh campus favourites, cooked daily and packed with care.",
    products: [
      {
        id: "jollof",
        name: "Smoky jollof rice",
        description: "Party-style rice with vegetables.",
        category: "Rice",
        image: "/images/catalog/mamat-jollof.webp",
        priceMinor: 260000,
        options: [
          { name: "Grilled chicken", priceMinor: 140000 },
          { name: "Fried plantain", priceMinor: 60000 },
        ],
      },
      {
        id: "fried-rice",
        name: "Fried rice",
        description: "Seasoned rice with crisp vegetables.",
        category: "Rice",
        image: "/images/catalog/mamat-fried-rice-plain.webp",
        priceMinor: 280000,
      },
      {
        id: "pounded-yam",
        name: "Pounded yam & egusi",
        description: "Smooth swallow with rich egusi soup.",
        category: "Swallow",
        image: "/images/catalog/mamat-pounded-yam.webp",
        priceMinor: 320000,
        options: [
          { name: "Beef", priceMinor: 90000 },
          { name: "Goat meat", priceMinor: 130000 },
        ],
      },
      {
        id: "chicken",
        name: "Grilled chicken",
        description: "Spiced, flame-grilled quarter chicken.",
        category: "Proteins",
        image: "/images/catalog/mamat-grilled-chicken.webp",
        priceMinor: 180000,
      },
      {
        id: "zobo",
        name: "Chilled zobo",
        description: "Hibiscus drink, lightly sweetened.",
        category: "Drinks",
        image: "/images/catalog/mamat-zobo.webp",
        priceMinor: 70000,
      },
    ],
  },
  {
    id: "shawarma",
    slug: "campus-shawarma",
    kind: "food",
    name: "Campus Shawarma",
    category: "Shawarma & snacks",
    image: "/images/chicken-shawarma.webp",
    rating: 4.6,
    status: "Busy",
    eta: "25–35 mins",
    deliveryMinor: 80000,
    description: "Hot wraps and quick bites near main campus.",
    products: [],
  },
  {
    id: "frost",
    slug: "frost-and-crumb",
    kind: "food",
    name: "Frost & Crumb",
    category: "Ice cream & treats",
    image: "/images/catalog/frost-ice-cream.png",
    rating: 4.5,
    status: "Closed",
    eta: "Opens tomorrow",
    deliveryMinor: 60000,
    description: "Cold treats and baked favourites.",
    products: [],
  },
  {
    id: "samaru",
    slug: "samaru-provisions",
    kind: "grocery",
    name: "Samaru Provisions",
    category: "Groceries & essentials",
    image: "/images/campus-grocery.webp",
    rating: 4.5,
    status: "Open",
    eta: "10–20 mins",
    deliveryMinor: 70000,
    description: "Everyday groceries and hostel essentials.",
    products: [
      {
        id: "milk",
        name: "Peak milk",
        description: "Full cream milk, 400 g tin.",
        category: "Breakfast",
        image: "/images/catalog/catalog-milk.webp",
        priceMinor: 230000,
      },
      {
        id: "bread",
        name: "Fresh sliced bread",
        description: "Soft family loaf, baked today.",
        category: "Bakery",
        image: "/images/catalog/catalog-bread.webp",
        priceMinor: 120000,
      },
      {
        id: "eggs",
        name: "Fresh eggs",
        description: "One crate, 30 medium eggs.",
        category: "Fresh food",
        image: "/images/catalog/catalog-eggs.webp",
        priceMinor: 550000,
      },
      {
        id: "noodles",
        name: "Instant noodles pack",
        description: "Chicken flavour, pack of ten.",
        category: "Pantry",
        image: "/images/catalog/catalog-noodles.webp",
        priceMinor: 320000,
      },
    ],
  },
  {
    id: "corner",
    slug: "campus-corner",
    kind: "grocery",
    name: "Campus Corner",
    category: "Snacks & essentials",
    image: "/images/catalog/campus-corner.png",
    rating: 4.4,
    status: "Open",
    eta: "15–25 mins",
    deliveryMinor: 65000,
    description: "Quick essentials from the hostel gate.",
    products: [],
  },
];

export const findVendor = (slug: string) =>
  vendors.find((vendor) => vendor.slug === slug || vendor.id === slug);
