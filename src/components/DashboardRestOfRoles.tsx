import React, { useState, useEffect } from 'react';
import { User, UserRole, Order, Certification, Complaint } from '../types';
import { ShieldCheck, MessageSquare, Megaphone, Check, X, ShieldAlert, Award, Users } from 'lucide-react';
import { StatesDropdown } from './StatesDropdown';
import { AiAssistant } from './AiAssistant';

interface DashboardRestProps {
  user: User;
  onShowToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  onPushNotification: (targetId: string, alert: any) => void;
  onRefreshNotifications: () => void;
}

export const DashboardRestOfRoles: React.FC<DashboardRestProps> = ({
  user,
  onShowToast,
  onPushNotification,
  onRefreshNotifications
}) => {
  const [activeTab, setActiveTab] = useState('');

  // Verifier States
  const [pendingWeaves, setPendingWeaves] = useState([
    { id: 'CRAFT-101', name: 'Banarasi Gold Brocade Silk Saree', artisan: 'Rameez Khan', state: 'Uttar Pradesh', origin: 'Varanasi', threadCount: '1300 count', fiberPurity: '99.4%' },
    { id: 'CRAFT-102', name: 'Jaipur Cobolt Blue Pottery Vase', artisan: 'Mohan Lal Gehlot', state: 'Rajasthan', origin: 'Jaipur', silicaRatio: '84%', paintTrace: 'Cobalt Blue safe' }
  ]);

  // Resolver States
  const [disputes, setDisputes] = useState<Complaint[]>([]);
  const [activeDispute, setActiveDispute] = useState<Complaint | null>(null);
  const [resolverNotes, setResolverNotes] = useState('');

  // Admin States - Manage Users Filters (CHANGE 9 STATE FIELDS)
  const [allUsersList, setAllUsersList] = useState<User[]>([]);
  const [filterRole, setFilterRole] = useState('');
  const [filterState, setFilterState] = useState('');

  // Broadcasts
  const [broadcastTarget, setBroadcastTarget] = useState('Artisan');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  useEffect(() => {
    // Set default active tab based on role
    if (user.role === UserRole.VERIFIER) setActiveTab('verifications');
    if (user.role === UserRole.RESOLVER) setActiveTab('disputes');
    if (user.role === UserRole.ADMIN) setActiveTab('manage-users');

    // Read full users database for admin
    const storedUsers = JSON.parse(localStorage.getItem('allUsers') || '[]');
    setAllUsersList(storedUsers);

    // Read disputes for resolver
    const allComplaints = JSON.parse(localStorage.getItem('allComplaints') || '[]');
    setDisputes(allComplaints);
  }, [user.role]);

  // Verifier: approve GI certificate
  const handleApproveGiTag = (itemId: string, itemTitle: string, artisanName: string) => {
    setPendingWeaves(prev => prev.filter(item => item.id !== itemId));

    // Notify artisan of verification
    onPushNotification('art-001', {
      type: 'certificate',
      title: '🏆 GI Tag Certificate Approved!',
      message: `Verifier ${user.name} checked samples for "${itemTitle}". Seal is active in your products catalogue!`,
      timestamp: new Date().toISOString(),
      icon: '🏆'
    });

    onRefreshNotifications();
    onShowToast(`🏆 Certificate Approved successfully for ${artisanName}'s craft!`, 'success');
  };

  // Resolver: Settle dispute
  const handleResolveDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDispute || !resolverNotes) {
      onShowToast('Please provide mediation settlement notes.', 'warning');
      return;
    }

    const allComplaints = JSON.parse(localStorage.getItem('allComplaints') || '[]');
    const updated = allComplaints.map((comp: Complaint) => {
      if (comp.id === activeDispute.id) {
        // Notify petitioner and respondent
        onPushNotification(comp.complainantId, {
          type: 'complaint',
          title: '⚖️ Arbitration Decision Delivered',
          message: `Resolver Roy issued final compromise terms for dispute #${comp.id}. Notes: ${resolverNotes}`,
          timestamp: new Date().toISOString(),
          icon: '⚖️'
        });

        onPushNotification(comp.respondentId, {
          type: 'complaint',
          title: '⚖️ Arbitration Decision Delivered',
          message: `Resolver Roy issued final compromise terms for dispute #${comp.id}. Notes: ${resolverNotes}`,
          timestamp: new Date().toISOString(),
          icon: '⚖️'
        });

        return {
          ...comp,
          status: 'Resolved',
          decisionNotes: resolverNotes,
          updatedAt: new Date().toISOString()
        };
      }
      return comp;
    });

    localStorage.setItem('allComplaints', JSON.stringify(updated));
    setDisputes(updated);
    setActiveDispute(null);
    setResolverNotes('');
    onRefreshNotifications();
    onShowToast('⚖️ Mediation statement officially sealed and transmitted!', 'success');
  };

  // Admin Broadcast Alert
  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage) {
      onShowToast('Please type broadcast content.', 'warning');
      return;
    }

    // Push broadcast notifications sequentially to matching role targets in the system
    allUsersList.forEach((usr) => {
      if (usr.role === broadcastTarget || broadcastTarget === 'All') {
        onPushNotification(usr.userId, {
          type: 'system',
          title: '🚨 Platform Admin System Bulletin',
          message: broadcastMessage,
          timestamp: new Date().toISOString(),
          icon: '🚨'
        });
      }
    });

    setBroadcastMessage('');
    onRefreshNotifications();
    onShowToast(`🚨 Broadcast successfully distributed to all ${broadcastTarget} accounts!`, 'success');
  };

  // Filters calculation
  const filteredUsers = allUsersList.filter((usr) => {
    const matchRole = filterRole ? usr.role === filterRole : true;
    const matchState = filterState ? usr.state === filterState : true;
    return matchRole && matchState;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-1 bg-[#1A1730]/10 min-h-[600px] text-[#F8F8FF]">
      {/* Dynamic menu bar depending on active role */}
      <div className="md:col-span-1 rounded-2xl bg-purple-950/25 border border-purple-500/10 p-4 space-y-2">
        <div className="pb-3 border-b border-purple-500/10 mb-4 text-center md:text-left">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center font-display text-white text-lg font-bold mx-auto md:mx-0">
            {user.name.charAt(0)}
          </div>
          <h4 className="font-sub font-semibold mt-2.5 text-white">{user.name}</h4>
          <p className="text-[11px] text-amber-400 font-medium font-sub">🛡️ Platform {user.role} workspace</p>
        </div>

        {/* VERIFIER SUB-MENUS */}
        {user.role === UserRole.VERIFIER && (
          <button
            onClick={() => setActiveTab('verifications')}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium flex items-center gap-2.5 ${activeTab === 'verifications' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-white'}`}
          >
            🛡️ Pending Lab Audits
          </button>
        )}

        {/* RESOLVER SUB-MENUS */}
        {user.role === UserRole.RESOLVER && (
          <button
            onClick={() => setActiveTab('disputes')}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium flex items-center gap-2.5 ${activeTab === 'disputes' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-white'}`}
          >
            ⚖️ Active Disputes Portal
          </button>
        )}

        {/* ADMIN SUB-MENUS */}
        {user.role === UserRole.ADMIN && (
          <>
            <button
              onClick={() => setActiveTab('manage-users')}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium flex items-center gap-2.5 ${activeTab === 'manage-users' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-white'}`}
            >
              👥 Manage User Roles
            </button>
            <button
              onClick={() => setActiveTab('broadcast')}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium flex items-center gap-2.5 ${activeTab === 'broadcast' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-white'}`}
            >
              🚨 Broadcast Bulletins
            </button>
          </>
        )}
      </div>

      {/* Main Panel Content Area */}
      <div className="md:col-span-3 space-y-6">
        {/* VERIFIER SPECIFIC */}
        {activeTab === 'verifications' && (
          <div className="space-y-6">
            {/* Verification Analytics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-2xl">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-sub font-bold block">Total Inspected Hubs</span>
                <h3 className="text-2xl font-black font-mono text-white mt-1">142</h3>
                <span className="text-[9px] text-emerald-400">✓ 98.4% Integrity Index</span>
              </div>
              <div className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-2xl">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-sub font-bold block">Pending Lab Audits</span>
                <h3 className="text-2xl font-black font-mono text-amber-500 mt-1">{pendingWeaves.length}</h3>
                <span className="text-[9px] text-amber-400 animate-pulse">● SLA compliance active</span>
              </div>
              <div className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-2xl">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-sub font-bold block">Heritage Seals Issued</span>
                <h3 className="text-2xl font-black font-mono text-indigo-400 mt-1">98</h3>
                <span className="text-[9px] text-purple-300">Geographical tag verified</span>
              </div>
              <div className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-2xl">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-sub font-bold block">Process Breaches Found</span>
                <h3 className="text-2xl font-black font-mono text-red-500 mt-1">0</h3>
                <span className="text-[9px] text-gray-400">All looms in spec bounds</span>
              </div>
            </div>

            {/* Custom Verifier sub-system layout */}
            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-6 bg-[#0E0B25]/85">
              <div className="flex justify-between items-center border-b border-purple-500/10 pb-4">
                <div>
                  <h2 className="text-[#F8F8FF] text-base font-display font-black uppercase">🛡️ GI Verifications & Authenticity Lab</h2>
                  <p className="text-xs text-gray-400">Approve heritage labels, inspect manufacturing spectrum logs, and review historical documents.</p>
                </div>
                <div className="flex bg-[#0A071A] p-1 rounded-xl border border-purple-500/5 text-[10px] uppercase font-bold text-gray-400">
                  <span className="px-2.5 py-1 bg-amber-500/15 border border-amber-500/20 rounded-lg text-[#FFD700]">Sandbox Console</span>
                </div>
              </div>

              {/* Multiple Sub-sections of Verifier Workspace */}
              <div className="space-y-6">
                
                {/* SUB-SECTION 1: PENDING REVIEWS & EVIDENCE UPLOADS (Verify New Industries) */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    ● Pending Quality Reviews & Lab Audits ({pendingWeaves.length})
                  </h3>
                  
                  {pendingWeaves.length === 0 ? (
                    <div className="text-center py-6 text-xs text-amber-500 bg-amber-500/5 border border-amber-500/10 rounded-xl">
                      🎉 Every active industrial sample has been certified!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {pendingWeaves.map((item) => (
                        <div key={item.id} className="bg-purple-950/20 border border-purple-500/10 p-4 rounded-2xl space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                              <span className="text-[10px] text-amber-400 uppercase font-black tracking-widest">{item.origin}, {item.state}</span>
                              <h4 className="text-white text-xs font-semibold font-sub mt-0.5">{item.name}</h4>
                              <p className="text-[10.5px] text-gray-400">Craftsman: <strong>{item.artisan}</strong> | Queue Ref: <strong className="text-purple-400">{item.id}</strong></p>
                            </div>
                            <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono px-2 py-0.5 rounded uppercase">
                              Status: Pending Audit
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#09071A]/70 p-3 rounded-xl">
                            <div className="space-y-1">
                              <p className="text-[10px] text-purple-400 uppercase font-bold">🧪 Lab Spectrum Analysis Metrics:</p>
                              <div className="text-[11px] text-gray-300 space-y-0.5 font-sans">
                                {item.threadCount && <p>Warp Filament Density: <strong>{item.threadCount}</strong></p>}
                                {item.fiberPurity && <p>Fiber Purity Ratio: <strong className="text-emerald-400">{item.fiberPurity}</strong></p>}
                                {item.silicaRatio && <p>Quartz Frit Ratio: <strong>{item.silicaRatio}</strong></p>}
                                {item.paintTrace && <p>Pigment Signature: <strong className="text-cyan-400">{item.paintTrace}</strong></p>}
                              </div>
                            </div>

                            {/* Simulated Evidence Upload box */}
                            <div className="space-y-1.5 flex flex-col justify-center">
                              <p className="text-[10px] text-amber-400 uppercase font-bold">📁 Lab Verification Test Report Evidence:</p>
                              <div className="border border-dashed border-purple-500/20 rounded-lg p-2.5 text-center bg-purple-950/5 hover:bg-purple-900/10 transition-colors cursor-pointer"
                                onClick={() => onShowToast("🧪 Evidence report uploaded and parsed! Match score: 98.7% identical to historic pattern indices.", "success")}>
                                <span className="text-[10px] text-gray-300 block">Drag & Drop Laboratory Spectrogram PDF</span>
                                <span className="text-[9px] text-purple-400 block mt-0.5">(Click to quickly simulate report upload)</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => {
                                setPendingWeaves(prev => prev.filter(p => p.id !== item.id));
                                onShowToast(`❌ Rejected certification sample ${item.id} due to non-compliant warp alignments.`, "error");
                              }}
                              className="px-3.5 py-1.5 bg-red-950/20 border border-red-500/15 hover:bg-red-500 hover:text-white text-red-400 rounded-xl text-xs font-semibold"
                            >
                              Reject & Flag Breach
                            </button>
                            <button
                              onClick={() => handleApproveGiTag(item.id, item.name, item.artisan)}
                              className="px-4.5 py-1.5 bg-gradient-to-r from-purple-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-purple-950 rounded-xl text-xs font-bold flex items-center gap-1 shadow-md"
                            >
                              Approve Heritage Certificate & Seal
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* SUB-SECTION 2: PROCESS VERIFICATION LOOPS */}
                <div className="border-t border-purple-500/10 pt-4 space-y-3">
                  <h3 className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                    ● Active Loom & Craft Process Verification Loops (Real-Time Streams)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-[#09071A] p-4 rounded-xl border border-purple-500/10 space-y-2">
                      <div className="flex justify-between items-center text-xs border-b border-purple-500/5 pb-1">
                        <strong className="text-white font-sub">SURAT COOP SILK YARN HUB</strong>
                        <span className="text-emerald-400 text-[10px] uppercase font-bold animate-pulse">● Active Feed</span>
                      </div>
                      <p className="text-xs text-gray-300">Grade-A Mulberry silk weft warp logs running at 22,000 filaments. Dye heat monitored at 102°C.</p>
                      <div className="flex justify-between text-[10px] text-purple-300 pt-1">
                        <span>Purity: 100.0% Organic</span>
                        <strong className="text-emerald-400">✓ In-Spec Bounds</strong>
                      </div>
                    </div>

                    <div className="bg-[#09071A] p-4 rounded-xl border border-purple-500/10 space-y-2">
                      <div className="flex justify-between items-center text-xs border-b border-purple-500/5 pb-1">
                        <strong className="text-white font-sub">JAIPUR BLUE POTTERY COOP</strong>
                        <span className="text-emerald-400 text-[10px] uppercase font-bold animate-pulse">● Active Feed</span>
                      </div>
                      <p className="text-xs text-gray-300">SiO2 Quartz sand dough viscosity index running at 84.1%. Kiln temperature monitored at 820°C.</p>
                      <div className="flex justify-between text-[10px] text-purple-300 pt-1">
                        <span>Lead-Free glaze: Checked</span>
                        <strong className="text-emerald-400">✓ In-Spec Bounds</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SUB-SECTION 3: HISTORICAL PATTERN RECORD ARCHIVES */}
                <div className="border-t border-purple-500/10 pt-4 space-y-3">
                  <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                    ● Medieval GI Patterns & Historical Documentation Archive (Reference Panel)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { period: "A.D. 1762", title: "Banarasi Shikargah floral patterns scroll", note: "Verified gold-wrapped silver wires." },
                      { period: "A.D. 1820", title: "Pochampally triple tie-dye geometric registers", note: "Ancient indigo vegetable dye lots." },
                      { period: "A.D. 1650", title: "Kondapalli softwood curing documents", note: "Lead-free plant sap extracts list." }
                    ].map((hist, idx) => (
                      <div key={idx} className="bg-purple-950/5 border border-purple-500/5 p-3 rounded-xl text-xs space-y-1.5 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] text-amber-500 font-bold font-mono block">{hist.period}</span>
                          <strong className="text-gray-300 block font-sub leading-snug">{hist.title}</strong>
                        </div>
                        <p className="text-[11px] text-gray-500 italic border-t border-purple-500/5 pt-1 mt-1">{hist.note}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* RESOLVER SPECIFIC */}
        {activeTab === 'disputes' && (
          <div className="space-y-6">
            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-4">
              <h2 className="text-sm font-sub font-semibold text-white">⚖️ Grievances pending in escrow court</h2>

              <div className="space-y-3">
                {disputes.length === 0 ? (
                  <div className="text-center text-xs text-gray-500 py-6">No disputes requiring arbitration reported.</div>
                ) : (
                  disputes.map((disc) => (
                    <div key={disc.id} className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-xl space-y-2">
                      <div className="flex justify-between items-center">
                        <h4 className="text-white text-xs font-semibold">{disc.title}</h4>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 text-[10px] font-bold uppercase">{disc.status}</span>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed font-sans">{disc.description}</p>
                      <div className="text-[10px] text-gray-500 border-t border-purple-500/5 pt-1.5 flex justify-between">
                        <span>Petitioner: <strong>{disc.complainantName} ({disc.complainantRole})</strong></span>
                        <span>Respondent: <strong>{disc.respondentName}</strong></span>
                      </div>
                      {disc.status === 'Pending' && (
                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={() => setActiveDispute(disc)}
                            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-purple-100 rounded-lg text-xs"
                          >
                            Resolve Dispute
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Arbitration mediator box */}
            {activeDispute && (
              <form onSubmit={handleResolveDispute} className="fixed inset-0 bg-[#0F0E1A]/80 flex items-center justify-center p-4 z-[2000]">
                <div className="bg-[#141226] border border-purple-500/20 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
                  <h3 className="text-sm font-sub font-semibold text-white tracking-wide border-b border-purple-500/10 pb-2">
                    ⚖️ Mediation compromise: ID {activeDispute.id}
                  </h3>
                  <p className="text-xs text-purple-400">Lodged By: {activeDispute.complainantName} against {activeDispute.respondentName}</p>

                  <div className="form-group">
                    <label className="block text-xs text-gray-400 mb-1">Edict compromising settlements *</label>
                    <textarea
                      value={resolverNotes}
                      onChange={(e) => setResolverNotes(e.target.value)}
                      placeholder="Type binding requirements details, refunds or logistics instructions..."
                      rows={5}
                      className="w-full px-4 py-2 bg-purple-950/25 border border-purple-500/15 rounded-xl text-white text-xs outline-none focus:border-amber-500"
                      required
                    />
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-[#1E1B4B] rounded-xl font-sub font-bold text-xs"
                    >
                      Exectute Edict Decision
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveDispute(null)}
                      className="w-full py-2.5 bg-purple-950/40 text-gray-400 border border-purple-500/15 rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ADMIN USER DIRECTORY */}
        {activeTab === 'manage-users' && (
          <div className="space-y-6">
            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-5 space-y-4">
              <h2 className="text-sm font-sub font-bold text-white uppercase tracking-wider">👥 Admin Accounts Verification</h2>

              {/* SEARCH FILTERS (CHANGE 9 STATE FIELDS) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-purple-950/10 p-3 rounded-2xl border border-purple-500/5">
                <div className="form-group flex flex-col">
                  <label className="text-[10px] text-purple-400 mb-1">Filter by Role</label>
                  <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="bg-[#141226] text-xs text-gray-300 border border-purple-500/10 rounded-xl px-3 py-1.5"
                  >
                    <option value="">All Roles</option>
                    <option value="Artisan">Artisan</option>
                    <option value="Buyer">Buyer</option>
                    <option value="Supplier">Supplier</option>
                    <option value="Expert">Expert</option>
                    <option value="Verifier">Verifier</option>
                  </select>
                </div>
                <div className="form-group flex flex-col">
                  <label className="text-[10px] text-purple-400 mb-1">Filter by Geographic State</label>
                  <StatesDropdown
                    selectedState={filterState}
                    onStateChange={(v) => setFilterState(v)}
                    className="bg-[#141226] text-xs text-gray-300 border border-purple-500/10 rounded-xl px-3 py-1.5"
                  />
                </div>
              </div>

              {/* Verified Users list */}
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {filteredUsers.map((usr) => (
                  <div key={usr.userId} className="bg-purple-950/20 border border-purple-500/5 p-3 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <h4 className="text-white font-medium">{usr.name}</h4>
                      <p className="text-[10.5px] text-gray-400">Role: <strong>{usr.role}</strong> ({usr.district}, {usr.state})</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[10px]">
                      Active ID: {usr.userId}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ADMIN SYSTEM BROADCAST */}
        {activeTab === 'broadcast' && (
          <form onSubmit={handleSendBroadcast} className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-black text-[#F8F8FF]">🚨 Global platform broadcaster Bulletin</h2>
              <p className="text-xs text-gray-400 mt-1">Send immediate push notifications straight to localized dashboards.</p>
            </div>

            <div className="form-group max-w-xs">
              <label className="block text-xs text-purple-400 mb-1">Target Account Group</label>
              <select
                value={broadcastTarget}
                onChange={(e) => setBroadcastTarget(e.target.value)}
                className="w-full px-3 py-2 bg-purple-950/25 border border-purple-500/15 rounded-xl text-xs text-gray-300"
              >
                <option value="All">Everyone (All 7 groups)</option>
                <option value="Artisan">Artisans only</option>
                <option value="Buyer">Buyers only</option>
                <option value="Supplier">Suppliers only</option>
                <option value="Expert">Experts only</option>
              </select>
            </div>

            <div className="form-group">
              <label className="block text-xs text-purple-400 mb-1">Broadcast Message Content *</label>
              <textarea
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Type your system wide announcement..."
                rows={4}
                className="w-full px-4 py-2 bg-purple-950/25 border border-purple-500/15 rounded-xl text-white text-xs outline-none focus:border-amber-500"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-purple-500 to-amber-500 text-white font-sub font-black text-xs uppercase rounded-full shadow-lg"
            >
              🚨 Broadcast Alerts
            </button>
          </form>
        )}
      </div>
      <AiAssistant role={user.role} userName={user.name} />
    </div>
  );
};
