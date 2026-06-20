export interface CraftHeritage {
  id: string;
  name: string;
  state: string;
  district: string;
  history: string;
  origin: string;
  significance: string;
  process: string;
  tools: string[];
  materials: string[];
  timeRequired: string;
  imageUrl: string;
  videoUrl: string;
  interview: {
    artisanName: string;
    quote: string;
    role: string;
  };
  documentationLink: string;
}

export const CRAFT_HERITAGE_DB: CraftHeritage[] = [
  {
    id: "HER-DH-01",
    name: "Dharmavaram Sarees",
    state: "Andhra Pradesh",
    district: "Anantapur",
    history: "Dharmavaram sarees trace their origin to the late 19th century under the patronage of local kings. Named after Dharmavaram town in Anantapur, the weaving process was pioneered by local community clusters who moved from cotton production to high-quality Mulberry silk embroidery.",
    origin: "Dharmavaram, Anantapur District, Andhra Pradesh. Climatic conditions in Southern AP support mulberry silkworm cultivation.",
    significance: "Worn primarily during grand weddings and religious festivities, Dharmavaram silk is characterized by its broad double-toned borders, heavy gold zari brocades, and traditional motifs resembling temple ceilings and peacock feathers.",
    process: "The silk threads are first washed and dyed using natural vegetable dyes or chemical dyes before weft-warping on multi-pedal wooden handlooms. The design is integrated row-by-row using punch card Jacquard setups.",
    tools: ["Traditional Wooden Fly-shuttle Loom", "Charka Spinning Wheel", "Jacquard Punch Cards", "Sizing Brushes"],
    materials: ["Pure Mulberry Silk Thread", "Gold & Silver Gilded Zari Thread", "Natural Dye Extracts", "Starch Glue"],
    timeRequired: "14 - 20 days per saree",
    imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // standard placeholder embeddable
    interview: {
      artisanName: "Srinivasulu Chary",
      quote: "Weaving a Dharmavaram is not a job, it is a spiritual meditation. Every thread crossing carries our ancestral prayers.",
      role: "Master Weaver, 4th Generation"
    },
    documentationLink: "https://search.ipindia.gov.in/GIRPublic/Application/Details/102"
  },
  {
    id: "HER-PC-02",
    name: "Pochampally Sarees",
    state: "Telangana",
    district: "Nalgonda",
    history: "Pochampally Ikat or 'Chitra Patola' emerged centuries ago in the Nalgonda district. The town of Bhoodan Pochampally is widely recognized for having the world's most complex tie-and-dye warp and weft alignments.",
    origin: "Bhoodan Pochampally, Yadadri Bhuvanagiri District, Telangana. Known globally as the 'Silk City of India'.",
    significance: "Pochampally sarees are famous for their unique, sharp geometric block designs created using the Double Ikat technique. They were certified under India's GI Act in 2005.",
    process: "Threads are tied into intricate groups resembling patterns and dyed several times (resist-dyeing). The colored threads are then untied and perfectly aligned on handlooms to create exact geometric shapes.",
    tools: ["Tie & Dye Bobbin Stands", "Alignment Frame (Asu Wood)", "Hand Loom Shuttle", "Dyeing Vats"],
    materials: ["Pure Mulberry Silk Weaving Yarn", "Natural Indigo and Madder Dyes", "Waterproof Binding Strips"],
    timeRequired: "10 - 15 days per saree",
    imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    interview: {
      artisanName: "K. Laxmaiah",
      quote: "If your tie-and-dye alignment is off by even half a millimeter, the entire geometric pattern turns fuzzy. Total focus is required.",
      role: "Ikat Dyeing Expert"
    },
    documentationLink: "https://search.ipindia.gov.in/GIRPublic/Application/Details/4"
  },
  {
    id: "HER-BA-03",
    name: "Banarasi Sarees",
    state: "Uttar Pradesh",
    district: "Varanasi",
    history: "Historically mentioned in the Mahabharata and Buddhist scriptures, Banarasi weaving reached its absolute peak of luxury under Mughal Emperor Akbar, introducing Persian floral gold motifs (Zari) woven with fine Indian silk.",
    origin: "Varanasi, Uttar Pradesh, along the banks of the Ganges.",
    significance: "Characterized by intricate gold/silver brocade patterns, heavy silk, and detailed engravings. A staple of Indian bridal wear and royal heritage.",
    process: "Weavers create complex punch-cards comprising millions of holes. The loom requires two artisans: one operating the pedals, the other coordinating the supplementary zari threads row-by-row.",
    tools: ["Drawloom (Jala Loom)", "Jacquard Machine Attachments", "Hand Shuttles"],
    materials: ["Mulberry Silk Yarn", "Pure Silver/Gold Zari threads", "Zari wires", "Organic Dye Powders"],
    timeRequired: "20 - 45 days per piece",
    imageUrl: "https://images.unsplash.com/photo-1610030470216-1f6cc978939c?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    interview: {
      artisanName: "Maqbool Hasan",
      quote: "The handloom Banarasi has a soul. No machine in the world can replicate the tiny variations that make it unique.",
      role: "National Awardee Weaver"
    },
    documentationLink: "https://search.ipindia.gov.in/GIRPublic/Application/Details/46"
  },
  {
    id: "HER-PT-04",
    name: "Jaipur Blue Pottery",
    state: "Rajasthan",
    district: "Jaipur",
    history: "Imported from Persia through Lahore, Jaipur Blue Pottery was heavily popularized by Maharaja Ram Singh in the 19th century. Ram Singh sent local artists to Delhi to master the craft of glazing without natural clay.",
    origin: "Jaipur, Rajasthan.",
    significance: "It is the only pottery type globally made without clay. It does not develop cracks and stays cool under excessive heat. Highly glazed in deep cobalt blues.",
    process: "A dough is prepared from quartz, glass powder, sajji, and multani mitti. The dough is rolled thin, molded, hand-smoothed, painted using fine natural hair brushes, and glazed in a wood kiln at 800°C.",
    tools: ["Plaster of Paris Molds", "Wood-fired Kilns", "Squirrel-hair brushes", "Fine Grinding Stones"],
    materials: ["Quartz Stone Powder", "Glass Powder", "Cobalt Oxide (Blue)", "Copper Oxide (Green)", "Gum"],
    timeRequired: "5 - 7 days per batch",
    imageUrl: "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    interview: {
      artisanName: "Gopal Saini",
      quote: "Since we do not use clay, the dough is incredibly inelastic. Shaping it by hand without tearing is a fragile skill.",
      role: "Blue Pottery Master Craftsman"
    },
    documentationLink: "https://search.ipindia.gov.in/GIRPublic/Application/Details/34"
  },
  {
    id: "HER-WD-05",
    name: "Kondapalli Toys",
    state: "Andhra Pradesh",
    district: "Krishna",
    history: "Believed to have been brought by Rajasthani migrants in the 16th century, these toys are crafted by the Arya Kshatriya community who are referenced in Brahmanda Purana. They are central to regional Dussehra festive displays.",
    origin: "Kondapalli, Krishna District, Andhra Pradesh.",
    significance: "Drawn from local folklore, village professions, and epics, these toys are lightweight, lead-free, and painted with organic tamarind glue paints.",
    process: "The soft wood is first carved, then smooth-sanded. Joint sections are bound using a paste made of tamarind seed powder and wood glue. Toys are painted using fine watercolor brushes.",
    tools: ["Carving Chisels (Vuli)", "Wooden Lathes", "Polishing Sandpaper", "Hand Saws"],
    materials: ["Tella Poniki Softwood", "Tamarind Seed Resin", "Natural Shellac Leaf Dyes", "Lead-free paints"],
    timeRequired: "2 - 3 days per toy",
    imageUrl: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    interview: {
      artisanName: "Subba Rao",
      quote: "Our Poniki wood is soft as butter but once treated, it stays light and survives for generations of children.",
      role: "Arya Kshatriya Wood Carver"
    },
    documentationLink: "https://search.ipindia.gov.in/GIRPublic/Application/Details/14"
  },
  {
    id: "HER-KM-06",
    name: "Kalamkari Art",
    state: "Andhra Pradesh",
    district: "Chittoor",
    history: "In ancient times, groups of singers and musicians wandered from village to village illustrating stories from Hindu epics on cloth using natural dye pens. This gave rise to Srikalahasti Kalamkari painted styles.",
    origin: "Srikalahasti, Chittoor District, Andhra Pradesh.",
    significance: "Kalamkari involves 23 rigorous stages of organic processing, strictly utilizing natural elements like milk, charcoal, rust, and jaggery. Verified GI handicraft.",
    process: "Cloth is soaked in myrobalan fruit solutions and buffalo milk (to avoid dye bleeding). Outlines are drafted using fermented bamboo pens dipped in jaggery-iron rust water.",
    tools: ["Bamboo Writing Pens (Kalam)", "Copper Boiling Vessels", "River Running Stones"],
    materials: ["Organic Cotton Canvas", "Cow Milk", "Iron Filings & Jaggery", "Alum mordants", "Indigo/Pomegranate dyes"],
    timeRequired: "10 - 25 days per cloth painting",
    imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    interview: {
      artisanName: "Niranjan Jonnalagadda",
      quote: "Our dyes flow with wild plants. This is not chemical printing; it is a sacred bond between craft and forest.",
      role: "Kalamkari Botanical Artist"
    },
    documentationLink: "https://search.ipindia.gov.in/GIRPublic/Application/Details/30"
  },
  {
    id: "HER-NP-07",
    name: "Nirmal Paintings",
    state: "Telangana",
    district: "Adilabad",
    history: "Originated in the 14th century in Nirmal town under patronage of regional local chieftains. Known for integrating gold foil painting work over highly lacquer-baked hardwood plaques.",
    origin: "Nirmal town, Adilabad District, Telangana.",
    significance: "Illustrates mythological themes, Mughal miniatures, and floral borders using brilliant golden colors extracted from natural herbal sources and minerals.",
    process: "Locally sourced teak softwood (Poniki) is prepared with chalk paste, then hand-painted with minute detail. Gold color pigments are painted, followed by several layers of heavy natural herbal varnish.",
    tools: ["Squirrel Hair Detail Brushes", "Polishing Flannel Cloth", "Wood Sanding Lathes"],
    materials: ["Poniki Wood Plaques", "Natural Chalk Paste", "Herbal Golden Lacquer Paint", "Starch glue"],
    timeRequired: "5 - 9 days per painting",
    imageUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    interview: {
      artisanName: "Raju Nirmal",
      quote: "The gold sheen in Nirmal paintings does not fade for 100 years. Our secret lies in the herbal varnish we cook.",
      role: "Traditional Nirmal Crafts Master"
    },
    documentationLink: "https://search.ipindia.gov.in/GIRPublic/Application/Details/53"
  },
  {
    id: "HER-BB-08",
    name: "Bamboo Crafts & Weaving",
    state: "Assam",
    district: "Majuli",
    history: "Assamese culture is fully intertwined with bamboo. From building houses to household fishing baskets and traditional umbrellas (Jaapi), writing registers date the craft back over 1200 years.",
    origin: "Majuli Island, Assam.",
    significance: "Bamboos are treated naturally (smoked or buried under riverbeds) to prevent pest infection. Standard non-toxic organic manufacturing.",
    process: "Local mature bamboo stalks are selected, cut, split into thousands of micro-fine pliable ribbons, and weaved into highly tight nets, shapes, hats, or baskets.",
    tools: ["Dao (Traditional Cleaving Knife)", "Splitting Wedges", "Smoothing Sandpaper"],
    materials: ["Mature Bhuka Bamboo", "Rattan Cane ropes", "Ash polish"],
    timeRequired: "3 - 5 days per item",
    imageUrl: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=600",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    interview: {
      artisanName: "Bhabananda Dutta",
      quote: "Bamboo is our birth companion. We weave basket items to harvest the rice that feeds our villages.",
      role: "Bamboo Guild Chief"
    },
    documentationLink: "http://www.majuli.org/crafts"
  }
];

export interface StateHeritageData {
  stateName: string;
  historicalInfo: string;
  crafts: string[];
  localArtisans: string[];
  youtubeVideoId: string;
}

export const STATE_HERITAGE_MAP: Record<string, StateHeritageData> = {
  "Andhra Pradesh": {
    stateName: "Andhra Pradesh",
    historicalInfo: "Andhra Pradesh is home to diverse geographical landscapes fostering age-old micro-industries ranging from leather puppet arts to complex Srikalahasti kalamkari plant-pigment dyeing and the rich wedding silkmaking clusters of Dharmavaram.",
    crafts: ["Dharmavaram Silk Sarees", "Kondapalli Softwood Toys", "Srikalahasti Kalamkari Painted Art", "Machilipatnam Block Kalamkari"],
    localArtisans: ["Srinivasulu Chary (Dharmavaram)", "A. Subba Rao (Kondapalli Toys)", "Niranjan Jonnalagadda (Kalamkari)"],
    youtubeVideoId: "dQw4w9WgXcQ"
  },
  "Telangana": {
    stateName: "Telangana",
    historicalInfo: "Famous for the historic Deccan Sultanate textile registries, Telangana is characterized by high-complexity Double Ikat Pochampally weaving, hand-baked golden lacquer Nirmal mini portraits, and metallic Dhokra castings of Adilabad.",
    crafts: ["Pochampally Double-Ikat Sarees", "Nirmal Lacquer Paintings", "Silver Filigree of Karimnagar", "Pembarthi Metal Crafts"],
    localArtisans: ["K. Laxmaiah (Pochampally Ikat)", "Raju Nirmal (Nirmal Paintings)", "M. Venkatesh (Karimnagar Filigree)"],
    youtubeVideoId: "dQw4w9WgXcQ"
  },
  "Uttar Pradesh": {
    stateName: "Uttar Pradesh",
    historicalInfo: "Uttar Pradesh hosts some of the world's most luxurious royal textile guilds, spearheaded by the multi-century old Banarasi gold-zari weaver clusters of Varanasi and the clay pots of Khurja.",
    crafts: ["Banarasi Zari Silk Sarees", "Bhadohi Hand-Knotted Carpets", "Khurja Glazed Pottery", "Lucknow Chikan Embroidery"],
    localArtisans: ["Maqbool Hasan (Varanasi Silk)", "Rameez Khan (Silk Weaving)", "Venkateswara Rao (Lucknow Chikan Details)"],
    youtubeVideoId: "dQw4w9WgXcQ"
  },
  "Rajasthan": {
    stateName: "Rajasthan",
    historicalInfo: "Known for royal desert colors, miniature paintings, and extremely unique non-clay glazing workshops of Blue Pottery in Jaipur alongside Sanganer handblock prints.",
    crafts: ["Jaipur Blue Pottery", "Sanganeri Hand Block Prints", "Kota Doria Handloom Fine Cloth", "Thewa Gold-Glass Jewelry"],
    localArtisans: ["Gopal Saini (Blue Pottery)", "Mohan Lal Gehlot (Jaipur Crafts)", "Harish Chandra (Sanganeri Prints)"],
    youtubeVideoId: "dQw4w9WgXcQ"
  },
  "Bihar": {
    stateName: "Bihar",
    historicalInfo: "Bihar yields the Mithila paintings drafted on paper using twigs and natural tree dyes, and organic Bhagalpuri Eri and Tussar silk spun out of wild forest cocoons.",
    crafts: ["Madhubani Mithila Painting", "Bhagalpuri Tussar & Eri Silk", "Sikki Grass Baskets"],
    localArtisans: ["Gauri Devi (Madhubani Folk Paintings)", "Savitri Devi (Sikki Baskets)"],
    youtubeVideoId: "dQw4w9WgXcQ"
  },
  "Karnataka": {
    stateName: "Karnataka",
    historicalInfo: "Karnataka is blessed with ivory-wood forests supporting Channapatna lathe turning crafts and the exclusive royals patterns of Mysore silk.",
    crafts: ["Channapatna Lacquerware Toys", "Mysore Pure Silk Sarees", "Ilkal Handloom", "Bidriware Metal Inlay"],
    localArtisans: ["Mahadeva Shetty (Channapatna Woodcraft)", "K. Varadaraju (Mysore Silk Designs)"],
    youtubeVideoId: "dQw4w9WgXcQ"
  },
  "Odisha": {
    stateName: "Odisha",
    historicalInfo: "Odisha holds the silver thread filigree or Tarakasi of Cuttack and the complex tie-and-dyed Ikat cotton saris of Sambalpur.",
    crafts: ["Cuttack Silver Filigree (Tarakasi)", "Sambalpuri Handloom Ikat Sarees", "Pipli Applique Fabrics"],
    localArtisans: ["Niranjan Sahoo (Fine Silver Filigree)", "Rudra Prasanna (Sambalpuri Saree Weaving)"],
    youtubeVideoId: "dQw4w9WgXcQ"
  }
};
