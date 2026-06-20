import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { STATE_DISTRICTS, INITIAL_USERS } from '../data';
import { StatesDropdown } from './StatesDropdown';
import { motion, AnimatePresence } from 'motion/react';
import { KeyRound, Mail, UserPlus, LogIn, CheckSquare, Square, Building2, UserCheck, Eye, EyeOff, ShieldAlert } from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  onShowToast: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, onShowToast }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.BUYER);

  // Registration Form States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>(UserRole.ARTISAN);
  const [regState, setRegState] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regArtisanType, setRegArtisanType] = useState('Silk Weaving');

  // Forgot Password modal
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  // Auto-fill test emails when a role is selected (makes sandbox testing extremely smooth!)
  const getDemoEmailForRole = (role: UserRole) => {
    switch (role) {
      case UserRole.ARTISAN: return 'rameez@kalasetu.in';
      case UserRole.BUYER: return 'anjali@gmail.com';
      case UserRole.SUPPLIER: return 'babulal@supplier.com';
      case UserRole.EXPERT: return 'madhavan@expert.org';
      case UserRole.VERIFIER: return 'raju@verifier.gov.in';
      case UserRole.RESOLVER: return 'roy@grievance.gov.in';
      case UserRole.ADMIN: return 'admin@kalasetu.ai';
      default: return '';
    }
  };

  useEffect(() => {
    const demoEmail = getDemoEmailForRole(selectedRole);
    if (demoEmail) {
      setEmail(demoEmail);
      setPassword('password123'); // seed password
    }
  }, [selectedRole]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      onShowToast('Please fill out all credentials.', 'error');
      return;
    }

    // Retrieve users from local storage
    const allUsers = JSON.parse(localStorage.getItem('allUsers') || JSON.stringify(INITIAL_USERS));
    
    // Find matched user
    const matched = allUsers.find(
      (u: User) => u.email.toLowerCase().trim() === email.toLowerCase().trim() && u.role === selectedRole
    );

    if (matched) {
      onLoginSuccess(matched);
      onShowToast(`🔑 Welcome back, ${matched.name}! Dynamic sandbox unlocked for ${matched.role}.`, 'success');
    } else {
      // Fallback: If no exact user exists, check if email exists in any role, or create a mock session to prevent deadlocks
      const generalMatched = allUsers.find((u: User) => u.email.toLowerCase().trim() === email.toLowerCase().trim());
      if (generalMatched) {
        onLoginSuccess(generalMatched);
        onShowToast(`🔑 Welcome, ${generalMatched.name}! Redirected to ${generalMatched.role} space.`, 'success');
      } else {
        // Authenticate any input under standard testing fallback
        const mockUser: User = {
          userId: 'USR-' + Math.floor(Math.random() * 9000),
          name: email.split('@')[0],
          email: email,
          role: selectedRole,
          state: 'Rajasthan',
          district: 'Jaipur',
          languagePreference: 'en'
        };
        // Save to dynamic list
        const updatedList = [...allUsers, mockUser];
        localStorage.setItem('allUsers', JSON.stringify(updatedList));
        
        onLoginSuccess(mockUser);
        onShowToast(`🆕 New sandbox profile initialized for ${selectedRole}. Welcome!`, 'success');
      }
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regState || !regDistrict) {
      onShowToast('Please complete all registration fields.', 'error');
      return;
    }

    const newUser: User = {
      userId: regRole === UserRole.ARTISAN ? 'ART-' + Math.floor(Math.random()*9000) : 'USR-' + Math.floor(Math.random()*9000),
      name: regName,
      email: regEmail,
      role: regRole,
      state: regState,
      district: regDistrict,
      artisanType: regRole === UserRole.ARTISAN ? regArtisanType : undefined,
      languagePreference: 'en'
    };

    const allUsers = JSON.parse(localStorage.getItem('allUsers') || JSON.stringify(INITIAL_USERS));
    const exist = allUsers.some((u: User) => u.email.toLowerCase() === regEmail.toLowerCase());
    
    if (exist) {
      onShowToast('This email is already registered on KalaSetu.', 'error');
      return;
    }

    const updated = [...allUsers, newUser];
    localStorage.setItem('allUsers', JSON.stringify(updated));

    onShowToast(`🎉 Account registered successfully as ${regRole}! Try logging in.`, 'success');
    
    // Auto fill login fields
    setEmail(regEmail);
    setPassword(regPassword);
    setSelectedRole(regRole);
    setActiveTab('login');
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      onShowToast('Please enter your email to proceed.', 'error');
      return;
    }
    onShowToast(`✉️ A secure verification link has been dispatched to ${forgotEmail}`, 'info');
    setShowForgotModal(false);
    setForgotEmail('');
  };

  const districts = STATE_DISTRICTS[regState] || [];

  return (
    <div className="w-full max-w-md mx-auto relative z-10">
      {/* Premium Glassmorphic container card */}
      <div className="glass-card-dark rounded-3xl border border-purple-500/20 bg-[#0F0D24]/85 backdrop-blur-2xl p-6 shadow-2xl shadow-purple-950/20 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center font-display text-white text-lg font-black mx-auto shadow-md">
            🔐
          </div>
          <h2 className="text-lg font-display font-black text-white uppercase tracking-tight">KalaSetu Gatekeeper</h2>
          <p className="text-[10.5px] text-gray-400">Secure decentralized authentication portal for all 7 guild roles.</p>
        </div>

        {/* Custom Tab Selector */}
        <div className="grid grid-cols-2 bg-[#1A163B]/60 p-1 rounded-xl border border-purple-500/10">
          <button
            onClick={() => setActiveTab('login')}
            className={`py-2 text-xs font-semibold rounded-lg font-sub uppercase tracking-wider transition-all ${
              activeTab === 'login' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`py-2 text-xs font-semibold rounded-lg font-sub uppercase tracking-wider transition-all ${
              activeTab === 'register' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {activeTab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Role selection dropdown */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-sub font-bold text-purple-300 uppercase tracking-widest block">Select Your Active Guild Role</label>
              <div className="relative">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                  className="w-full px-4 py-2.5 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-gray-200 outline-none focus:border-amber-400 transition-all select-none cursor-pointer"
                >
                  <option className="bg-[#141226]" value={UserRole.ARTISAN}>🧵 1. Traditional Craft Artisan</option>
                  <option className="bg-[#141226]" value={UserRole.BUYER}>🛍️ 2. Heritage Craft Buyer</option>
                  <option className="bg-[#141226]" value={UserRole.SUPPLIER}>📦 3. Raw Material Supplier</option>
                  <option className="bg-[#141226]" value={UserRole.EXPERT}>🎓 4. Expert / Trainer</option>
                  <option className="bg-[#141226]" value={UserRole.RESOLVER}>⚖️ 5. Complaint Resolver</option>
                  <option className="bg-[#141226]" value={UserRole.VERIFIER}>🛡️ 6. Industry Verifier</option>
                  <option className="bg-[#141226]" value={UserRole.ADMIN}>⚙️ 7. Platform Super Admin</option>
                </select>
              </div>
            </div>

            {/* Email login */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                <input
                  type="email"
                  placeholder="Enter email e.g. rameez@kalasetu.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-purple-950/25 border border-purple-500/25 rounded-xl text-white outline-none focus:border-purple-400"
                  required
                />
              </div>
            </div>

            {/* Password Login */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Security Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-[10px] text-amber-400 font-bold hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter security password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 text-xs bg-purple-950/25 border border-purple-500/25 rounded-xl text-white outline-none focus:border-purple-400"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember me & submit */}
            <div className="flex items-center justify-between pt-1">
              <label
                onClick={() => setRememberMe(!rememberMe)}
                className="flex items-center gap-2 text-[11px] text-gray-400 cursor-pointer select-none"
              >
                {rememberMe ? <CheckSquare className="w-4 h-4 text-amber-400" /> : <Square className="w-4 h-4 text-purple-500" />}
                Keep me authenticated
              </label>
              <div className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded">
                Demo Auth Mode
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#F8F8FF] hover:bg-neutral-200 text-[#070514] font-sub font-black text-xs uppercase tracking-widest rounded-xl transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 mt-2"
            >
              <LogIn className="w-4 h-4" /> Unlock Workspace Dashboard
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {/* Register Account */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 uppercase font-semibold">Full Name</label>
              <input
                type="text"
                placeholder="Rameez Khan"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-purple-400"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 uppercase font-semibold">Email Address</label>
              <input
                type="email"
                placeholder="rameez@kalasetu.in"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-purple-400"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 uppercase font-semibold">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-purple-400"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-purple-300 uppercase font-semibold">Guild Role</label>
              <select
                value={regRole}
                onChange={(e) => setRegRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-purple-400"
              >
                <option className="bg-[#141226]" value={UserRole.ARTISAN}>Traditional Craft Artisan</option>
                <option className="bg-[#141226]" value={UserRole.BUYER}>Heritage Craft Buyer</option>
                <option className="bg-[#141226]" value={UserRole.SUPPLIER}>Raw Material Supplier</option>
                <option className="bg-[#141226]" value={UserRole.EXPERT}>Expert / Trainer</option>
                <option className="bg-[#141226]" value={UserRole.RESOLVER}>Complaint Resolver</option>
                <option className="bg-[#141226]" value={UserRole.VERIFIER}>Industry Verifier</option>
              </select>
            </div>

            {regRole === UserRole.ARTISAN && (
              <div className="space-y-1">
                <label className="text-[10px] text-amber-400 uppercase font-semibold">Artisan Craft Specialization</label>
                <select
                  value={regArtisanType}
                  onChange={(e) => setRegArtisanType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-purple-400"
                >
                  <option className="bg-[#141226]" value="Silk Weaving">Pure Silk Weaving</option>
                  <option className="bg-[#141226]" value="Traditional Folk Painting">Folk Painting (Madhubani/Kalamkari)</option>
                  <option className="bg-[#141226]" value="Blue Pottery / Terracotta Ceramics">Blue Pottery & Ceramics</option>
                  <option className="bg-[#141226]" value="Woodcraft & Toy Lathe">Woodwork & Channapatna Toys</option>
                  <option className="bg-[#141226]" value="Fine Jewelry Filigree">Silver Filigree & Metalwork</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-semibold">State of Depot</label>
                <StatesDropdown
                  selectedState={regState}
                  onStateChange={(v) => {
                    setRegState(v);
                    setRegDistrict(''); // reset district
                  }}
                  className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-purple-400"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-semibold">District Hub</label>
                <select
                  value={regDistrict}
                  onChange={(e) => setRegDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-purple-400"
                  required
                  disabled={!regState}
                >
                  <option value="">Select Hub</option>
                  {districts.map((d) => (
                    <option key={d} className="bg-[#141226]" value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-[#141226] font-sub font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 mt-4"
            >
              <UserPlus className="w-4 h-4" /> Securely Register & Proceed
            </button>
          </form>
        )}
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-[#070514]/90 flex items-center justify-center p-4 z-[99999] animate-in fade-in duration-200">
          <div className="bg-[#121028] border border-purple-500/25 rounded-3xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-sm font-sub font-semibold text-white flex items-center gap-2">
              <ShieldAlert className="text-amber-400 w-5 h-5" /> Forgot Credentials Support
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Ensure you provide your registered email below. We will dispatch a dynamic sandbox override and reset token.
            </p>
            <form onSubmit={handleForgotPassword} className="space-y-3">
              <input
                type="email"
                placeholder="Enter email e.g. rameez@kalasetu.in"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-purple-950/45 border border-purple-500/20 rounded-xl text-white outline-none focus:border-amber-400"
                required
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-3 py-1.5 text-xs bg-purple-950 hover:bg-purple-900 rounded-xl text-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-amber-500 hover:bg-amber-600 text-purple-950 font-semibold rounded-xl"
                >
                  Dispatch Token
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
