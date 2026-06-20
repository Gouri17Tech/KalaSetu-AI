import React, { useState } from 'react';
import { CRAFT_HERITAGE_DB, STATE_HERITAGE_MAP, CraftHeritage, StateHeritageData } from '../dataHeritage';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Map, MapPin, Film, Scroll, History, Compass, Search, Award, Users, FileText, ArrowRight, Video, Calendar, Sparkles } from 'lucide-react';

export const HeritageMuseum: React.FC = () => {
  const [selectedState, setSelectedState] = useState<string>("Andhra Pradesh");
  const [selectedCraft, setSelectedCraft] = useState<CraftHeritage | null>(CRAFT_HERITAGE_DB[0]);
  const [timelinePeriod, setTimelinePeriod] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [galleryCategory, setGalleryCategory] = useState<string>("all");

  const timelineData = [
    {
      year: "3000 BC",
      title: "Indus Valley Civilisation Pottery",
      description: "Terracotta toys, glazed ceramic beads, and painted earthenware discovered in Harappa and Mohenjo-daro mark the birth of Indian soil artisans."
    },
    {
      year: "500 BC",
      title: "Vedic Handloom Weaving",
      description: "Rigveda specifies weavers as 'Tantuvayas'. Spinning wool, cotton, and gold threads becomes standard in regional royal robes."
    },
    {
      year: "1500 AD",
      title: "Mughal Craft Golden Era",
      description: "Empress Noor Jahan sponsors Kashida textiles. Persian handloom artisans arrive, merging flora structures with Banarasi silver brocades."
    },
    {
      year: "1903 AD",
      title: "The Swadeshi Craft Revival",
      description: "Mahatma Gandhi re-establishes Indian handloom weaving cottages as a tool of self-reliance, giving rise to local craft societies."
    },
    {
      year: "1999 AD",
      title: "India GI Registration Act",
      description: "The Geographical Indications of Goods Act protecting indigenous regional craftsmen and legacy standards enters official enforcement."
    },
    {
      year: "2026 AD",
      title: "KalaSetu AI Platform",
      description: "Integration of modern spectra scanners and automated digital certificate pipelines to connect 7 crore artisans directly to the world."
    }
  ];

  const filteredMuseumCrafts = CRAFT_HERITAGE_DB.filter((craft) => {
    const matchSearch = craft.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        craft.history.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        craft.state.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = galleryCategory === "all" || 
                     (galleryCategory === "textiles" && craft.name.toLowerCase().includes("saree")) ||
                     (galleryCategory === "pottery" && craft.name.toLowerCase().includes("pottery")) ||
                     (galleryCategory === "toys" && craft.name.toLowerCase().includes("toy")) ||
                     (galleryCategory === "paintings" && craft.name.toLowerCase().includes("art")) ||
                     (galleryCategory === "miscellaneous" && !craft.name.toLowerCase().includes("saree") && !craft.name.toLowerCase().includes("pottery") && !craft.name.toLowerCase().includes("toy") && !craft.name.toLowerCase().includes("art"));
    return matchSearch && matchCat;
  });

  const activeStateData = STATE_HERITAGE_MAP[selectedState];

  return (
    <div className="space-y-12">
      {/* Museum Hero Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <span className="px-3.5 py-1 rounded-full bg-purple-500/10 border border-purple-400/20 text-xs font-bold text-amber-400 uppercase tracking-[0.25em] font-sub inline-flex items-center gap-1.5 animate-pulse">
          <Compass className="w-3.5 h-3.5" /> Living History Archive
        </span>
        <h2 className="text-3xl sm:text-5xl font-display font-black text-white tracking-tight uppercase">
          Explore India's Living Heritage
        </h2>
        <p className="text-xs sm:text-sm text-gray-400 font-sans leading-relaxed">
          Unlock centuries of authentic craftsmanship, regional legends, and intricate manufacturing techniques. Seamlessly inspect certified GI products directly from their geographical roots.
        </p>
      </div>

      {/* SECTION 1: INTERACTIVE INDIA CRAFT MAP */}
      <div className="bg-gradient-to-br from-[#0F0D24] to-[#141130] rounded-3xl border border-purple-500/15 p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -z-10"></div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* MAP DISPLAY COLUMN (Left 5-cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-300 uppercase tracking-tight flex items-center gap-1.5">
                <Map className="w-5 h-5 text-amber-500" /> Interactive Craft Map
              </h3>
              <p className="text-[11px] text-gray-400">Click any colored state below to explore regional history and direct artisan contacts.</p>
            </div>

            {/* Simulated interactive state map layout */}
            <div className="relative border border-purple-500/20 bg-[#070514]/95 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[320px] shadow-[0_0_30px_rgba(139,92,246,0.1)] group">
              
              {/* Dynamic 3D depth grids */}
              <div className="absolute inset-0 flex items-center justify-center opacity-15 pointer-events-none select-none text-[8.5px] font-mono text-purple-400 text-center leading-4 overflow-hidden">
                <div className="w-full h-full border-t border-purple-500/10 [background-image:linear-gradient(rgba(139,92,246,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.1)_1px,transparent_1px)] [background-size:20px_20px] [transform:perspective(500px)_rotateX(30deg)]" />
              </div>

              {/* Floating active state indicator overlay */}
              <div className="absolute top-3 left-3 bg-[#110E26]/90 border border-amber-500/20 px-2.5 py-1 rounded-xl text-[9px] text-[#FFA000] font-mono font-bold animate-pulse flex items-center gap-1.5 z-20">
                <Sparkles className="w-3 h-3 text-amber-400" /> Active Registry: {selectedState || 'All India'}
              </div>

              {/* Enhanced Interactive SVG Map with smooth scales & glowing states */}
              <svg viewBox="0 0 400 420" className="w-full max-w-[320px] h-auto relative z-10 filter drop-shadow-[0_8px_24px_rgba(168,85,247,0.2)] transition-transform duration-500 group-hover:scale-[1.03]">
                {/* Outline base placeholder map */}
                <path d="M190,50 L200,60 L210,50 L220,55 L210,65 L211,75 L200,85 L202,125 L210,135 L225,120 L245,130 L250,150 L260,145 L275,160 L280,185 L320,187 L330,200 L320,210 L310,215 L290,212 L285,225 L270,225 L260,230 L255,242 L250,250 L270,265 L275,280 L255,295 L250,305 L265,315 L255,340 L210,380 L195,405 L180,380 L182,342 L172,320 L168,290 L158,280 L154,270 L144,260 L125,250 L115,240 L100,230 L95,210 L80,212 L65,190 L75,175 L85,170 L98,162 L120,165 L145,170 L165,150 L180,120 L185,110 Z" fill="#14112e" stroke="#3c306d" strokeWidth="1.5" />
                
                {/* Rajasthan */}
                <path d="M100,125 L140,115 L160,135 L155,160 L120,165 L101,152 Z" 
                  fill={selectedState === "Rajasthan" ? "url(#gradRajasthanActive)" : "#3a130c"} 
                  stroke="#F59E0B" strokeWidth={selectedState === "Rajasthan" ? 2.5 : 1.2}
                  className="transition-all duration-300 cursor-pointer hover:filter hover:brightness-125" 
                  onClick={() => setSelectedState("Rajasthan")} 
                />
                
                {/* Uttar Pradesh */}
                <path d="M165,115 L200,110 L225,120 L220,150 L182,156 L160,136 Z" 
                  fill={selectedState === "Uttar Pradesh" ? "url(#gradUPActive)" : "#250b57"} 
                  stroke="#A855F7" strokeWidth={selectedState === "Uttar Pradesh" ? 2.5 : 1.2}
                  className="transition-all duration-300 cursor-pointer hover:filter hover:brightness-125" 
                  onClick={() => setSelectedState("Uttar Pradesh")} 
                />

                {/* Bihar */}
                <path d="M225,120 L255,125 L260,145 L235,152 L221,148 Z" 
                  fill={selectedState === "Bihar" ? "url(#gradBiharActive)" : "#13103c"} 
                  stroke="#6366F1" strokeWidth={selectedState === "Bihar" ? 2.5 : 1.2}
                  className="transition-all duration-300 cursor-pointer hover:filter hover:brightness-125" 
                  onClick={() => setSelectedState("Bihar")} 
                />

                {/* Odisha */}
                <path d="M211,200 L240,210 L252,242 L225,245 L200,225 Z" 
                  fill={selectedState === "Odisha" ? "url(#gradOdishaActive)" : "#3d0621"} 
                  stroke="#F43F5E" strokeWidth={selectedState === "Odisha" ? 2.5 : 1.2}
                  className="transition-all duration-300 cursor-pointer hover:filter hover:brightness-125" 
                  onClick={() => setSelectedState("Odisha")} 
                />

                {/* Telangana */}
                <path d="M182,242 L205,230 L212,260 L195,280 L180,265 Z" 
                  fill={selectedState === "Telangana" ? "url(#gradTelanganaActive)" : "#041c2b"} 
                  stroke="#06B6D4" strokeWidth={selectedState === "Telangana" ? 2.5 : 1.2}
                  className="transition-all duration-300 cursor-pointer hover:filter hover:brightness-125" 
                  onClick={() => setSelectedState("Telangana")} 
                />

                {/* Andhra Pradesh */}
                <path d="M172,270 L195,280 L210,295 L190,345 L178,328 L168,290 Z" 
                  fill={selectedState === "Andhra Pradesh" ? "url(#gradAndhraActive)" : "#012018"} 
                  stroke="#10B981" strokeWidth={selectedState === "Andhra Pradesh" ? 2.5 : 1.2}
                  className="transition-all duration-300 cursor-pointer hover:filter hover:brightness-125" 
                  onClick={() => setSelectedState("Andhra Pradesh")} 
                />

                {/* Karnataka */}
                <path d="M142,280 L168,290 L178,328 L155,365 L144,320 L138,295 Z" 
                  fill={selectedState === "Karnataka" ? "url(#gradKarnatakaActive)" : "#2e1503"} 
                  stroke="#EAB308" strokeWidth={selectedState === "Karnataka" ? 2.5 : 1.2}
                  className="transition-all duration-300 cursor-pointer hover:filter hover:brightness-125" 
                  onClick={() => setSelectedState("Karnataka")} 
                />

                {/* Pulsing indicator pins */}
                <circle cx="120" cy="140" r="5" fill="#FBBF24" className="animate-ping origin-center" style={{ transformOrigin: '120px 140px' }} />
                <circle cx="120" cy="140" r="3" fill="#F59E0B" />

                <circle cx="185" cy="135" r="5" fill="#C084FC" className="animate-ping origin-center" style={{ transformOrigin: '185px 135px' }} />
                <circle cx="185" cy="135" r="3" fill="#A855F7" />

                <circle cx="185" cy="305" r="5" fill="#34D399" className="animate-ping origin-[#185px_305px] origin-center" style={{ transformOrigin: '185px 305px' }} />
                <circle cx="185" cy="305" r="3" fill="#10B981" />

                <circle cx="203" cy="258" r="5" fill="#22D3EE" className="animate-ping origin-center" style={{ transformOrigin: '203px 258px' }} />
                <circle cx="203" cy="258" r="3" fill="#06B6D4" />

                {/* SVG Color Gradients declaration */}
                <defs>
                  <linearGradient id="gradRajasthanActive" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                  <linearGradient id="gradUPActive" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C084FC" />
                    <stop offset="100%" stopColor="#9333EA" />
                  </linearGradient>
                  <linearGradient id="gradBiharActive" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818CF8" />
                    <stop offset="100%" stopColor="#4F46E5" />
                  </linearGradient>
                  <linearGradient id="gradOdishaActive" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F472B6" />
                    <stop offset="100%" stopColor="#DB2777" />
                  </linearGradient>
                  <linearGradient id="gradTelanganaActive" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#0891B2" />
                  </linearGradient>
                  <linearGradient id="gradAndhraActive" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="gradKarnatakaActive" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#CA8A04" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute bottom-3 left-3 bg-[#110E26]/90 p-2 text-[9px] rounded-xl border border-purple-500/10 text-gray-400 z-20">
                <p className="font-bold text-amber-400 mb-0.5">🇮🇳 Regional Nodes Grid:</p>
                <div className="flex gap-2">
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Certified Source</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span> Active Loom</span>
                </div>
              </div>
            </div>

            {/* Simple list-based selector for easier mouse control */}
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(STATE_HERITAGE_MAP).map((state) => (
                <button
                  key={state}
                  onClick={() => setSelectedState(state)}
                  className={`px-3 py-1.5 text-[10.5px] rounded-lg border font-semibold transition-all ${
                    selectedState === state ? 'bg-amber-500 text-purple-950 border-amber-400 font-bold' : 'bg-purple-950/20 border-purple-500/10 text-gray-300 hover:text-white'
                  }`}
                >
                  📍 {state}
                </button>
              ))}
            </div>
          </div>

          {/* STATE DETAILED DISPLAY COLUMN (Right 7-cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5 bg-[#0C091D]/60 border border-purple-500/10 p-5 rounded-2xl">
            <AnimatePresence mode="wait">
              {activeStateData && (
                <motion.div
                  key={selectedState}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-center border-b border-purple-500/10 pb-3">
                    <div>
                      <span className="text-[9.5px] uppercase text-amber-500 tracking-[0.2em] font-sub font-black">Region Showcase</span>
                      <h3 className="text-xl font-display font-black text-white">{activeStateData.stateName}</h3>
                    </div>
                    <span className="text-2xl">🇮🇳</span>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed font-sans">{activeStateData.historicalInfo}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {/* Living Crafts segment */}
                    <div className="space-y-2">
                      <h4 className="text-[10.5px] uppercase font-bold text-purple-300 flex items-center gap-1.5 tracking-wider">
                        <Scroll className="w-3.5 h-3.5" /> Traditional Specialties:
                      </h4>
                      <ul className="space-y-1.5">
                        {activeStateData.crafts.map((c, i) => (
                          <li key={i} className="text-xs text-gray-300 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Local Artisans list */}
                    <div className="space-y-2">
                      <h4 className="text-[10.5px] uppercase font-bold text-amber-400 flex items-center gap-1.5 tracking-wider">
                        <Users className="w-3.5 h-3.5" /> Certified Local Artisans:
                      </h4>
                      <ul className="space-y-1.5">
                        {activeStateData.localArtisans.map((a, i) => (
                          <li key={i} className="text-xs text-[#F8F8FF] font-sub font-semibold flex items-center gap-1.5">
                            👤 {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Virtual Video and educational guide */}
                  <div className="border-t border-purple-500/10 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-purple-950/40 text-purple-400">
                        <Video className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10.5px] font-semibold text-white">Vedic Heritage Documentary</p>
                        <p className="text-[9.5px] text-gray-400">22-Minute field video available</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const craft = CRAFT_HERITAGE_DB.find((ch) => ch.state === selectedState);
                        if (craft) setSelectedCraft(craft);
                      }}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1"
                    >
                      View Live Crafts Catalog <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* SECTION 2: CRAFT ENCYCLOPEDIA (Explores traditional crafts detailed specs on demand) */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-purple-500/15 pb-4 gap-4">
          <div>
            <h3 className="text-xl font-display font-black text-white uppercase tracking-tight flex items-center gap-2">
              <Scroll className="w-5 h-5 text-purple-400" /> Traditional Craft Archive
            </h3>
            <p className="text-xs text-gray-400">Click any specialized craft down below to display detailed tool list, process logs or documentation files.</p>
          </div>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {/* Gallery Category selectors */}
            {["all", "textiles", "pottery", "toys", "paintings", "miscellaneous"].map((cat) => (
              <button
                key={cat}
                onClick={() => setGalleryCategory(cat)}
                className={`px-3 py-1 text-[10px] uppercase font-bold rounded-full border transition-all ${
                  galleryCategory === cat ? 'bg-purple-600 text-white border-transparent' : 'bg-purple-950/10 border-purple-500/10 text-gray-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Carousel Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredMuseumCrafts.map((craft) => (
            <div
              key={craft.id}
              onClick={() => setSelectedCraft(craft)}
              className={`p-4 rounded-2xl border transition-all duration-300 pointer group cursor-pointer space-y-3 ${
                selectedCraft?.id === craft.id ? 'bg-[#1C173D] border-[#FFD700] shadow-xl' : 'bg-[#0F0D24] border-purple-500/10 hover:border-purple-500/35'
              }`}
            >
              <div className="h-40 rounded-xl overflow-hidden relative">
                <img
                  src={craft.imageUrl}
                  alt={craft.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/75 backdrop-blur-md rounded text-[9.5px] text-amber-400 font-mono">
                  ⌛ {craft.timeRequired}
                </span>
                <span className="absolute top-2 left-2 bg-purple-900/90 text-white text-[9px] px-2 py-0.5 rounded font-sub">
                  📍 {craft.state}
                </span>
              </div>

              <div>
                <h4 className="text-white text-xs font-semibold font-display group-hover:text-[#FFD700] transition-colors">{craft.name}</h4>
                <p className="text-[10.5px] text-gray-400 line-clamp-2 mt-1 leading-relaxed font-sans">{craft.history}</p>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-purple-500/5 text-[10px]">
                <span className="text-purple-400 font-semibold uppercase">{craft.district} Hub</span>
                <span className="text-amber-400 flex items-center gap-1 font-bold">Inspect Specs &rarr;</span>
              </div>
            </div>
          ))}
        </div>

        {/* DETAILED CRAFT SPECIFICATION IF SELECTED (Renders exact parameters!) */}
        <AnimatePresence>
          {selectedCraft && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-gradient-to-tr from-[#161332] to-[#110E27] rounded-3xl border border-purple-500/20 p-6 space-y-6 relative"
            >
              <button
                onClick={() => setSelectedCraft(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white-60"
              >
                ✕ Close Details
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Visual Section & Origin */}
                <div className="md:col-span-4 space-y-4">
                  <img
                    src={selectedCraft.imageUrl}
                    alt={selectedCraft.name}
                    className="w-full h-56 rounded-2xl object-cover border border-purple-500/10 shadow-lg"
                  />
                  <div className="bg-[#070514]/75 p-4 rounded-2xl border border-purple-500/5 space-y-2">
                    <span className="text-[9px] uppercase font-black text-amber-400 tracking-wider">Historical Origin</span>
                    <p className="text-xs text-gray-300 font-sub leading-snug">
                      <strong>Center:</strong> {selectedCraft.origin}
                    </p>
                    <p className="text-xs text-gray-300 font-sub leading-snug">
                      <strong>Standard Assembly Period:</strong> {selectedCraft.timeRequired}
                    </p>
                  </div>
                </div>

                {/* Specific features display */}
                <div className="md:col-span-8 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/25 text-[10px] text-[#FFA000] font-bold rounded-full">
                      GI-REGISTRY: APPLICABLE
                    </span>
                    <h3 className="text-lg font-display font-black text-white">{selectedCraft.name} Specification Card</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1 bg-[#1A163B]/50 p-3.5 rounded-xl border border-purple-500/5">
                      <strong className="text-xs text-purple-300 flex items-center gap-1"><History className="w-3.5 h-3.5" /> History & Mythos</strong>
                      <p className="text-[11.5px] text-gray-300 leading-relaxed font-sans">{selectedCraft.history}</p>
                    </div>

                    <div className="space-y-1 bg-[#1A163B]/50 p-3.5 rounded-xl border border-purple-500/5">
                      <strong className="text-xs text-amber-300 flex items-center gap-1">🏆 Cultural Significance</strong>
                      <p className="text-[11.5px] text-gray-300 leading-relaxed font-sans">{selectedCraft.significance}</p>
                    </div>
                  </div>

                  <div className="space-y-2 bg-[#09071A]/80 p-4 rounded-xl border border-purple-500/10">
                    <strong className="text-xs text-teal-400">⚙️ 23-Stage Manufacturing & Dyeing Process:</strong>
                    <p className="text-xs text-gray-300 leading-relaxed font-sans">{selectedCraft.process}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <strong className="text-[10.5px] text-purple-400 uppercase tracking-widest block">Tools Utilized</strong>
                      <div className="flex flex-wrap gap-1">
                        {selectedCraft.tools.map((t, idx) => (
                          <span key={idx} className="bg-purple-950/40 text-purple-300 text-[10px] px-2 py-0.5 rounded border border-purple-500/10">{t}</span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <strong className="text-[10.5px] text-amber-400 uppercase tracking-widest block">Base Raw Materials</strong>
                      <div className="flex flex-wrap gap-1">
                        {selectedCraft.materials.map((m, idx) => (
                          <span key={idx} className="bg-amber-950/20 text-amber-300 text-[10px] px-2 py-0.5 rounded border border-amber-500/10">{m}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Interview & Verification Data */}
                  <div className="bg-[#121028] border-l-2 border-amber-500 p-3.5 rounded-r-xl space-y-1">
                    <p className="text-[10.5px] italic text-[#FFE082] leading-relaxed font-sans">"{selectedCraft.interview.quote}"</p>
                    <p className="text-[9.5px] uppercase font-bold text-gray-400">Interview: {selectedCraft.interview.artisanName} — {selectedCraft.interview.role}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <a
                      href={selectedCraft.documentationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-gradient-to-r from-[#201D40] to-indigo-950 border border-purple-500/25 text-xs text-purple-300 hover:text-white rounded-xl text-center font-semibold"
                    >
                      📁 Register GI Registry Document
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SECTION 3: CRAFT TIMELINE TRACKER */}
      <div className="bg-[#0D0B1F]/45 border border-purple-500/10 rounded-3xl p-6 space-y-6">
        <div className="space-y-1 text-center">
          <h3 className="text-xl font-display font-black text-white uppercase tracking-tight flex items-center justify-center gap-1.5">
            <History className="w-5 h-5 text-amber-400 animate-spin-slow" /> Craft Civilisation Timeline
          </h3>
          <p className="text-xs text-gray-400">Trace the historical milestones of the Indian artisan ecosystems across five millennia.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pt-3">
          {timelineData.map((node, idx) => (
            <button
              key={idx}
              onClick={() => setTimelinePeriod(idx)}
              className={`p-3 rounded-2xl border text-center transition-all ${
                timelinePeriod === idx ? 'bg-purple-900/30 border-purple-400 shadow-md scale-102' : 'bg-purple-950/5 border-purple-500/10 hover:border-purple-500/20'
              }`}
            >
              <span className="text-xs font-black font-mono text-amber-400 block">{node.year}</span>
              <span className="text-[9.5px] text-gray-500 block truncate mt-0.5">{node.title}</span>
            </button>
          ))}
        </div>

        <div className="bg-[#080616] p-4 rounded-2xl border border-purple-500/10">
          <div className="flex gap-2">
            <span className="text-xl text-purple-500">🏛️</span>
            <div>
              <h4 className="text-xs font-sub font-semibold text-white">{timelineData[timelinePeriod].title} ({timelineData[timelinePeriod].year})</h4>
              <p className="text-[11.5px] text-gray-400 leading-relaxed font-sans mt-1">{timelineData[timelinePeriod].description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
