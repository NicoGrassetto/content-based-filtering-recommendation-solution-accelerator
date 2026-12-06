import { jobs, type Company, type Job } from './jobs'

export type TabId = 'jobs' | 'clothes' | 'supermarket'

export type ClothingBrand =
  | 'COS'
  | 'ARKET'
  | 'UNIQLO'
  | 'Massimo Dutti'
  | 'Patagonia'
  | 'Carhartt WIP'

export type GroceryBrand =
  | 'Village Bakery'
  | 'Meadow Farm'
  | 'Colle Verde'
  | 'Alpine Dairy'
  | 'Orchard Co-op'
  | 'Pastificio Roma'
  | 'Sunfield Growers'

export type BrandName = Company | ClothingBrand | GroceryBrand

export interface CatalogItem {
  id: number
  title: string
  brand: BrandName
  cardSubtitle: string
  cardMeta: string
  detailMeta: string
  selectValue: string | number
  toggle1: boolean
  toggle2: boolean
  toggle3: boolean
  matchHeadingPrefix: string
  matchHeadingSuffix: string
  matchReasons: [string, string, string]
  matchDisclaimer: string
  aboutHeading: string
  aboutSubheading: string
  aboutKeyLabel: string
  aboutKeyValue: string
  description: string
  bulletsHeading: string
  bullets: string[]
  closingHeading: string
  closingText: string
  searchHaystack: string
}

export interface TabConfig {
  id: TabId
  label: string
  pageTitle: string
  searchLabel: string
  searchPlaceholder: string
  selectLabel: string
  selectMode: 'maxNumber' | 'exact'
  selectOptions: { value: string; label: string }[]
  toggle1Label?: string
  toggle2Label?: string
  toggle3Label?: string
  emptyTitle: string
  emptyBody: string
  emptyDetailTitle: string
  emptyDetailBody: string
  backLabel: string
  mockNote: string
  items: CatalogItem[]
}

const jobItems: CatalogItem[] = jobs.map((job: Job) => ({
  id: job.id,
  title: job.title,
  brand: job.company,
  cardSubtitle: job.company,
  cardMeta: job.location,
  detailMeta: `${job.fullLocation} · ${job.promoted ? 'Reposted' : 'Posted'} ${job.postedLabel}`,
  selectValue: job.postedDays,
  toggle1: Boolean(job.easyApply),
  toggle2: Boolean(job.connections),
  toggle3: job.applicants < 10,
  matchHeadingPrefix: 'Your profile and resume',
  matchHeadingSuffix: 'the required qualifications well',
  matchReasons: [
    'Your Python and AI skills align with this role.',
    'Your experience fits the early-career requirements.',
    'This opportunity matches your technology interests.',
  ],
  matchDisclaimer: 'Illustrative match only, based on a mock profile.',
  aboutHeading: 'About the job',
  aboutSubheading: 'Job Description',
  aboutKeyLabel: 'Business Line:',
  aboutKeyValue: 'Technology & Transformation',
  description: job.description,
  bulletsHeading: 'What you’ll do',
  bullets: [
    'Build and test intelligent applications with Python and modern AI tools.',
    'Work with a collaborative team to turn ideas into practical solutions.',
    'Connect with clients and help solve meaningful business challenges.',
  ],
  closingHeading: 'What you bring',
  closingText: 'A curious mindset, strong programming fundamentals, and an interest in AI. We welcome graduates and early-career engineers with up to three years of experience.',
  searchHaystack: `${job.title} ${job.company} ${job.location}`.toLowerCase(),
}))

interface ClothingEntry {
  id: number
  title: string
  brand: ClothingBrand
  price: number
  originalPrice?: number
  fabricSummary: string
  stockBadge: string
  deliveryLabel: string
  fullAvailability: string
  shippingMeta: string
  perks?: string
  buyers?: string
  friends?: number
  expressDelivery?: boolean
  inYourSize: boolean
  onSale?: boolean
  promoted?: boolean
  bagAdds: number
  fabricAndCare: string
  description: string
  designBullets: string[]
  sustainability: string
  colorway: string
}

const clothingData: ClothingEntry[] = [
  {
    id: 101,
    title: 'Merino Wool Crewneck Sweater — Charcoal',
    brand: 'COS',
    price: 89,
    fabricSummary: '100% RWS Merino · Regular fit',
    stockBadge: 'Size M in stock',
    deliveryLabel: 'Arrives tomorrow',
    fullAvailability: '€89 · Free delivery by tomorrow · Over 100 people added to bag this week',
    shippingMeta: 'Sponsored by brand · Free 30-day returns',
    buyers: '412',
    expressDelivery: true,
    inYourSize: true,
    promoted: true,
    bagAdds: 142,
    fabricAndCare: '100% Responsible Wool Standard merino · Cold hand wash or wool cycle',
    description: 'Knitted from fine extra-soft merino yarn in a versatile charcoal melange, this crewneck sweater balances warmth with breathable lightness. Designed with neatly ribbed trims so it layers smoothly under wool coats or stands cleanly on its own.',
    designBullets: [
      'Fine 12-gauge knit with soft handfeel and natural temperature regulation.',
      'Clean set-in shoulders and ribbed collar, cuffs, and hem that hold their shape.',
      'Pairs effortlessly with tailored wool trousers or relaxed selvedge denim.',
    ],
    sustainability: 'Certified to the Responsible Wool Standard (RWS) to protect animal welfare and grazing land, spun at an audited European knitwear mill.',
    colorway: 'Charcoal Melange',
  },
  {
    id: 102,
    title: 'Heavyweight Organic Cotton Overshirt — Olive',
    brand: 'ARKET',
    price: 95,
    fabricSummary: '100% Organic Cotton Twill · Relaxed fit',
    stockBadge: 'Size M in stock',
    deliveryLabel: 'Arrives in 2 days',
    fullAvailability: '€95 · Free delivery in 2 days · 84 shoppers added to bag this week',
    shippingMeta: 'Sold & fulfilled by ARKET · Free 30-day returns',
    perks: 'Free returns, Lifetime repair guide, +2 perks',
    friends: 3,
    expressDelivery: true,
    inYourSize: true,
    bagAdds: 84,
    fabricAndCare: '100% organic cotton 340gsm twill · Machine wash warm at 40°C',
    description: 'Cut from structured organic cotton twill that softens with every wear, this utility overshirt bridges shirt and light jacket. Finished with twin chest pockets, corozo nut buttons, and a straight hem for clean open layering.',
    designBullets: [
      'Substantial 340gsm weave holds crisp structure across transitional seasons.',
      'Relaxed shoulder and sleeve cut fits comfortably over tees or fine knits.',
      'Dyed matte corozo buttons and reinforced internal French seams.',
    ],
    sustainability: 'Woven from non-GMO organic cotton grown without synthetic pesticides, with full factory traceability published by the brand.',
    colorway: 'Deep Olive',
  },
  {
    id: 103,
    title: 'Relaxed Selvedge Denim Jeans — Raw Indigo',
    brand: 'UNIQLO',
    price: 49,
    originalPrice: 59,
    fabricSummary: '14oz Japanese Selvedge · Straight leg',
    stockBadge: 'Size 32/32 in stock',
    deliveryLabel: 'Arrives tomorrow',
    fullAvailability: '€49 (was €59) · Arrives tomorrow · Over 100 people added to bag this week',
    shippingMeta: 'Express dispatch available · Free store exchange',
    buyers: '890',
    expressDelivery: true,
    inYourSize: true,
    onSale: true,
    bagAdds: 215,
    fabricAndCare: '98% cotton, 2% elastane Kaihara selvedge · Wash cold inside out',
    description: 'Crafted from classic shuttle-loom Japanese selvedge denim with a hint of comfort stretch. The straight-leg silhouette offers room through the thigh without feeling oversized, developing rich individual fades over time.',
    designBullets: [
      'Authentic red-line selvedge outseam looks sharp worn cuffed or hemmed.',
      'Mid-rise straight cut balances everyday comfort with a clean silhouette.',
      'Classic five-pocket layout with copper rivets and durable chain-stitched hem.',
    ],
    sustainability: 'Produced using closed-loop water-saving denim finishing that reduces freshwater usage during washing by up to 90%.',
    colorway: 'Raw Indigo',
  },
  {
    id: 104,
    title: 'Tailored Linen-Blend Unstructured Blazer — Sand',
    brand: 'Massimo Dutti',
    price: 169,
    fabricSummary: '55% European Linen, 45% Cotton · Tailored fit',
    stockBadge: 'Tailored fit · Size L',
    deliveryLabel: 'Ships in 3 days',
    fullAvailability: '€169 · Ships in 3 days · 63 shoppers added to bag this week',
    shippingMeta: 'Sold & fulfilled by Massimo Dutti · Free returns',
    friends: 2,
    expressDelivery: false,
    inYourSize: false,
    bagAdds: 63,
    fabricAndCare: '55% European flax linen, 45% cotton · Dry clean only',
    description: 'An effortless unstructured blazer tailored in a breathable sand-toned linen-cotton weave. Soft shoulders and a half-lined interior deliver polished office structure without the stiffness of formal suiting.',
    designBullets: [
      'Two-button single-breasted front with notch lapels and horn-effect buttons.',
      'Two patch pockets plus interior chest pockets for daily essentials.',
      'Double back vents keep movement unrestricted during commuting.',
    ],
    sustainability: 'European Flax certified linen grown with natural rainfall and zero artificial irrigation.',
    colorway: 'Warm Sand',
  },
  {
    id: 105,
    title: 'Better Sweater Fleece Zip Jacket — Stone',
    brand: 'Patagonia',
    price: 112,
    originalPrice: 150,
    fabricSummary: '100% Recycled Fleece · Regular fit',
    stockBadge: 'Size M in stock',
    deliveryLabel: 'Ships in 2–4 days',
    fullAvailability: '€112 (was €150) · Ships in 2–4 days · Over 100 people added to bag this week',
    shippingMeta: 'Seasonal markdown · Covered by Worn Wear repair program',
    perks: 'Fair Trade Certified, Repair guarantee, +1 perk',
    buyers: '640',
    expressDelivery: false,
    inYourSize: true,
    onSale: true,
    bagAdds: 134,
    fabricAndCare: '100% recycled polyester sweater-knit fleece · Machine wash cold',
    description: 'A dependable everyday fleece combining a tidy sweater-knit exterior with a warm brushed fleece interior. Raglan sleeves eliminate shoulder seam rub under backpack straps, making it ideal for travel and cool mornings.',
    designBullets: [
      'Full-length zip through a stand-up collar locks in warmth on windy days.',
      'Zippered chest pocket and two handwarmer pockets secure keys and phone.',
      'Flat-seam construction reduces bulk and prevents chafing during movement.',
    ],
    sustainability: 'Dyed with a low-impact process that cuts dyestuff, energy, and water use compared to conventional heather dyeing, and sewn in a Fair Trade Certified factory.',
    colorway: 'Stonewash',
  },
  {
    id: 106,
    title: 'Supima Cotton Everyday Tee (2-Pack) — White',
    brand: 'UNIQLO',
    price: 29,
    originalPrice: 38,
    fabricSummary: '100% Supima Cotton · Classic fit',
    stockBadge: 'Size M in stock',
    deliveryLabel: 'Arrives tomorrow',
    fullAvailability: '€29 (was €38) · Arrives tomorrow · Over 100 people added to bag this week',
    shippingMeta: 'Sponsored by brand · Express dispatch available',
    buyers: '1,420',
    expressDelivery: true,
    inYourSize: true,
    onSale: true,
    promoted: true,
    bagAdds: 310,
    fabricAndCare: '100% extra-long staple Supima cotton · Machine wash cold',
    description: 'Two crisp everyday crew tees knit from extra-long staple Supima cotton for a smooth surface and lasting color. Balanced collar width and midweight opacity work equally well standalone or layered under knitwear.',
    designBullets: [
      'Smooth combed cotton resists pilling even after frequent weekly washes.',
      'Reinforced crew neckline lies flat and avoids stretching out.',
      'Regular cut hits cleanly at mid-hip for tucked or untucked styling.',
    ],
    sustainability: 'Packaged in minimal recyclable paper sleeves without single-use polybags.',
    colorway: 'Optic White',
  },
  {
    id: 107,
    title: 'Detroit Canvas Work Jacket — Hamilton Brown',
    brand: 'Carhartt WIP',
    price: 185,
    fabricSummary: '12oz Organic Dearborn Canvas · Boxy fit',
    stockBadge: 'Boxy fit · Size L',
    deliveryLabel: 'Ships in 3 days',
    fullAvailability: '€185 · Ships in 3 days · 91 shoppers added to bag this week',
    shippingMeta: 'Sold & fulfilled by Carhartt WIP · Free 30-day returns',
    friends: 4,
    expressDelivery: false,
    inYourSize: false,
    bagAdds: 91,
    fabricAndCare: '100% organic cotton 12oz canvas with striped blanket lining · Spot clean or cold wash',
    description: 'An archival workwear icon built from tough 12oz organic Dearborn canvas and lined with warm striped blanket fabric. Finished with a contrasting corduroy collar, brass zip closure, and triple-stitched seams built for years of wear.',
    designBullets: [
      'Durable organic duck canvas molds naturally to your movement over time.',
      'Corduroy top collar and adjustable snap cuffs block cold drafts.',
      'Zipped welt chest pocket plus two angled front pockets.',
    ],
    sustainability: 'Constructed from heavy organic cotton canvas designed for multi-year durability rather than single-season replacement.',
    colorway: 'Hamilton Brown',
  },
]

const clothingItems: CatalogItem[] = clothingData.map(item => ({
  id: item.id,
  title: item.title,
  brand: item.brand,
  cardSubtitle: item.originalPrice ? `${item.brand} · €${item.price} (was €${item.originalPrice})` : `${item.brand} · €${item.price}`,
  cardMeta: item.fabricSummary,
  detailMeta: item.fullAvailability,
  selectValue: item.price,
  toggle1: Boolean(item.expressDelivery),
  toggle2: item.inYourSize,
  toggle3: Boolean(item.onSale),
  matchHeadingPrefix: 'Your style profile and sizing',
  matchHeadingSuffix: 'this piece well',
  matchReasons: [
    `Natural ${item.colorway.toLowerCase()} palette fits your neutral minimalist preferences.`,
    item.inYourSize ? 'Your usual size M is currently in stock with true-to-size feedback.' : 'Fabric and silhouette match your saved pieces, though only size L is left.',
    `Breathable materials and clean cut complement items already in your wardrobe.`,
  ],
  matchDisclaimer: 'Illustrative style match only, based on a mock profile.',
  aboutHeading: 'About the item',
  aboutSubheading: 'Product Details',
  aboutKeyLabel: 'Fabric & Care:',
  aboutKeyValue: item.fabricAndCare,
  description: item.description,
  bulletsHeading: 'Design & fit',
  bullets: item.designBullets,
  closingHeading: 'Sustainability & materials',
  closingText: item.sustainability,
  searchHaystack: `${item.title} ${item.brand} ${item.fabricSummary} ${item.colorway}`.toLowerCase(),
}))

type Aisle = 'Fresh produce' | 'Dairy & eggs' | 'Bakery' | 'Pantry'

interface GroceryEntry {
  id: number
  title: string
  brand: GroceryBrand
  price: string
  originalPrice?: string
  unitPrice: string
  aisle: Aisle
  aisleLocation: string
  freshnessBadge: string
  stockLabel: string
  detailAvailability: string
  fulfillmentMeta: string
  tags?: string
  reorders?: string
  neighbors?: number
  sameDay: boolean
  organic: boolean
  weeklyOffer: boolean
  promoted?: boolean
  originAndAisle: string
  description: string
  highlights: string[]
  storage: string
}

const groceryData: GroceryEntry[] = [
  {
    id: 201,
    title: 'Sourdough Country Loaf — 750g',
    brand: 'Village Bakery',
    price: '€3.49',
    unitPrice: '€4.65 / kg',
    aisle: 'Bakery',
    aisleLocation: 'Aisle 2 · In-Store Bakery',
    freshnessBadge: 'Baked today',
    stockLabel: 'In stock · Aisle 2',
    detailAvailability: '€3.49 (€4.65 / kg) · Baked fresh this morning · Over 100 households bought today',
    fulfillmentMeta: 'Featured weekly staple · Same-day delivery & store pickup',
    tags: 'Nutri-Score A, No preservatives, 24h fermentation',
    reorders: '1,840',
    sameDay: true,
    organic: false,
    weeklyOffer: false,
    promoted: true,
    originAndAisle: 'Bakery · Aisle 2 · Stone-milled wheat & rye flour',
    description: 'Slow-fermented for 24 hours with a natural mother starter and baked on hearth stone for a blistered golden crust and open, tender crumb. Ideal for morning toast, crisp sandwiches, or serving warm alongside soup.',
    highlights: [
      'Made with just four traditional ingredients: flour, water, starter, and sea salt.',
      'Sliced on request at the bakery counter or sold whole to stay fresher longer.',
      'No added sugar, dough conditioners, or artificial preservatives.',
    ],
    storage: 'Store cut-side down in a breathable bread bag at room temperature for up to 3 days, or slice and freeze for up to 2 months.',
  },
  {
    id: 202,
    title: 'Organic Free-Range Eggs (12 Pack)',
    brand: 'Meadow Farm',
    price: '€4.29',
    unitPrice: '€0.36 / egg',
    aisle: 'Dairy & eggs',
    aisleLocation: 'Aisle 5 · Dairy & Eggs',
    freshnessBadge: 'Organic · Free-range',
    stockLabel: 'In stock · Aisle 5',
    detailAvailability: '€4.29 (€0.36 / egg) · Fresh farm delivery · Over 100 households bought today',
    fulfillmentMeta: 'Local farm partner · Same-day delivery & store pickup',
    tags: 'EU Organic, Pasture-raised, Class A',
    neighbors: 4,
    sameDay: true,
    organic: true,
    weeklyOffer: false,
    originAndAisle: 'Dairy & eggs · Aisle 5 · Regional pasture farms',
    description: 'Twelve medium-to-large organic brown eggs laid by free-range hens fed a 100% organic grain diet with year-round outdoor pasture access. Rich golden yolks and firm whites make them dependable for baking and everyday breakfasts.',
    highlights: [
      'Stamped with farm traceability code and packed in 100% recycled molded pulp.',
      'Certified EU Organic with minimum 4 m² outdoor pasture per hen.',
      'Naturally rich in high-quality protein and vitamin B12.',
    ],
    storage: 'Keep chilled below 6°C in the original carton for best freshness. Best before date printed on carton lid.',
  },
  {
    id: 203,
    title: 'Extra Virgin Olive Oil — 750ml',
    brand: 'Colle Verde',
    price: '€9.99',
    originalPrice: '€12.49',
    unitPrice: '€13.32 / L',
    aisle: 'Pantry',
    aisleLocation: 'Aisle 7 · Oils & Condiments',
    freshnessBadge: 'Cold-pressed · Organic',
    stockLabel: 'In stock · Aisle 7',
    detailAvailability: '€9.99 (was €12.49) · €13.32 / L · 86 households bought today',
    fulfillmentMeta: 'Weekly offer · Same-day delivery & store pickup',
    tags: 'Single-origin Italy, First cold extraction, Dark glass bottle',
    reorders: '920',
    sameDay: true,
    organic: true,
    weeklyOffer: true,
    originAndAisle: 'Pantry · Aisle 7 · Apulia & Umbria groves, Italy',
    description: 'First cold-pressed organic extra virgin olive oil harvested early for balanced fruity aroma and a clean peppery finish. Equally suited for finishing roasted vegetables, whisking into vinaigrettes, or gentle everyday sautéing.',
    highlights: [
      'Mechanically cold-extracted within 12 hours of harvest below 27°C.',
      'Dark UV-protective glass bottle preserves polyphenols and fresh aroma.',
      'Acidity under 0.3% at bottling with full harvest-lot date on label.',
    ],
    storage: 'Store upright in a cool, dark cupboard away from stove heat and direct sunlight. Use within 6 months of opening.',
  },
  {
    id: 204,
    title: 'Organic Whole Milk — 1L',
    brand: 'Alpine Dairy',
    price: '€1.85',
    originalPrice: '€2.15',
    unitPrice: '€1.85 / L',
    aisle: 'Dairy & eggs',
    aisleLocation: 'Aisle 5 · Chilled Dairy',
    freshnessBadge: 'Chilled · 3.8% fat',
    stockLabel: 'In stock · Aisle 5',
    detailAvailability: '€1.85 (was €2.15) · €1.85 / L · Over 100 households bought today',
    fulfillmentMeta: 'Weekly offer · Chilled same-day delivery',
    neighbors: 5,
    sameDay: true,
    organic: true,
    weeklyOffer: true,
    originAndAisle: 'Dairy & eggs · Aisle 5 · Cooperative highland dairies',
    description: 'Gently pasteurized organic whole milk with a naturally creamy 3.8% fat content from grass-fed cooperative herds. Steams into velvety microfoam for morning coffee and brings clean flavor to cereal and sauces.',
    highlights: [
      'High-pasture grass-fed milk collected daily from family-owned farms.',
      'Gently pasteurized to keep fresh dairy flavor without UHT cooked notes.',
      'FSC-certified paperboard carton with plant-based cap.',
    ],
    storage: 'Keep refrigerated at 2–5°C. Once opened, consume within 4 days.',
  },
  {
    id: 205,
    title: 'Honeycrisp Apples — 1kg Bag',
    brand: 'Orchard Co-op',
    price: '€3.20',
    originalPrice: '€3.99',
    unitPrice: '€3.20 / kg',
    aisle: 'Fresh produce',
    aisleLocation: 'Aisle 1 · Fresh Produce',
    freshnessBadge: 'Seasonal harvest · Organic',
    stockLabel: 'In stock · Aisle 1',
    detailAvailability: '€3.20 (was €3.99) · €3.20 / kg · Over 100 households bought today',
    fulfillmentMeta: 'Weekly offer · Same-day delivery & store pickup',
    tags: 'Locally grown, Crisp & sweet, Plastic-free bag',
    reorders: '1,310',
    sameDay: true,
    organic: true,
    weeklyOffer: true,
    originAndAisle: 'Fresh produce · Aisle 1 · Regional cooperative orchards',
    description: 'Juicy, explosively crisp organic Honeycrisp apples balancing bright sweetness with a light tart snap. Hand-selected for snacking straight from the fruit bowl, slicing into salads, or baking into rustic tarts.',
    highlights: [
      'Typically 5–6 medium apples per 1kg recyclable kraft bag.',
      'Zero synthetic wax coating — just rinse under cool water before eating.',
      'Picked at peak sugar-acid balance for clean crunch.',
    ],
    storage: 'Keep in the refrigerator crisper drawer to maintain peak crunch for up to 2 weeks.',
  },
  {
    id: 206,
    title: 'Bronze-Die Rigatoni Pasta — 500g',
    brand: 'Pastificio Roma',
    price: '€2.19',
    originalPrice: '€2.69',
    unitPrice: '€4.38 / kg',
    aisle: 'Pantry',
    aisleLocation: 'Aisle 6 · Pasta & Grains',
    freshnessBadge: '100% Durum wheat',
    stockLabel: 'In stock · Aisle 6',
    detailAvailability: '€2.19 (was €2.69) · €4.38 / kg · Over 100 households bought today',
    fulfillmentMeta: 'Featured weekly offer · Standard delivery & store pickup',
    reorders: '2,150',
    sameDay: false,
    organic: false,
    weeklyOffer: true,
    promoted: true,
    originAndAisle: 'Pantry · Aisle 6 · Traditional bronze-extruded Italian pasta',
    description: 'Slow-dried durum wheat semolina rigatoni extruded through rough bronze dies so tomato ragù, pesto, and cream sauces cling inside every ridge. Holds a firm al dente bite in 11 minutes.',
    highlights: [
      '14% protein durum wheat semolina prevents mushiness during cooking.',
      'Ridged wide tubes trap chunky vegetable and meat sauces evenly.',
      'Recyclable paper box with clear cooking-time guide.',
    ],
    storage: 'Store in a cool, dry pantry away from humidity. Best before 24 months from packaging.',
  },
  {
    id: 207,
    title: 'Vine-Ripened Roma Tomatoes — 500g',
    brand: 'Sunfield Growers',
    price: '€2.49',
    unitPrice: '€4.98 / kg',
    aisle: 'Fresh produce',
    aisleLocation: 'Aisle 1 · Fresh Produce',
    freshnessBadge: 'Picked ripe on the vine',
    stockLabel: 'In stock · Aisle 1',
    detailAvailability: '€2.49 (€4.98 / kg) · Fresh produce delivery · 74 households bought today',
    fulfillmentMeta: 'Standard store price · Same-day delivery & store pickup',
    neighbors: 3,
    sameDay: true,
    organic: false,
    weeklyOffer: false,
    originAndAisle: 'Fresh produce · Aisle 1 · Greenhouse vine-ripened',
    description: 'Plump, meaty Roma tomatoes harvested still attached to fragrant green vines. Low seed ratio and concentrated sweetness make them ideal for quick weeknight tomato sauces, bruschetta, and fresh caprese plates.',
    highlights: [
      'Dense flesh cooks down quickly into rich, velvety sauces.',
      'Packed in a ventilated recyclable cardboard punnet.',
      'Harvested within 48 hours of reaching store shelves.',
    ],
    storage: 'Keep at room temperature away from direct sun for fullest flavor; avoid refrigerating unless fully cut.',
  },
]

const supermarketItems: CatalogItem[] = groceryData.map(item => ({
  id: item.id,
  title: item.title,
  brand: item.brand,
  cardSubtitle: item.originalPrice ? `${item.brand} · ${item.price} (was ${item.originalPrice})` : `${item.brand} · ${item.price}`,
  cardMeta: `${item.aisle} · ${item.unitPrice}`,
  detailMeta: item.detailAvailability,
  selectValue: item.aisle,
  toggle1: item.sameDay,
  toggle2: item.organic,
  toggle3: item.weeklyOffer,
  matchHeadingPrefix: 'Your weekly basket and pantry habits',
  matchHeadingSuffix: 'this product well',
  matchReasons: [
    `Fits your regular ${item.aisle.toLowerCase()} staples and weekly household shop.`,
    item.organic ? 'Matches your preference for certified organic everyday ingredients.' : 'Strong unit value and high repeat-purchase score in this aisle.',
    item.weeklyOffer ? 'Currently discounted in this week’s supermarket specials.' : 'In stock locally for quick pickup or delivery.',
  ],
  matchDisclaimer: 'Illustrative basket match only, based on mock shopping habits.',
  aboutHeading: 'About the product',
  aboutSubheading: 'Product Information',
  aboutKeyLabel: 'Origin & Aisle:',
  aboutKeyValue: item.originAndAisle,
  description: item.description,
  bulletsHeading: 'Ingredients & highlights',
  bullets: item.highlights,
  closingHeading: 'Storage & freshness',
  closingText: item.storage,
  searchHaystack: `${item.title} ${item.brand} ${item.aisle} ${item.tags ?? ''}`.toLowerCase(),
}))

export const tabs: Record<TabId, TabConfig> = {
  jobs: {
    id: 'jobs',
    label: 'Jobs',
    pageTitle: 'Jobs | Job search',
    searchLabel: 'Search jobs',
    searchPlaceholder: 'Describe the job you want',
    selectLabel: 'Date posted',
    selectMode: 'maxNumber',
    selectOptions: [
      { value: 'any', label: 'Date posted' },
      { value: '1', label: 'Past 24 hours' },
      { value: '7', label: 'Past week' },
      { value: '30', label: 'Past month' },
    ],
    emptyTitle: 'No matching jobs',
    emptyBody: 'Try a different search or clear your filters to see more opportunities.',
    emptyDetailTitle: 'Your next opportunity is out there',
    emptyDetailBody: 'Adjust your search to discover jobs that fit you.',
    backLabel: 'Back to jobs',
    mockNote: 'This is a demo listing. All jobs, profile matches, and network information are mocked.',
    items: jobItems,
  },
  clothes: {
    id: 'clothes',
    label: 'Shop',
    pageTitle: 'Shop | Fashion',
    searchLabel: 'Search clothes',
    searchPlaceholder: 'Describe the outfit or piece you want',
    selectLabel: 'Price range',
    selectMode: 'maxNumber',
    selectOptions: [
      { value: 'any', label: 'Price range' },
      { value: '50', label: 'Under €50' },
      { value: '100', label: 'Under €100' },
      { value: '200', label: 'Under €200' },
    ],
    toggle1Label: 'Express delivery',
    toggle2Label: 'In your size',
    toggle3Label: 'On sale',
    emptyTitle: 'No matching clothes',
    emptyBody: 'Try a different search or clear your filters to see more styles.',
    emptyDetailTitle: 'Find pieces that fit your wardrobe',
    emptyDetailBody: 'Adjust your search or filters to browse more clothing items.',
    backLabel: 'Back to shop',
    mockNote: 'This is a demo product listing. Prices, stock, and style matches are mocked.',
    items: clothingItems,
  },
  supermarket: {
    id: 'supermarket',
    label: 'Cart',
    pageTitle: 'Cart | Groceries',
    searchLabel: 'Search supermarket items',
    searchPlaceholder: 'Describe the groceries you need',
    selectLabel: 'Aisle',
    selectMode: 'exact',
    selectOptions: [
      { value: 'any', label: 'All aisles' },
      { value: 'Fresh produce', label: 'Fresh produce' },
      { value: 'Dairy & eggs', label: 'Dairy & eggs' },
      { value: 'Bakery', label: 'Bakery' },
      { value: 'Pantry', label: 'Pantry' },
    ],
    toggle1Label: 'Same-day delivery',
    toggle2Label: 'Organic',
    toggle3Label: 'Weekly offer',
    emptyTitle: 'No matching groceries',
    emptyBody: 'Try a different search or clear your filters to browse all aisles.',
    emptyDetailTitle: 'Stock up on everyday essentials',
    emptyDetailBody: 'Adjust your search or aisle filter to see available supermarket items.',
    backLabel: 'Back to groceries',
    mockNote: 'This is a demo supermarket listing. Prices, inventory, and nutrition notes are mocked.',
    items: supermarketItems,
  },
}

export const tabList: TabConfig[] = [tabs.jobs, tabs.clothes, tabs.supermarket]
