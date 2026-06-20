import React, { useState, useEffect } from 'react';
import { User, Order, UserRole } from '../types';
import { Building2, Plus, TrendingUp, DollarSign, CheckCircle2, ChevronRight, Info } from 'lucide-react';
import { StatesDropdown } from './StatesDropdown';
import { AiAssistant } from './AiAssistant';

interface DashboardSupplierProps {
  user: User;
  onShowToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  onPushNotification: (targetId: string, alert: any) => void;
  onRefreshNotifications: () => void;
}

export const DashboardSupplier: React.FC<DashboardSupplierProps> = ({
  user,
  onShowToast,
  onPushNotification,
  onRefreshNotifications
}) => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [supplierOrders, setSupplierOrders] = useState<Order[]>([]);

  // Inventory states
  const [inventory, setInventory] = useState([
    { id: '1', name: 'Pure Mulberry Silk Yarn (Grade A)', price: 1650, stock: 250, unit: 'kg', state: 'Gujarat' },
    { id: '2', name: 'Organic Natural Indigo Dye Concentrates', price: 440, stock: 500, unit: 'kg', state: 'Gujarat' },
    { id: '3', name: 'Premium Ivory Woodblocks (Channapatna-Safe)', price: 140, stock: 1200, unit: 'kg', state: 'Karnataka' }
  ]);

  const [addName, setAddName] = useState('');
  const [addPrice, setAddPrice] = useState('');
  const [addStock, setAddStock] = useState('');
  const [addUnit, setAddUnit] = useState('kg');
  const [addState, setAddState] = useState('');

  useEffect(() => {
    // Load incoming requests from artisans
    const allOrders = JSON.parse(localStorage.getItem('allOrders') || '[]');
    const filtered = allOrders.filter((ord: Order) => ord.type === 'raw_material');
    setSupplierOrders(filtered);
  }, []);

  const handleCreateMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName || !addPrice || !addStock || !addState) {
      onShowToast('Please fill out all fields.', 'error');
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      name: addName,
      price: parseFloat(addPrice),
      stock: parseFloat(addStock),
      unit: addUnit,
      state: addState
    };

    setInventory(prev => [...prev, newItem]);
    setAddName('');
    setAddPrice('');
    setAddStock('');
    setAddState('');
    onShowToast('📦 New raw material inventory lot listed!', 'success');
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    const allOrders = JSON.parse(localStorage.getItem('allOrders') || '[]');
    const updated = allOrders.map((ord: Order) => {
      if (ord.id === orderId) {
        // Send isolated alert to purchasing artisan
        onPushNotification(ord.artisanId, {
          type: 'order',
          title: `📦 Order status changed: ${newStatus}`,
          message: `Your material request #${orderId} has been updated to "${newStatus}" by ${user.name}.`,
          timestamp: new Date().toISOString(),
          icon: '📦'
        });
        return { ...ord, status: newStatus };
      }
      return ord;
    });

    localStorage.setItem('allOrders', JSON.stringify(updated));
    setSupplierOrders(updated.filter((ord: Order) => ord.type === 'raw_material'));
    onRefreshNotifications();
    onShowToast(`🚚 Order #${orderId} marked as ${newStatus}!`, 'success');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-1 bg-[#1A1730]/10 min-h-[600px] text-[#F8F8FF]">
      {/* Sidebar navigation */}
      <div className="md:col-span-1 rounded-2xl bg-purple-950/25 border border-purple-500/10 p-4 space-y-2">
        <div className="pb-3 border-b border-purple-500/10 mb-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center font-display text-white text-lg font-bold">
            {user.name.charAt(0)}
          </div>
          <h4 className="font-sub font-semibold mt-2.5 text-white">{user.name}</h4>
          <p className="text-[11px] text-purple-400 font-medium font-sub">🗺️ Raw Materials Supplier</p>
        </div>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'inventory' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          📦 Catalog Inventory
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'requests' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          🛒 Artisan Order Requests
        </button>

        <div className="text-[10px] text-purple-400 font-bold uppercase tracking-widest pt-4 px-2">
          AI Features
        </div>

        <button
          onClick={() => setActiveTab('ai-margins')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'ai-margins' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          💰 Price Optimization
        </button>

        <button
          onClick={() => setActiveTab('ai-trends')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'ai-trends' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          📉 Material Trend Analysis
        </button>
      </div>

      {/* Main Content Area */}
      <div className="md:col-span-3 space-y-6">
        {/* INVENTORY TAB */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateMaterial} className="glass-card-dark rounded-3xl border border-purple-500/10 p-5 space-y-4">
              <h3 className="text-xs font-sub font-bold text-white uppercase tracking-wider">📤 List Raw Material Lot</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="block text-[10px] text-purple-400 mb-1">Material Name *</label>
                  <input
                    type="text"
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    placeholder="e.g. Mulberry Silk Threads Core"
                    className="w-full px-4 py-2 bg-purple-950/30 border border-purple-500/20 rounded-xl text-white text-xs outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="block text-[10px] text-purple-400 mb-1">State Depot Location *</label>
                  <StatesDropdown
                    selectedState={addState}
                    onStateChange={(v) => setAddState(v)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="form-group">
                  <label className="block text-[10px] text-purple-400 mb-1">Pricing (₹ / unit) *</label>
                  <input
                    type="number"
                    value={addPrice}
                    onChange={(e) => setAddPrice(e.target.value)}
                    placeholder="e.g. 1500"
                    className="w-full px-4 py-2 bg-purple-950/30 border border-purple-500/20 rounded-xl text-white text-xs outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="block text-[10px] text-purple-400 mb-1">Available Stock LOT *</label>
                  <input
                    type="number"
                    value={addStock}
                    onChange={(e) => setAddStock(e.target.value)}
                    placeholder="e.g. 150"
                    className="w-full px-4 py-2 bg-purple-950/30 border border-purple-500/20 rounded-xl text-white text-xs outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="block text-[10px] text-purple-400 mb-1">Packaging Unit</label>
                  <select
                    value={addUnit}
                    onChange={(e) => setAddUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-purple-950/30 border border-purple-500/20 rounded-xl text-xs text-gray-300"
                  >
                    <option value="kg">kg (Kilogram)</option>
                    <option value=" क्विंटल्स">Quintals</option>
                    <option value="metres">Metres</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-[#1E1B4B] rounded-xl font-sub font-bold text-xs shadow-lg"
              >
                + Add Material to Shared Pool Catalog
              </button>
            </form>

            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-5 space-y-4">
              <h3 className="text-xs font-sub font-bold text-white uppercase tracking-wider">📦 Current Stock Inventory</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {inventory.map((item) => (
                  <div key={item.id} className="bg-[#141226]/50 border border-purple-500/10 p-4 rounded-xl space-y-1">
                    <span className="text-[10px] text-amber-500 font-bold uppercase">{item.state}</span>
                    <h4 className="text-white text-xs font-semibold">{item.name}</h4>
                    <p className="text-xs text-[#FFD700] font-mono">₹{item.price}/{item.unit}</p>
                    <p className="text-[10.5px] text-gray-500">Available Stock: {item.stock} {item.unit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REQUESTS TAB */}
        {activeTab === 'requests' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-4">
            <h2 className="text-sm font-sub font-bold text-white">🛒 Recieved Material Orders (Artisan Direct)</h2>

            {supplierOrders.length === 0 ? (
              <div className="text-center py-10 text-xs text-gray-500 font-sub">
                No raw material requests raised yet.
              </div>
            ) : (
              <div className="space-y-4">
                {supplierOrders.map((ord) => (
                  <div key={ord.id} className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <span className="text-[9px] text-purple-400 font-bold tracking-wider uppercase font-mono">ID: {ord.id}</span>
                      <h4 className="text-white text-xs font-semibold">{ord.material} ({ord.quantity} kg)</h4>
                      <div className="text-[10.5px] text-gray-400 space-x-4">
                        <span>Ordered By: <strong>{ord.artisanName}</strong></span>
                        <span>Total Price: <strong className="text-[#FFD700]">₹{ord.totalPrice.toLocaleString()}</strong></span>
                        <span>Payment Mode: <strong>{ord.paymentMode}</strong></span>
                      </div>
                    </div>

                    <div className="flex gap-2.5">
                      {ord.status === 'Pending' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, 'Approved')}
                          className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-sub text-[11px] font-bold rounded-lg transition-all"
                        >
                          Approve Order
                        </button>
                      )}
                      {ord.status === 'Approved' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, 'Shipped')}
                          className="px-3 py-1.5 bg-blue-500/20 text-blue-400 border border-blue-500/40 font-sub text-[11px] font-bold rounded-lg transition-all"
                        >
                          Mark Shipped
                        </button>
                      )}
                      <span className="px-3 py-1.5 text-xs bg-purple-950/30 text-purple-300 rounded-lg">
                        Status: {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI MARGINS TAB */}
        {activeTab === 'ai-margins' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-5">
            <h2 className="text-base font-display font-black text-white flex items-center gap-1.5">
              💰 AI Supplier Price Optimization
            </h2>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Our intelligence tool reviews surrounding artisan material requirements, seasonal weaver counts, and government budget transfers to suggest margin metrics.
            </p>

            <div className="bg-purple-900/10 border border-purple-500/15 p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span>Material: <strong>Pure Mulberry Silk Yarn (Grade A)</strong></span>
                <span className="text-emerald-400 font-bold">🎯 Optimal Pricing Index</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="p-2 border border-purple-500/10 rounded-lg">
                  <p className="text-[10px] text-gray-500">Low Bound (Fast Sale)</p>
                  <p className="font-semibold text-white mt-0.5">₹1,580/kg</p>
                </div>
                <div className="p-2 border border-[#FFD700]/25 rounded-lg bg-purple-950/20">
                  <p className="text-[10px] text-amber-400 font-bold">Suggested Core</p>
                  <p className="font-semibold text-amber-400 mt-0.5">₹1,670/kg</p>
                </div>
                <div className="p-2 border border-purple-500/10 rounded-lg">
                  <p className="text-[10px] text-gray-500">High Bound (High Margin)</p>
                  <p className="font-semibold text-white mt-0.5">₹1,740/kg</p>
                </div>
              </div>
              <p className="text-[10.5px] text-purple-300 mt-2">
                💡 <strong>AI Inference:</strong> Setting pricing index to ₹1,670 increases overall order conversion speed by 26%. Highly recommended for Varanasi/Jaipur textile seasons.
              </p>
            </div>
          </div>
        )}

        {/* MATERIAL TRENDS TAB */}
        {activeTab === 'ai-trends' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-5">
            <h2 className="text-base font-display font-black text-white">
              📉 Material Demand Trend Analysis
            </h2>
            <p className="text-xs text-gray-400">
              Interactive projection charts of raw material demand indexes for yarn, dyes, and organic lac wood Blocks across different regions of India.
            </p>

            <div className="p-6 rounded-2xl bg-purple-950/20 border border-purple-500/10 h-64 flex flex-col justify-between">
              <div className="flex justify-between text-xs font-semibold font-sub">
                <span>Raw Material Trends (2026 Season Index)</span>
                <span className="text-amber-500">Peak Demand: October Festival</span>
              </div>

              {/* Simulated visual bar graph chart using beautiful purely custom CSS divs */}
              <div className="flex items-end justify-between h-40 pt-4 px-2 border-b border-purple-500/20">
                <div className="w-12 space-y-1 text-center">
                  <div className="h-20 w-4 mx-auto rounded-t-md bg-purple-500 animate-pulse" />
                  <span className="text-[9.5px] text-gray-400">Yarn (UP)</span>
                </div>
                <div className="w-12 space-y-1 text-center">
                  <div className="h-32 w-4 mx-auto rounded-t-md bg-amber-500 animate-pulse" />
                  <span className="text-[9.5px] text-gray-400">Indigo (AP)</span>
                </div>
                <div className="w-12 space-y-1 text-center">
                  <div className="h-16 w-4 mx-auto rounded-t-md bg-emerald-500 animate-pulse" />
                  <span className="text-[9.5px] text-gray-400">Wood (KA)</span>
                </div>
                <div className="w-12 space-y-1 text-center">
                  <div className="h-28 w-4 mx-auto rounded-t-md bg-pink-500 animate-pulse" />
                  <span className="text-[9.5px] text-gray-400">Zari (RJ)</span>
                </div>
              </div>

              <div className="text-[10px] text-gray-500 text-center flex justify-center gap-6">
                <span className="flex items-center gap-1.5">● Pure Silk Thread (UP): +34% demand</span>
                <span className="flex items-center gap-1.5">● Indigo Concentrates (AP): +18% demand</span>
              </div>
            </div>
          </div>
        )}
      </div>
      <AiAssistant role={UserRole.SUPPLIER} userName={user.name} />
    </div>
  );
};
