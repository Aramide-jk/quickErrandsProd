/* Fictional review fixtures. These are never fetched from a live service. */
window.QuickErrandData = Object.freeze({
  services: [
    { id: "food", name: "Food & Drinks", icon: "🍲", detail: "Meals, snacks and drinks", tone: "orange" },
    { id: "grocery", name: "Groceries & Shops", icon: "🛒", detail: "Everyday campus essentials", tone: "green" },
    { id: "package", name: "Send Package", icon: "📦", detail: "Pickup and handoff", tone: "blue" },
    { id: "errand", name: "Custom Errand", icon: "📋", detail: "Safe tasks, clearly priced", tone: "purple" },
    { id: "gas", name: "Gas Refill", icon: "🫙", detail: "Qualified partners only", tone: "teal" },
    { id: "laundry", name: "Laundry & Dry Cleaning", icon: "🧺", detail: "Planned for a later release", tone: "rose" }
  ],
  vendors: [
    { id: "mamat", service: "food", name: "MamaT Kitchen", category: "Nigerian meals", status: "Open", eta: "15–25 mins", rating: "4.7", emoji: "🍛", accent: "orange", products: [
      { id: "jollof", name: "Jollof rice", desc: "Smoky party-style rice, one portion", price: 260000, emoji: "🍚", image: "mamat-jollof.webp", category: "Rice", required: ["Regular", "Large"], variantPrices: { Regular: 0, Large: 80000 }, addOns: [{ name: "Chicken", price: 120000 }, { name: "Egg", price: 40000 }, { name: "Plantain", price: 50000 }] },
      { id: "fried", name: "Fried rice", desc: "Colourful rice with mixed vegetables", price: 280000, emoji: "🥘", image: "mamat-fried-rice-plain.webp", category: "Rice", required: [], addOns: [{ name: "Chicken", price: 120000 }] },
      { id: "pounded-yam", name: "Pounded yam & egusi", desc: "Smooth swallow with a bowl of egusi", price: 320000, emoji: "🍽️", image: "mamat-pounded-yam.webp", category: "Swallow", required: [], addOns: [] },
      { id: "egusi", name: "Egusi soup", desc: "Melon-seed soup with greens", price: 200000, emoji: "🍲", image: "mamat-egusi-soup.webp", category: "Soups", required: [], addOns: [] },
      { id: "chicken", name: "Grilled chicken", desc: "Gently spiced, served by the piece", price: 180000, emoji: "🍗", image: "mamat-grilled-chicken.webp", category: "Proteins", required: [], addOns: [] },
      { id: "zobo", name: "Chilled zobo", desc: "Refreshing hibiscus drink, 50 cl", price: 70000, emoji: "🥤", image: "mamat-zobo.webp", category: "Drinks", required: [], addOns: [] }
    ] },
    { id: "shawarma", service: "food", name: "Campus Shawarma", category: "Shawarma & snacks", status: "Open", eta: "15–25 mins", rating: "4.6", emoji: "🌯", accent: "amber", products: [
      { id: "wrap", name: "Chicken shawarma", desc: "Warm wrap with house sauce", price: 340000, emoji: "🌯", category: "Wraps", required: ["Mild", "Spicy"], addOns: [{ name: "Extra chicken", price: 90000 }] }
    ] },
    { id: "frost", service: "food", name: "Frost & Crumb", category: "Ice cream & treats", status: "Closed", eta: "Opens tomorrow", rating: "4.7", emoji: "🍦", accent: "rose", products: [
      { id: "scoop", name: "Vanilla scoop", desc: "Creamy single scoop", price: 130000, emoji: "🍨", category: "Treats", required: [], addOns: [] }
    ] },
    { id: "samaru-mart", service: "grocery", name: "Samaru Provisions", category: "Groceries & provisions", status: "Open", eta: "10–20 mins", rating: "4.5", emoji: "🏪", accent: "green", products: [
      { id: "bread", name: "Fresh bread", desc: "One medium loaf", price: 160000, emoji: "🍞", image: "catalog-bread.webp", category: "Bakery", required: [], addOns: [], brand: "Local bakery", size: "Medium loaf", stock: 18 },
      { id: "milk", name: "Powdered milk", desc: "400 g tin", price: 210000, emoji: "🥛", image: "catalog-milk.webp", category: "Pantry", required: [], addOns: [], brand: "Unbranded demo", size: "400 g", stock: 12 },
      { id: "noodles", name: "Instant noodles", desc: "One pack", price: 45000, emoji: "🍜", image: "catalog-noodles.webp", category: "Pantry", required: [], addOns: [], brand: "Unbranded demo", size: "Single pack", stock: 40 },
      { id: "eggs", name: "Eggs", desc: "Pack of six · currently unavailable", price: 180000, emoji: "🥚", image: "catalog-eggs.webp", category: "Fresh", required: [], addOns: [], brand: "Local farm", size: "6 eggs", stock: 0, out: true }
    ] },
    { id: "campus-corner", service: "grocery", name: "Campus Corner", category: "Stationery & essentials", status: "Paused", eta: "Not taking orders", rating: "4.5", emoji: "🏬", accent: "blue", products: [
      { id: "notebook", name: "A5 notebook", desc: "80 pages", price: 90000, emoji: "📒", category: "Stationery", required: [], addOns: [] }
    ] },
    { id: "safe-gas", service: "gas", name: "Samaru Gas Centre", category: "Gas station · gated preview", status: "Open", eta: "Quote required", rating: "—", emoji: "🫙", accent: "teal", rate: 110000 },
    { id: "neat-laundry", service: "laundry", name: "Neat Day Laundry", category: "Future provider preview", status: "Coming soon", eta: "Future release", rating: "—", emoji: "🧺", accent: "rose" }
  ],
  sampleRunners: [
    { id: "amina", name: "Amina U.", area: "Samaru North", eta: "8 min", gas: false },
    { id: "tunde", name: "Tunde A.", area: "Main Gate", eta: "11 min", gas: false },
    { id: "specialist", name: "Approved gas partner (demo)", area: "Station zone", eta: "18 min", gas: true }
  ],
  safeCategories: ["Document drop-off", "Queue assistance", "Forgotten item pickup", "Campus pickup task"],
  packageSizes: ["Small · fits a backpack", "Medium · hand-carried", "Large · review required"],
  nav: {
    buyer: [["home", "Home", "⌂"], ["orders", "Orders", "▤"], ["wallet", "Wallet", "▣"], ["messages", "Messages", "◌"], ["profile", "Profile", "♙"]],
    runner: [["dashboard", "Dashboard", "⌂"], ["jobs", "Jobs", "▤"], ["wallet", "Wallet", "▣"], ["messages", "Messages", "◌"], ["profile", "Profile", "♙"]],
    vendor: [["overview", "Overview", "⌂"], ["orders", "Orders", "▤"], ["catalog", "Catalog", "▦"], ["inquiries", "Inquiries", "◌"], ["availability", "Availability", "◷"], ["earnings", "Earnings", "▣"], ["settings", "Settings", "⚙"]],
    admin: [["overview", "Overview", "⌂"], ["orders", "Orders", "▤"], ["people", "People", "♙"], ["services", "Services", "▦"], ["pricing", "Pricing", "₦"], ["finance", "Finance", "▣"], ["support", "Support", "◌"], ["audit", "Audit", "◷"]]
  }
});
