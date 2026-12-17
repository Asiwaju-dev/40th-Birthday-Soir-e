/**
 * Centralized Event Configuration
 * Edit any detail below to update the entire birthday website.
 */
export const EVENT_CONFIG = {
  // Tip: Set the celebrant's name here anytime (e.g. "Adeola", "Tunde", etc.)
  celebrantName: "",
  milestoneAge: 40,
  milestoneOrdinal: "40th",
  eventTitle: "The 40th Birthday Soirée",
  monogram: "XL · 40TH",
  subtitle: "Celebrating forty remarkable years with fine Nigerian dining, chilled mocktails, music, and cherished company.",
  welcomeNote:
    "Join family and close friends as we gather in Abuja to toast forty remarkable years of grace, brotherhood, and joy. Kindly confirm your attendance and curate your personal dinner plate below.",

  // Date & Time (WAT = UTC+01:00)
  eventDateISO: "2027-01-09T17:00:00+01:00",
  displayDate: "Saturday, 9 January 2027",
  shortDate: "9 Jan 2027",
  displayTime: "5:00 PM Prompt",
  confirmationDeadline: "Sunday, 20th December 2026",

  // Venue Details
  venue: {
    name: "Chickenandmore",
    address: "No. 26 Ndjamena Crescent, Wuse II, Abuja",
    shortAddress: "No. 26 Ndjamena Crescent, Wuse II",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Chickenandmore+No.+26+Ndjamena+Crescent+Wuse+II+Abuja",
    qrImage: "./assets/venue-qr.svg",
    dressCode: "Warm Luxury · Evening Chic",
    dressCodeNote: "Ivory, champagne, warm gold, or classic evening attire",
  },

  // RSVP Concierge Contact
  rsvpContact: {
    name: "Oluwakemi",
    phoneDisplay: "0814 172 7469",
    phoneRaw: "08141727469",
    whatsappNumber: "2348141727469",
  },

  // Portrait Gallery
  portraits: [
    {
      id: "editorial",
      label: "Editorial Illustration",
      caption: "Bespoke Warm Luxury Portrait",
      src: "./assets/celebrant-editorial.jpg",
      alt: "Painterly luxury editorial portrait illustration of the birthday celebrant in a dark velvet dinner jacket with a champagne pocket square",
    },
    {
      id: "bitmoji",
      label: "3D Birthday Bitmoji",
      caption: "Raising a Glass of Chapman",
      src: "./assets/celebrant-bitmoji.jpg",
      alt: "Stylized 3D Bitmoji illustration of the birthday celebrant smiling in a cream blazer while holding a crystal glass of Chapman mocktail",
    },
    {
      id: "photo",
      label: "Original Portrait",
      caption: "The Man of the Hour",
      src: "./assets/celebrant-photo.jpg",
      alt: "Portrait photograph of the birthday celebrant",
    },
  ],

  // Order of the Day / Itinerary
  schedule: [
    {
      time: "5:00 PM",
      phase: "Arrival & Reception",
      title: "Mocktail Hour & Red Carpet Portraits",
      location: "Chickenandmore Courtyard, Wuse II",
      description:
        "Warm welcomes, chilled Chapman & Virgin Coladas on arrival, soft acoustic grooves, and keepsake portraits.",
    },
    {
      time: "6:00 PM",
      phase: "Tributes",
      title: "Welcome Toast & Birthday Reflections",
      location: "Main Dining Lounge",
      description:
        "Heartfelt toasts, shared stories, and celebratory wishes from family and lifelong friends.",
    },
    {
      time: "6:45 PM",
      phase: "The Feast",
      title: "Curated Birthday Dinner Service",
      location: "Private Dining Hall",
      description:
        "Freshly prepared pre-selected plates—from Smoky Jollof & Asun Rice to traditional Nigerian soups & swallows.",
    },
    {
      time: "8:15 PM",
      phase: "The 40th Milestone",
      title: "40th Cake Cutting & Candlelight Toast",
      location: "Center Table",
      description:
        "Raising our glasses to forty golden years and a glorious new chapter ahead, with birthday cake and chilled mocktails.",
    },
    {
      time: "9:00 PM – Late",
      phase: "The After-Party",
      title: "Music, Dancing & Late-Evening Vibes",
      location: "Chickenandmore Lounge",
      description:
        "Timeless classics, Afrobeats, laughter, and unforgettable memories late into the night.",
    },
  ],

  // Menus
  menus: {
    rice: [
      {
        id: "chinese-fried-rice",
        name: "Chinese Fried Rice",
        needsProtein: false,
        tag: "Complete Dish · No Extra Protein",
        description:
          "Fragrant wok-tossed rice with crisp garden vegetables, sesame aromatics, and delicate seasoning. Served as-is (excluded from separate protein selection).",
      },
      {
        id: "asun-rice",
        name: "Asun Rice",
        needsProtein: false,
        tag: "Complete Dish · No Extra Protein",
        description:
          "Spicy, fire-grilled peppered goat meat folded directly into richly spiced celebratory rice. Served complete (excluded from separate protein selection).",
      },
      {
        id: "smokey-jollof-rice",
        name: "Smokey Jollof Rice",
        needsProtein: true,
        tag: "Includes Peppered Protein",
        description:
          "Authentic wood-smoke kissed Nigerian jollof paired with your choice of Peppered Goat Meat, Peppered Chicken, or Peppered Beef.",
      },
      {
        id: "native-rice",
        name: "Native Rice",
        needsProtein: true,
        tag: "Includes Peppered Protein",
        description:
          "Rich palm-oil infused local delicacy with aromatic indigenous spices, served with your choice of Peppered Goat Meat, Peppered Chicken, or Peppered Beef.",
      },
    ],
    proteins: [
      {
        id: "peppered-goat-meat",
        name: "Peppered Goat Meat",
        tag: "House Favorite",
        description:
          "Tender slow-braised goat meat tossed in a bold, smoky Nigerian pepper sauce.",
      },
      {
        id: "peppered-chicken",
        name: "Peppered Chicken",
        tag: "Grilled & Glazed",
        description:
          "Succulent golden-grilled chicken glazed in rich, aromatic peppered sauce.",
      },
      {
        id: "peppered-beef",
        name: "Peppered Beef",
        tag: "Savory Classic",
        description:
          "Juicy seared beef cuts simmered in a rich, savory pepper reduction.",
      },
    ],
    soups: [
      {
        id: "vegetable-soup",
        name: "Vegetable Soup",
        description: "Fresh leafy greens gently simmered in a rich, savory traditional pepper base.",
      },
      {
        id: "afang",
        name: "Afang",
        description: "Velvety Calabar delicacy combining waterleaf and finely shredded afang leaves.",
      },
      {
        id: "eforiro",
        name: "Efo Riro",
        description: "Rich Yoruba-style braised spinach stew layered with sweet peppers, locust beans, and depth.",
      },
      {
        id: "egusi",
        name: "Egusi",
        description: "Toasted melon seed soup simmered to a rich, nutty finish with tender leafy greens.",
      },
      {
        id: "banga",
        name: "Banga",
        description: "Aromatic palm-fruit extract soup infused with traditional spices and warm coastal notes.",
      },
      {
        id: "bitter-leaf",
        name: "Bitter Leaf",
        description: "Classic slow-simmered delicacy balancing savory depth with washed bitter leaf.",
      },
    ],
    swallows: [
      {
        id: "semo",
        name: "Semo",
        description: "Silky, smooth, and delicately light.",
      },
      {
        id: "pounded-yam",
        name: "Pounded Yam",
        description: "Classic velvety pillow-soft pounded yam.",
      },
      {
        id: "plantain-flour",
        name: "Plantain Flour",
        description: "Wholesome, richly textured unripe plantain swallow.",
      },
    ],
    mocktails: [
      {
        id: "virgin-colada",
        name: "Virgin Colada",
        tag: "Creamy & Tropical",
        description: "Velvety coconut cream and chilled golden pineapple garnished with a fresh pineapple leaf.",
      },
      {
        id: "virgin-mojito",
        name: "Virgin Mojito",
        tag: "Crisp & Botanical",
        description: "Freshly muddled garden mint, bright lime juice, cane syrup, and sparkling chilled soda.",
      },
      {
        id: "chapman",
        name: "Chapman",
        tag: "House Icon",
        description: "Nigeria's beloved ruby-red refresher layered with citrus, cucumber ribbons, and aromatic bitters.",
      },
      {
        id: "strawberry-sensation",
        name: "Strawberry Sensation",
        tag: "Berry Reserve",
        description: "Lush crushed strawberries balanced with bright citrus zest over sparkling crystal ice.",
      },
    ],
    exampleCombos: [
      {
        label: "Asun Rice + Virgin Colada",
        mealTrack: "rice",
        riceDish: "Asun Rice",
        protein: "",
        soup: "",
        swallow: "",
        mocktail: "Virgin Colada",
      },
      {
        label: "Native Rice + Peppered Goat Meat + Chapman",
        mealTrack: "rice",
        riceDish: "Native Rice",
        protein: "Peppered Goat Meat",
        soup: "",
        swallow: "",
        mocktail: "Chapman",
      },
      {
        label: "Banga + Semo + Peppered Beef + Virgin Mojito",
        mealTrack: "swallow",
        riceDish: "",
        protein: "Peppered Beef",
        soup: "Banga",
        swallow: "Semo",
        mocktail: "Virgin Mojito",
      },
    ],
  },

  // Official Invited Guest List (26 Guests)
  guests: [
    { id: 1, name: "Taiwo" },
    { id: 2, name: "Lore" },
    { id: 3, name: "Kemi" },
    { id: 4, name: "Sinta" },
    { id: 5, name: "Eli" },
    { id: 6, name: "Dami" },
    { id: 7, name: "Bro Muyiwa" },
    { id: 8, name: "Bukky" },
    { id: 9, name: "Uncle Emma" },
    { id: 10, name: "Aunty Sarah" },
    { id: 11, name: "Pafenoh" },
    { id: 12, name: "Sis Mary" },
    { id: 13, name: "Tayo" },
    { id: 14, name: "Mercy" },
    { id: 15, name: "Aunty Funke" },
    { id: 16, name: "Bro Wale" },
    { id: 17, name: "Tope Mustapha" },
    { id: 18, name: "Sis Joy" },
    { id: 19, name: "Ebuka" },
    { id: 20, name: "Ab" },
    { id: 21, name: "Oyin" },
    { id: 22, name: "Bro Ayo" },
    { id: 23, name: "Sam" },
    { id: 24, name: "Victor" },
    { id: 25, name: "Bro Dayo" },
    { id: 26, name: "Sis Dayo" },
  ],

  // Warm starter wishes for the digital guestbook
  starterWishes: [
    {
      id: "wish-1",
      author: "Kemi",
      tag: "Cheers to More Grace",
      message:
        "Wishing you a year filled with laughter, abundant blessings, and unforgettable memories. Cannot wait to celebrate you at Chickenandmore!",
      timestamp: "Pinned Tribute",
    },
    {
      id: "wish-2",
      author: "Taiwo",
      tag: "Day One",
      message:
        "To a true brother and steady friend—may this new chapter bring you elevated wins, peace of mind, and endless joy. Save me a glass of Chapman!",
      timestamp: "Pinned Tribute",
    },
    {
      id: "wish-3",
      author: "Uncle Emma",
      tag: "Family Blessing",
      message:
        "May your days be long, fruitful, and surrounded by people who genuinely cherish you. Looking forward to a grand evening together in Wuse II.",
      timestamp: "Pinned Tribute",
    },
    {
      id: "wish-4",
      author: "Bro Muyiwa",
      tag: "Golden Year",
      message:
        "Here's to good health, great company, and smoky jollof! Happy birthday in advance—we are showing up in style for you.",
      timestamp: "Pinned Tribute",
    },
  ],
};
