import React, { useState, useEffect } from 'react';
import { User, UserRole } from './types';
import { INITIAL_USERS, INITIAL_PRODUCTS, ROLE_DEMO_NOTIFICATIONS } from './data';
import { HeroCanvas } from './components/HeroCanvas';
import { DashboardArtisan } from './components/DashboardArtisan';
import { DashboardBuyer } from './components/DashboardBuyer';
import { DashboardSupplier } from './components/DashboardSupplier';
import { DashboardExpert } from './components/DashboardExpert';
import { DashboardRestOfRoles } from './components/DashboardRestOfRoles';
import { LoginScreen } from './components/LoginScreen';
import { HeritageMuseum } from './components/HeritageMuseum';
import { ThreeDCard } from './components/ThreeDCard';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Award, Sparkles, AlertCircle, ShoppingCart, UserCheck, ShieldAlert, CheckCircle2, X } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

const StatCounter: React.FC<{ value: number; suffix: string; label: string; duration?: number }> = ({ value, suffix, label, duration = 1500 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = Math.floor(value);
    if (end === 0) {
      setCount(value);
      return;
    }
    const stepTime = Math.max(Math.floor(duration / end), 12);
    const stepVal = Math.ceil(end / (duration / stepTime));

    const timer = setInterval(() => {
      start += stepVal;
      if (start >= end) {
        clearInterval(timer);
        setCount(value); // assure final exact float or integer
      } else {
        setCount(start);
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [value, duration]);

  return (
    <div className="bg-[#110D2C]/65 border border-purple-500/10 hover:border-purple-500/30 rounded-2xl p-4 text-center hover:scale-[1.02] transition-all shadow-lg backdrop-blur-xl relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent"></div>
      <div className="text-xl sm:text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 flex items-center justify-center gap-0.5">
        <span>{count % 1 === 0 ? count.toLocaleString() : count.toFixed(1)}</span>
        <span>{suffix}</span>
      </div>
      <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1.5 group-hover:text-purple-300 transition-colors">{label}</p>
    </div>
  );
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Seed databases on load
  useEffect(() => {
    if (!localStorage.getItem('allUsers')) {
      localStorage.setItem('allUsers', JSON.stringify(INITIAL_USERS));
    }
    if (!localStorage.getItem('allProducts')) {
      localStorage.setItem('allProducts', JSON.stringify(INITIAL_PRODUCTS));
    }
    if (!localStorage.getItem('allCourses')) {
      localStorage.setItem('allCourses', JSON.stringify([]));
    }
    if (!localStorage.getItem('allComplaints')) {
      localStorage.setItem('allComplaints', JSON.stringify([
        {
          id: 'DISP-101',
          title: 'Damaged Weaving Yarn Received',
          description: 'The organic Indigo dye lot has excessive moisture causing yarn clotting behavior.',
          complainantId: 'ART-001',
          complainantName: 'Rameez Khan',
          complainantRole: UserRole.ARTISAN,
          respondentId: 'SUP-001',
          respondentName: 'Babu Lal Materials',
          respondentRole: UserRole.SUPPLIER,
          status: 'Pending',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]));
    }
    if (!localStorage.getItem('allCertifications')) {
      localStorage.setItem('allCertifications', JSON.stringify([]));
    }
    if (!localStorage.getItem('allOrders')) {
      localStorage.setItem('allOrders', JSON.stringify([]));
    }
  }, []);

  // Sync isolated role-based notifications
  useEffect(() => {
    if (activeUser) {
      const storageKey = `notifications_${activeUser.userId}`;
      let loaded = localStorage.getItem(storageKey);
      if (!loaded) {
        // Pre-populate with demo notification list matching role
        const demoList = ROLE_DEMO_NOTIFICATIONS[`${activeUser.role}_demo`] || [];
        localStorage.setItem(storageKey, JSON.stringify(demoList));
        setNotifications(demoList);
      } else {
        setNotifications(JSON.parse(loaded));
      }
    } else {
      setNotifications([]);
    }
  }, [activeUser]);

  const handleRefreshNotifications = () => {
    if (activeUser) {
      const storageKey = `notifications_${activeUser.userId}`;
      const loaded = localStorage.getItem(storageKey);
      if (loaded) {
        setNotifications(JSON.parse(loaded));
      }
    }
  };

  const pushNotification = (targetId: string, alertObj: any) => {
    const storageKey = `notifications_${targetId}`;
    const original = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const newAlert = {
      id: 'NOTIF-' + Date.now() + '-' + Math.floor(Math.random() * 100),
      read: false,
      timestamp: new Date().toISOString(),
      ...alertObj
    };
    original.unshift(newAlert);
    localStorage.setItem(storageKey, JSON.stringify(original));
    if (activeUser && activeUser.userId === targetId) {
      setNotifications(original);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Switch workspace reset states
  const handleSelectRolePreset = (userObj: User) => {
    setActiveUser(userObj);
    showToast(`🔑 Workspace unlocked: ${userObj.name} (${userObj.role})`, 'success');
  };

  const handleMarkNotificationsRead = () => {
    if (!activeUser) return;
    const storageKey = `notifications_${activeUser.userId}`;
    const cleared = notifications.map((n) => ({ ...n, read: true }));
    localStorage.setItem(storageKey, JSON.stringify(cleared));
    setNotifications(cleared);
    showToast('✉️ Notifications marked as read.', 'info');
  };

  // Internationalized texts proxy
  const t = (key: string) => {
    if (key === 'get_started') return "Get Started";
    if (key === 'app_title') return "KalaSetu";
    if (key === 'tagline') return "India's First AI-Powered Heritage Craft Marketplace";
    if (key === 'explore_museum') return "Explore Museum";
    return key;
  };

  return (
    <div className="relative min-h-screen bg-[#070514] text-[#F8F8FF] font-sans overflow-x-hidden selection:bg-purple-600 selection:text-white">
      {/* Background Interactive Canvas Particle Graph */}
      <HeroCanvas />

      {/* Splash Welcome Experience screen with elegant entry bounds */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-[#070514] z-[9999] flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="max-w-2xl space-y-6">
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center shadow-2xl shadow-purple-500/10"
              >
                <Sparkles className="w-10 h-10 text-white animate-pulse" />
              </motion.div>

              <div className="space-y-2">
                <motion.h1
                  initial={{ tracking: '-0.05em', opacity: 0 }}
                  animate={{ tracking: '0', opacity: 1 }}
                  transition={{ duration: 1 }}
                  className="text-4xl sm:text-6xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F8F8FF] via-purple-300 to-amber-300"
                >
                  KalaSetu AI
                </motion.h1>
                <p className="text-amber-400 font-sub font-bold text-xs uppercase tracking-[0.25em]"> कलासेतु </p>
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-gray-400 text-xs sm:text-sm font-sub max-w-lg mx-auto leading-relaxed"
              >
                India's First AI-Powered Heritage Craft Marketplace. Connecting 7 Crore traditional craftsmen with digital catalogs and authentic GI-certified proof pipelines.
              </motion.p>

              <motion.button
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                onClick={() => {
                  setShowSplash(false);
                  showToast('Welcome to KalaSetu Portal!', 'success');
                }}
                className="px-8 py-3 bg-[#F8F8FF] hover:bg-neutral-200 text-[#070514] font-sub font-black text-xs uppercase rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all outline-none"
              >
                🔐 {t('get_started')}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Application Container */}
      {!showSplash && (
        <div className="min-h-screen flex flex-col justify-between">
          {/* Header Bar */}
          <header className="border-b border-purple-500/10 bg-[#0A081C]/75 backdrop-blur-2xl py-3 px-6 sticky top-0 z-[1200] flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center font-display text-white font-extrabold text-sm shadow-md">
                K
              </div>
              <div>
                <h1 className="text-sm font-display font-black tracking-tight text-white flex items-center gap-1.5 uppercase">
                  {t('app_title')}
                </h1>
                <p className="text-[9px] text-gray-400 hidden sm:block tracking-wider">HERITAGE VERIFICATION SYSTEM</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Notification Drawer Launcher */}
              {activeUser && (
                <div className="relative">
                  <button
                    onClick={() => setShowNotificationsMenu(!showNotificationsMenu)}
                    className="p-2 rounded-xl bg-purple-950/20 hover:bg-purple-950/40 border border-purple-500/10 text-gray-300 hover:text-white transition-all relative"
                  >
                    🔔
                    {notifications.some((n) => !n.read) && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                    )}
                  </button>

                  <AnimatePresence>
                    {showNotificationsMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2.5 w-80 rounded-2xl border border-purple-500/15 bg-[#141226] p-4 shadow-2xl z-[1500] space-y-3"
                      >
                        <div className="flex justify-between items-center border-b border-purple-500/10 pb-2">
                          <span className="text-xs font-semibold text-white">Isolated Inbox ({notifications.length})</span>
                          <button
                            onClick={handleMarkNotificationsRead}
                            className="text-[10px] text-amber-400 font-bold hover:underline"
                          >
                            Mark Read
                          </button>
                        </div>

                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {notifications.length === 0 ? (
                            <p className="text-center text-[11px] text-gray-500 py-4">No notifications on this role line.</p>
                          ) : (
                            notifications.map((notif) => (
                              <div
                                key={notif.id}
                                className={`p-2.5 rounded-lg border text-xs space-y-0.5 ${
                                  notif.read ? 'bg-purple-950/10 border-transparent text-gray-400' : 'bg-purple-700/10 border-purple-500/20 text-white'
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <strong className="text-[11px] font-sub font-semibold">{notif.title}</strong>
                                  <span className="text-[9px] text-gray-500">
                                    {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <p className="text-[10.5px] leading-relaxed font-sans">{notif.message}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Reset to Landing Preset loader */}
              {activeUser && (
                <button
                  onClick={() => {
                    setActiveUser(null);
                    showToast('Returned to Central Security Hub', 'info');
                  }}
                  className="px-3 py-1.5 text-xs bg-purple-950 hover:bg-purple-900 border border-purple-500/15 rounded-xl text-gray-300 transition-all font-sub font-medium"
                >
                  🚪 Exit Sandbox
                </button>
              )}
            </div>
          </header>

          {/* Main Space */}
          <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 flex-1 flex flex-col justify-center">
            {/* Landing UI: Role Selection Grid */}
            {!activeUser ? (
              <div className="space-y-12 py-6 max-w-7xl mx-auto w-full">
                {/* Hero Headline and Tagline */}
                <div className="text-center space-y-4 max-w-4xl mx-auto">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10.5px] font-sub font-black text-amber-400 uppercase tracking-widest"
                  >
                    <Award className="w-3.5 h-3.5 animate-pulse text-amber-400" /> Decentralized Sovereign Craft Trust Protocol
                  </motion.div>
                  <h2 className="text-4xl sm:text-[3.2rem] font-display font-black tracking-tight text-white leading-[1.08] uppercase">
                    {t('tagline')}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto leading-relaxed">
                    India's first decentralized workspace guaranteeing absolute Geographical Indication (GI) tag certification, raw material pricing safeguards, and direct micro-banking rewards for artisans.
                  </p>
                </div>

                {/* Animated Statistics counters */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
                  <StatCounter value={7215} suffix="+" label="GI-Certified Artisans" />
                  <StatCounter value={440} suffix="+" label="Protected Crafts" />
                  <StatCounter value={98.4} suffix="%" label="Dispute Vetting Rate" />
                  <StatCounter value={1.2} suffix="M+" label="Monthly Weave Trades" />
                </div>

                {/* Split Login Panel & Quick Sandbox Selectors */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative">
                  
                  {/* Left: Quick Access & Informative Branding Card */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="glass-card-dark rounded-3xl border border-purple-500/15 bg-[#0E0B25]/80 backdrop-blur-2xl p-6 shadow-2xl relative overflow-hidden space-y-5">
                      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/5 rounded-full blur-3xl -z-10" />
                      
                      {/* Floating Craft Artifacts / rotating pottery / animated weaving patterns section */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-purple-500/10 pb-4 gap-3">
                        <div>
                          <span className="text-[9px] text-amber-500 font-bold uppercase tracking-[0.2em] font-sub">Unified Guild Sandboxes</span>
                          <h3 className="text-lg font-display font-black text-white uppercase tracking-tight">Active Guild Presets</h3>
                          <p className="text-[10.5px] text-gray-400">Select any role below to pre-populate custom database states.</p>
                        </div>
                        
                        {/* Interactive floating craft icons panel */}
                        <div className="flex items-center gap-2 bg-[#1A163B]/60 px-3 py-1.5 rounded-full border border-purple-500/20 shadow-inner">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                          <span className="text-[9.5px] font-mono text-gray-300 font-bold uppercase tracking-wider">GI-Verified Nodes</span>
                        </div>
                      </div>

                      {/* Floating Craft Models decorative visual row */}
                      <div className="grid grid-cols-3 gap-3 bg-[#09071A]/50 p-3 rounded-2xl border border-purple-500/5">
                        <div className="bg-purple-950/20 border border-purple-500/10 p-2.5 rounded-xl text-center space-y-1.5 animate-float relative overflow-hidden group">
                          <span className="text-2xl block transform group-hover:rotate-12 transition-transform duration-300">🏺</span>
                          <h5 className="text-[9px] font-bold text-white uppercase tracking-wider">Blue Pottery</h5>
                          <p className="text-[8px] text-gray-500 font-mono">Jaipur, RJ</p>
                          <div className="absolute top-1 right-1 w-1 h-1 rounded-full bg-amber-400 animate-pulse" />
                        </div>
                        
                        <div className="bg-purple-950/20 border border-purple-500/10 p-2.5 rounded-xl text-center space-y-1.5 animate-float-slow relative overflow-hidden group">
                          <span className="text-2xl block transform group-hover:scale-110 transition-transform duration-300">🧵</span>
                          <h5 className="text-[9px] font-bold text-white uppercase tracking-wider">Banarasi Weave</h5>
                          <p className="text-[8px] text-gray-500 font-mono">Varanasi, UP</p>
                          <div className="absolute top-1 right-1 w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                        </div>
                        
                        <div className="bg-purple-950/20 border border-purple-500/10 p-2.5 rounded-xl text-center space-y-1.5 animate-float-reverse relative overflow-hidden group">
                          <span className="text-2xl block transform group-hover:rotate-[-12deg] transition-transform duration-300">🖌️</span>
                          <h5 className="text-[9px] font-bold text-white uppercase tracking-wider">Kalamkari Art</h5>
                          <p className="text-[8px] text-gray-500 font-mono">Srikalahasti, AP</p>
                          <div className="absolute top-1 right-1 w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Preset 1: Artisan */}
                        <ThreeDCard
                          onClick={() => handleSelectRolePreset({ userId: 'ART-001', name: 'Rameez Khan', email: 'rameez@kalasetu.in', role: UserRole.ARTISAN, state: 'Uttar Pradesh', district: 'Varanasi', languagePreference: 'hi' })}
                          className="bg-purple-950/30 border border-purple-500/10 hover:border-purple-400/30 group flex items-start"
                        >
                          <div className="p-4 space-y-2 w-full h-full flex flex-col justify-between">
                            <div className="flex items-start gap-3">
                              <span className="text-lg p-2 bg-gradient-to-tr from-purple-500/20 to-purple-800/20 rounded-xl group-hover:scale-105 transition-transform flex items-center justify-center">🧵</span>
                              <div>
                                <h4 className="text-xs font-bold text-white font-sub">Traditional Silk Artisan</h4>
                                <p className="text-[10px] text-gray-400 mt-0.5">Rameez — Varanasi, UP</p>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-[9px] border-t border-purple-500/5 pt-2">
                              <span className="text-amber-400 font-bold">12 Active Products</span>
                              <span className="text-purple-300">&rarr;</span>
                            </div>
                          </div>
                        </ThreeDCard>

                        {/* Preset 2: Buyer */}
                        <ThreeDCard
                          onClick={() => handleSelectRolePreset({ userId: 'BUY-001', name: 'Anjali Sharma', email: 'anjali@gmail.com', role: UserRole.BUYER, state: 'Delhi (NCT)', district: 'New Delhi', languagePreference: 'en' })}
                          className="bg-purple-950/30 border border-purple-500/10 hover:border-purple-400/30 group flex items-start"
                        >
                          <div className="p-4 space-y-2 w-full h-full flex flex-col justify-between">
                            <div className="flex items-start gap-3">
                              <span className="text-lg p-2 bg-gradient-to-tr from-amber-500/20 to-yellow-500/20 rounded-xl group-hover:scale-105 transition-transform flex items-center justify-center">🛍️</span>
                              <div>
                                <h4 className="text-xs font-bold text-white font-sub">Heritage Craft Buyer</h4>
                                <p className="text-[10px] text-gray-400 mt-0.5">Anjali — New Delhi</p>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-[9px] border-t border-purple-500/5 pt-2">
                              <span className="text-teal-400 font-bold">Secure Escrow Accounts</span>
                              <span className="text-purple-300">&rarr;</span>
                            </div>
                          </div>
                        </ThreeDCard>

                        {/* Preset 3: Supplier */}
                        <ThreeDCard
                          onClick={() => handleSelectRolePreset({ userId: 'SUP-001', name: 'Babu Lal Materials', email: 'babulal@supplier.com', role: UserRole.SUPPLIER, state: 'Gujarat', district: 'Surat', languagePreference: 'gu' })}
                          className="bg-purple-950/30 border border-purple-500/10 hover:border-purple-400/30 group flex items-start"
                        >
                          <div className="p-4 space-y-2 w-full h-full flex flex-col justify-between">
                            <div className="flex items-start gap-3">
                              <span className="text-lg p-2 bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 rounded-xl group-hover:scale-105 transition-transform flex items-center justify-center">📦</span>
                              <div>
                                <h4 className="text-xs font-bold text-white font-sub">Raw Materials Supplier</h4>
                                <p className="text-[10px] text-gray-400 mt-0.5">Babu Lal — Surat, GJ</p>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-[9px] border-t border-purple-500/5 pt-2">
                              <span className="text-purple-300 font-bold">Direct Yarn Pool</span>
                              <span className="text-purple-300">&rarr;</span>
                            </div>
                          </div>
                        </ThreeDCard>

                        {/* Preset 4: Expert */}
                        <ThreeDCard
                          onClick={() => handleSelectRolePreset({ userId: 'EXP-001', name: 'Dr. Madhavan Pillai', email: 'madhavan@expert.org', role: UserRole.EXPERT, state: 'Kerala', district: 'Thiruvananthapuram', languagePreference: 'ml' })}
                          className="bg-purple-950/30 border border-purple-500/10 hover:border-purple-400/30 group flex items-start"
                        >
                          <div className="p-4 space-y-2 w-full h-full flex flex-col justify-between">
                            <div className="flex items-start gap-3">
                              <span className="text-lg p-2 bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 rounded-xl group-hover:scale-105 transition-transform flex items-center justify-center">🎓</span>
                              <div>
                                <h4 className="text-xs font-bold text-white font-sub">Weaver Master Trainer</h4>
                                <p className="text-[10px] text-gray-400 mt-0.5">Madhavan — Trivandrum, KL</p>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-[9px] border-t border-purple-500/5 pt-2">
                              <span className="text-amber-400 font-bold">GI Vetting Lectures</span>
                              <span className="text-purple-300">&rarr;</span>
                            </div>
                          </div>
                        </ThreeDCard>

                        {/* Preset 5: Verifier */}
                        <ThreeDCard
                          onClick={() => handleSelectRolePreset({ userId: 'VER-001', name: 'Ranganathan Raju', email: 'raju@verifier.gov.in', role: UserRole.VERIFIER, state: 'Tamil Nadu', district: 'Chennai', languagePreference: 'ta' })}
                          className="bg-purple-950/30 border border-purple-500/10 hover:border-purple-400/30 group flex items-start"
                        >
                          <div className="p-4 space-y-2 w-full h-full flex flex-col justify-between">
                            <div className="flex items-start gap-3">
                              <span className="text-lg p-2 bg-gradient-to-tr from-rose-500/20 to-pink-500/20 rounded-xl group-hover:scale-105 transition-transform flex items-center justify-center">🛡️</span>
                              <div>
                                <h4 className="text-xs font-bold text-white font-sub">Govt GI Tag Verifier</h4>
                                <p className="text-[10px] text-gray-400 mt-0.5">Ranganathan — Chennai, TN</p>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-[9px] border-t border-purple-500/5 pt-2">
                              <span className="text-emerald-400 font-bold">100% Certificate Audit</span>
                              <span className="text-purple-300">&rarr;</span>
                            </div>
                          </div>
                        </ThreeDCard>

                        {/* Preset 6: Resolver */}
                        <ThreeDCard
                          onClick={() => handleSelectRolePreset({ userId: 'RES-001', name: 'Justice S. K. Roy', email: 'roy@grievance.gov.in', role: UserRole.RESOLVER, state: 'West Bengal', district: 'Kolkata', languagePreference: 'bn' })}
                          className="bg-purple-950/30 border border-purple-500/10 hover:border-purple-400/30 group flex items-start"
                        >
                          <div className="p-4 space-y-2 w-full h-full flex flex-col justify-between">
                            <div className="flex items-start gap-3">
                              <span className="text-lg p-2 bg-gradient-to-tr from-indigo-500/20 to-blue-500/20 rounded-xl group-hover:scale-105 transition-transform flex items-center justify-center">⚖️</span>
                              <div>
                                <h4 className="text-xs font-bold text-white font-sub">Ombudsman Resolver</h4>
                                <p className="text-[10px] text-gray-400 mt-0.5">Justice Roy — Kolkata, WB</p>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-[9px] border-t border-purple-500/5 pt-2">
                              <span className="text-teal-400 font-bold">Smart Dispute Ombudsman</span>
                              <span className="text-purple-300">&rarr;</span>
                            </div>
                          </div>
                        </ThreeDCard>

                        {/* Preset 7: Admin */}
                        <ThreeDCard
                          onClick={() => handleSelectRolePreset({ userId: 'ADM-001', name: 'KalaSetu Admin Portal', email: 'admin@kalasetu.ai', role: UserRole.ADMIN, state: 'Telangana', district: 'Hyderabad', languagePreference: 'en' })}
                          className="bg-purple-950/30 border border-purple-500/10 hover:border-purple-400/30 group flex items-start sm:col-span-2"
                        >
                          <div className="p-4 space-y-3 w-full h-full flex flex-col justify-between">
                            <div className="flex items-start gap-3">
                              <span className="text-lg p-2 bg-gradient-to-tr from-amber-500/20 to-red-500/20 rounded-xl group-hover:scale-105 transition-transform flex items-center justify-center">⚙️</span>
                              <div>
                                <h4 className="text-xs font-black text-white font-sub">Platform Super Operator (Admin Workspace)</h4>
                                <p className="text-[10px] text-gray-400 mt-0.5">Dispatch notifications, audit global trading velocity coordinates, resolve deadlocks</p>
                              </div>
                            </div>
                          </div>
                        </ThreeDCard>
                      </div>
                    </div>
                  </div>

                  {/* Right: The Premium Login / Registration modern UI Component */}
                  <div className="lg:col-span-5">
                    <LoginScreen onLoginSuccess={setActiveUser} onShowToast={showToast} />
                  </div>
                </div>

                {/* Explore India's Living Heritage (No Login Required) Section */}
                <div className="pt-8 border-t border-purple-500/10">
                  <HeritageMuseum />
                </div>
              </div>
            ) : (
              /* Encompass Workspace Route */
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                {/* Active Workspace Label Dashboard Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#0C0A1E]/70 p-4 border border-purple-500/10 rounded-3xl gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-amber-500 font-bold uppercase tracking-[0.2em] font-sub">ACTIVE INTERACTIVE SANDBOX</span>
                    <h2 className="text-base font-display font-semibold text-white">{activeUser.name}'s {activeUser.role} Portal Workspace</h2>
                    <p className="text-xs text-gray-400">Depot/Vetting Town: <strong>{activeUser.district}, {activeUser.state}</strong></p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveUser(null);
                      showToast('Returned to Central Security Hub', 'info');
                    }}
                    className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-purple-600/30 to-purple-800/30 hover:from-purple-600/50 hover:to-purple-800/50 border border-purple-400/20 text-xs px-4 py-2 rounded-xl text-white font-semibold transition-all shadow-md focus:outline-none"
                  >
                    ← Switch Role Workspace
                  </button>
                </div>

                {/* Role Specific Workspace Switchboard */}
                {activeUser.role === UserRole.ARTISAN && (
                  <DashboardArtisan
                    user={activeUser}
                    onShowToast={showToast}
                    onPushNotification={pushNotification}
                    onRefreshNotifications={handleRefreshNotifications}
                  />
                )}

                {activeUser.role === UserRole.BUYER && (
                  <DashboardBuyer
                    user={activeUser}
                    onShowToast={showToast}
                    onPushNotification={pushNotification}
                    onRefreshNotifications={handleRefreshNotifications}
                  />
                )}

                {activeUser.role === UserRole.SUPPLIER && (
                  <DashboardSupplier
                    user={activeUser}
                    onShowToast={showToast}
                    onPushNotification={pushNotification}
                    onRefreshNotifications={handleRefreshNotifications}
                  />
                )}

                {activeUser.role === UserRole.EXPERT && (
                  <DashboardExpert
                    user={activeUser}
                    onShowToast={showToast}
                    onPushNotification={pushNotification}
                    onRefreshNotifications={handleRefreshNotifications}
                  />
                )}

                {(activeUser.role === UserRole.VERIFIER || activeUser.role === UserRole.RESOLVER || activeUser.role === UserRole.ADMIN) && (
                  <DashboardRestOfRoles
                    user={activeUser}
                    onShowToast={showToast}
                    onPushNotification={pushNotification}
                    onRefreshNotifications={handleRefreshNotifications}
                  />
                )}
              </div>
            )}
          </main>

          {/* Footer Section */}
          <footer className="mt-12 border-t border-purple-500/10 py-5 text-center text-xs text-gray-600 font-sans tracking-wide">
            <p>© 2026 KalaSetu AI Workspace. Government of India Certified Geographical Indication Vetting Registry.</p>
          </footer>
        </div>
      )}

      {/* Real-time Toast Notifications stack */}
      <div className="fixed bottom-6 left-6 z-[9999] space-y-2.5 max-w-sm w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => removeToast(t.id)}
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#141226]/95 border border-purple-500/25 shadow-2xl text-xs text-gray-200 cursor-pointer hover:-translate-y-0.5 transition-transform animate-in slide-in-from-left duration-250"
          >
            <span className="text-lg">
              {t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : t.type === 'warning' ? '⚠️' : 'ℹ️'}
            </span>
            <p className="flex-1 font-sub leading-snug">{t.message}</p>
            <button className="text-gray-500 hover:text-white" onClick={(e) => { e.stopPropagation(); removeToast(t.id); }}>✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}
