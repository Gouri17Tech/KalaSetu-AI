import React, { useState, useEffect } from 'react';
import { User, Product, Order, Complaint, UserRole } from '../types';
import { ShoppingBag, Search, Award, CheckCircle2, ChevronRight, Bookmark, MapPin, Star, ShoppingCart, Trash2, ArrowRight, ShieldAlert, Truck, AlertTriangle, MessageSquare, Plus, Minus } from 'lucide-react';
import { StatesDropdown } from './StatesDropdown';
import { AiAssistant } from './AiAssistant';
import { ThreeDCard } from './ThreeDCard';

interface DashboardBuyerProps {
  user: User;
  onShowToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  onPushNotification: (targetId: string, alert: any) => void;
  onRefreshNotifications: () => void;
}

export const DashboardBuyer: React.FC<DashboardBuyerProps> = ({
  user,
  onShowToast,
  onPushNotification,
  onRefreshNotifications
}) => {
  const [activeTab, setActiveTab] = useState('browse');
  const [products, setProducts] = useState<Product[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [myComplaints, setMyComplaints] = useState<Complaint[]>([]);

  // Search filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [onlyGi, setOnlyGi] = useState(false);

  // Selected item modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Cart State (Step 2: Add Product to Cart)
  const [cart, setCart] = useState<Array<{ product: Product; quantity: number }>>([]);

  // Checkout Wizard States
  const [checkoutStep, setCheckoutStep] = useState<number>(1); // Step 4 to 8 active states
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Address Information (Step 4)
  const [addressInfo, setAddressInfo] = useState({
    fullName: user.name,
    phone: '',
    email: user.email,
    addressLine: '',
    city: user.district,
    state: user.state,
    postalCode: '',
    country: 'India'
  });

  // Payment Selection (Step 5)
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking'>('UPI');

  // Track active visual order timeline
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState<Order | null>(null);

  // File Complaint Form state
  const [complaintOrder, setComplaintOrder] = useState<Order | null>(null);
  const [complaintCategory, setComplaintCategory] = useState<'Product Quality' | 'Fraud' | 'Delayed Delivery' | 'Wrong Product' | 'Payment Issue' | 'Other'>('Product Quality');
  const [complaintText, setComplaintText] = useState('');

  useEffect(() => {
    // Initial products read from localStorage
    const stored = localStorage.getItem('allProducts');
    if (stored) {
      setProducts(JSON.parse(stored));
    }

    // Read buyer orders
    const allOrders = JSON.parse(localStorage.getItem('allOrders') || '[]');
    const buyerOrders = allOrders.filter((ord: Order) => ord.buyerId === user.userId);
    setMyOrders(buyerOrders);

    // Read complaints list
    const allComplaints = JSON.parse(localStorage.getItem('allComplaints') || '[]');
    const buyerComplaints = allComplaints.filter((comp: Complaint) => comp.complainantId === user.userId);
    setMyComplaints(buyerComplaints);
  }, [user.userId]);

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      onShowToast('This heritage piece is currently out of stock.', 'error');
      return;
    }
    setCart((prev) => {
      const exist = prev.find((item) => item.product.id === product.id);
      if (exist) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + 1) }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    onShowToast(`🛍️ "${product.name}" added to your craft bag!`, 'success');
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return { ...item, quantity: Math.min(item.product.stock, Math.max(1, newQty)) };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    onShowToast('Item removed from craft bag.', 'info');
  };

  const startCheckoutFlow = () => {
    if (cart.length === 0) {
      onShowToast('Your cart is empty. Please browse and select crafts first.', 'error');
      return;
    }
    // Launch dynamic checkout wizard step 4 (Address Information)
    setCheckoutStep(4);
    setIsCheckoutOpen(true);
  };

  const goToPaymentStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressInfo.fullName || !addressInfo.phone || !addressInfo.addressLine || !addressInfo.postalCode) {
      onShowToast('Please fill out all address parameters to proceed.', 'error');
      return;
    }
    setCheckoutStep(5); // Step 5: Payment Selection
  };

  const goToReviewStep = () => {
    setCheckoutStep(6); // Step 6: Order Review
  };

  const finalizeOrder = () => {
    // Step 7: Place Order
    setCheckoutStep(7);

    setTimeout(() => {
      // Loop through cart items and build order placements
      const allOrders = JSON.parse(localStorage.getItem('allOrders') || '[]');
      const recentOrders: Order[] = [];

      cart.forEach((item) => {
        const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
        const newOrder: Order = {
          id: orderId,
          type: 'craft',
          buyerId: user.userId,
          buyerName: user.name,
          artisanId: item.product.artisanId,
          artisanName: item.product.artisanName,
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          totalPrice: item.product.price * item.quantity,
          status: 'Pending', // Order Placed
          paymentMode: paymentMethod === 'Cash on Delivery' ? 'cod' : 'escrow_full',
          notes: `Delivery Address: ${addressInfo.addressLine}, ${addressInfo.city}, ${addressInfo.state} - ${addressInfo.postalCode}. Payment: ${paymentMethod}`,
          createdAt: new Date().toISOString()
        };

        allOrders.unshift(newOrder);
        recentOrders.push(newOrder);

        // Decrease stock
        products.forEach((p) => {
          if (p.id === item.product.id) {
            p.stock = Math.max(0, p.stock - item.quantity);
          }
        });

        // Notify Artisan
        onPushNotification(item.product.artisanId, {
          type: 'order',
          title: '🎉 New Sales Order!',
          message: `${user.name} bought ${item.quantity}x "${item.product.name}" under Escrow Protection.`,
          timestamp: new Date().toISOString(),
          icon: '🎉'
        });
      });

      // Save collections
      localStorage.setItem('allOrders', JSON.stringify(allOrders));
      localStorage.setItem('allProducts', JSON.stringify(products));

      // Clear Cart
      setCart([]);
      setMyOrders((prev) => [...recentOrders, ...prev]);

      // Direct to Step 8: Order Confirmation
      setCheckoutStep(8);
      onRefreshNotifications();
      onShowToast('🎉 Escrow bookings confirmed! Order placed successfully.', 'success');
    }, 1200);
  };

  const handleFileComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText.trim() || !complaintOrder) {
      onShowToast('Please construct complaint descriptions.', 'error');
      return;
    }

    const complaintId = 'DISP-' + Math.floor(100 + Math.random() * 900);
    const newComplaint: Complaint = {
      id: complaintId,
      title: `${complaintCategory}: ${complaintOrder.productName}`,
      description: complaintText,
      complainantId: user.userId,
      complainantName: user.name,
      complainantRole: UserRole.BUYER,
      respondentId: complaintOrder.artisanId,
      respondentName: complaintOrder.artisanName,
      respondentRole: UserRole.ARTISAN,
      orderId: complaintOrder.id,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save
    const allComplaints = JSON.parse(localStorage.getItem('allComplaints') || '[]');
    allComplaints.unshift(newComplaint);
    localStorage.setItem('allComplaints', JSON.stringify(allComplaints));

    setMyComplaints((prev) => [newComplaint, ...prev]);

    // Push alert on resolver Desk
    onPushNotification('RES-001', {
      type: 'complaint',
      title: '🚨 Buyer Dispute Lodged!',
      message: `Buyer filed dispute (${complaintCategory}) for Order: #${complaintOrder.id}.`,
      timestamp: new Date().toISOString()
    });

    onShowToast(`🚨 Dispute ${complaintId} successfully registered with Ombudsmen.`, 'warning');
    setComplaintOrder(null);
    setComplaintText('');
    setActiveTab('complaints');
  };

  // Tracking Timeline helper
  const trackingSteps = [
    { label: "Order Placed", status: "Pending" },
    { label: "Payment Confirmed", status: "Confirmed" },
    { label: "Seller Accepted", status: "Accepted" },
    { label: "Product Manufacturing", status: "Manufacturing" },
    { label: "Packed", status: "Packed" },
    { label: "Shipped", status: "Shipped" },
    { label: "Out For Delivery", status: "Out For Delivery" },
    { label: "Delivered", status: "Delivered" }
  ];

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'Pending': return 0;
      case 'Confirmed': return 1;
      case 'Accepted': return 2;
      case 'Manufacturing': return 3;
      case 'Packed': return 4;
      case 'Shipped': return 5;
      case 'Out For Delivery': return 6;
      case 'Delivered': return 7;
      default: return 0;
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = selectedCategory ? p.category === selectedCategory : true;
    const matchState = selectedState ? p.stateOfOrigin === selectedState : true;
    const matchGi = onlyGi ? p.giCertified === true : true;
    return matchSearch && matchCat && matchState && matchGi;
  });

  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-1 bg-[#1A1730]/10 min-h-[600px] text-[#F8F8FF]">
      {/* Sidebar navigation column */}
      <div className="md:col-span-1 rounded-2xl bg-purple-950/25 border border-purple-500/10 p-4 space-y-2">
        <div className="pb-3 border-b border-purple-500/10 mb-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center font-display text-white text-lg font-bold">
            {user.name.charAt(0)}
          </div>
          <h4 className="font-sub font-semibold mt-2.5 text-white">{user.name}</h4>
          <p className="text-[11px] text-amber-400 font-medium font-sub">🛍️ Verified Heritage Buyer</p>
        </div>

        <button
          onClick={() => setActiveTab('browse')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'browse' ? 'bg-purple-600/35 border border-purple-400/25 text-white font-black' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          🔍 Browse Crafts Catalogs
        </button>

        <button
          onClick={() => setActiveTab('cart')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex justify-between items-center ${
            activeTab === 'cart' ? 'bg-purple-600/35 border border-purple-400/25 text-white font-black' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          <span className="flex items-center gap-2.5">🛒 My Craft Bag</span>
          {cart.length > 0 && <span className="bg-amber-500 text-[#1E1B4B] text-[10px] px-1.5 py-0.5 rounded-full font-black animate-pulse">{cart.length}</span>}
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'orders' ? 'bg-purple-600/35 border border-purple-400/25 text-white font-black' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          📦 My Heritage Orders
        </button>

        <button
          onClick={() => setActiveTab('complaints')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex justify-between items-center ${
            activeTab === 'complaints' ? 'bg-purple-600/35 border border-purple-400/25 text-white font-black' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          <span className="flex items-center gap-2.5">⚖️ Track Disputes</span>
          {myComplaints.length > 0 && <span className="bg-purple-800 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{myComplaints.length}</span>}
        </button>
      </div>

      {/* Main Content Area */}
      <div className="md:col-span-3 space-y-6">
        
        {/* BROWSE MODULE */}
        {activeTab === 'browse' && (
          <div className="space-y-6">
            {/* SEARCH AND FILTER HEADERS */}
            <div className="glass-card-dark rounded-2xl border border-purple-500/10 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#110E24]">
              <div className="sm:col-span-1 relative">
                <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search catalog crafts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-purple-950/20 border border-purple-500/15 rounded-xl outline-none text-[#F8F8FF] focus:border-purple-400 font-sub"
                />
              </div>

              <div className="sm:col-span-1">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-purple-950/20 border border-purple-500/15 rounded-xl outline-none text-gray-300 focus:border-purple-400"
                >
                  <option value="">Categories</option>
                  <option value="Handloom & Textiles">Handloom & Textiles</option>
                  <option value="Pottery & Ceramics">Pottery & Ceramics</option>
                  <option value="Woodcraft & Toys">Woodcraft & Toys</option>
                  <option value="Jewelry & Metalwork">Jewelry & Metalwork</option>
                  <option value="Paintings & Wall Art">Paintings & Wall Art</option>
                </select>
              </div>

              <div className="sm:col-span-1">
                <StatesDropdown
                  selectedState={selectedState}
                  onStateChange={(v) => setSelectedState(v)}
                  className="w-full px-3 py-2 text-xs bg-purple-950/20 border border-purple-500/15 rounded-xl outline-none text-gray-300 focus:border-purple-400"
                />
              </div>

              <div className="sm:col-span-1 flex items-center justify-center gap-2">
                <input
                  type="checkbox"
                  id="buyerGiFilter"
                  checked={onlyGi}
                  onChange={(e) => setOnlyGi(e.target.checked)}
                  className="rounded bg-purple-950/30 border-purple-500/20 text-indigo-600 focus:ring-0"
                />
                <label htmlFor="buyerGiFilter" className="text-xs text-amber-400 font-semibold flex items-center gap-1 font-sub select-none cursor-pointer">
                  🏆 GI Certified Only
                </label>
              </div>
            </div>

            {/* List Catalog */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {filteredProducts.map((p) => (
                <ThreeDCard
                  key={p.id}
                  onClick={() => setSelectedProduct(p)}
                  maxTilt={6}
                  className="bg-[#110E27]/90 border border-purple-500/10 hover:border-purple-500/30 rounded-3xl overflow-hidden cursor-pointer group flex flex-col justify-between h-[328px]"
                  glowColor="rgba(245, 158, 11, 0.12)"
                >
                  <div className="h-40 overflow-hidden relative bg-purple-950/40">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-108 group-hover:rotate-1"
                    />
                    
                    {/* Glowing card border aura */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B081A]/50 via-transparent to-transparent opacity-60 group-hover:opacity-20 transition-opacity" />
                    
                    {p.giCertified && (
                      <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-amber-500 to-amber-600 border border-amber-400/20 text-[#1E1B4B] text-[9px] font-sub font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 uppercase shadow-lg shadow-amber-950/40">
                        <Award className="w-3.5 h-3.5 animate-pulse" /> GI Tagged Secure
                      </span>
                    )}

                    <span className="absolute bottom-2.5 right-2.5 bg-purple-950/80 backdrop-blur-md text-[8.5px] font-mono text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-md">
                      🇮🇳 Origin Verified
                    </span>
                  </div>
                  
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between bg-[#110D26]/40 backdrop-blur-md">
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">{p.category}</span>
                        <div className="flex items-center gap-0.5 text-amber-400 text-[10px]">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                          <span className="font-bold">4.9</span>
                        </div>
                      </div>
                      <h4 className="text-white text-xs font-semibold font-display line-clamp-1 group-hover:text-amber-400 transition-colors mt-0.5">{p.name}</h4>
                      <p className="text-[10.5px] text-gray-400 flex items-center gap-1 mt-1 leading-none"><MapPin className="w-3 h-3 text-purple-400" /> {p.districtOfOrigin}, {p.stateOfOrigin}</p>
                    </div>
                    
                    <div className="flex justify-between items-center border-t border-purple-500/5 pt-3.5">
                      <div className="flex flex-col">
                        <span className="text-[8.5px] text-gray-400 uppercase tracking-wider">SECURED PRICE</span>
                        <span className="text-amber-400 text-sm font-black font-mono">₹{p.price.toLocaleString()}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[8.5px] text-gray-400 uppercase tracking-wider">HERITAGE LOOM</span>
                        <span className="text-[10.5px] text-gray-200 font-sub font-semibold">{p.artisanName}</span>
                      </div>
                    </div>
                  </div>
                </ThreeDCard>
              ))}
            </div>
          </div>
        )}

        {/* DETAILS MODAL FOR EXPANDED VIEW */}
        {selectedProduct && (
          <div className="fixed inset-0 bg-[#0F0E1A]/80 flex items-center justify-center p-4 z-[2000] overflow-y-auto">
            <div className="bg-[#141226] border border-purple-500/20 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white"
              >
                ✕
              </button>

              <div className="flex flex-col sm:flex-row gap-4">
                <img
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  className="w-full sm:w-48 h-48 rounded-xl object-cover border border-purple-500/10"
                />
                <div className="space-y-2 flex-1">
                  {selectedProduct.giCertified && (
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-bold tracking-widest text-[#FFD700] uppercase">
                      🏆 Verified Geographical Indication original
                    </span>
                  )}
                  <h3 className="text-sm font-display font-bold text-white leading-snug">{selectedProduct.name}</h3>
                  <p className="text-xs text-purple-400">Category: <strong>{selectedProduct.category}</strong></p>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-purple-400" /> {selectedProduct.districtOfOrigin}, {selectedProduct.stateOfOrigin}
                  </p>
                  <div className="text-[#FFD700] text-lg font-black font-mono">₹{selectedProduct.price.toLocaleString()}</div>
                  <div className="text-[10.5px] text-gray-500">Loom Master: <strong className="text-gray-300">{selectedProduct.artisanName}</strong></div>
                  <div className="text-[10.5px] text-gray-500">Stock Availability: <strong className="text-amber-400">{selectedProduct.stock} units left</strong></div>
                </div>
              </div>

              <div className="bg-purple-950/20 border border-purple-500/10 p-3 rounded-xl">
                <p className="text-[10px] uppercase text-purple-400 font-bold mb-1">Craft Description & Weave Log</p>
                <p className="text-xs text-gray-300 leading-relaxed font-sans max-h-32 overflow-y-auto">{selectedProduct.description}</p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#1E1B4B] font-sub font-black text-xs uppercase"
                  disabled={selectedProduct.stock <= 0}
                >
                  🛒 Add to Craft Bag
                </button>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="w-full py-2.5 rounded-xl bg-purple-950/40 text-gray-400 hover:text-white text-xs font-sub border border-purple-500/10"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CART LIST & CART TAB (Step 2 & 3: Checkout Proceeds) */}
        {activeTab === 'cart' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-6 bg-[#0E0B25]/80">
            <div className="flex justify-between items-center border-b border-purple-500/10 pb-3">
              <h3 className="text-sm font-sub font-bold text-white flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-amber-500 animate-pulse" /> Your Managed Craft Bag (Cart)
              </h3>
              <span className="text-xs text-gray-400">{cart.length} unique crafts checked</span>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <p className="text-xs text-gray-500 font-sub">Your craft bag is completely empty.</p>
                <button
                  onClick={() => setActiveTab('browse')}
                  className="px-4 py-2 bg-purple-700 hover:bg-purple-600 text-white text-xs rounded-xl"
                >
                  Explore Authentic Catalog
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.product.id} className="bg-purple-950/20 border border-purple-500/10 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-center gap-3">
                        <img src={item.product.imageUrl} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover" />
                        <div>
                          <h4 className="text-white text-xs font-semibold">{item.product.name}</h4>
                          <p className="text-[10px] text-gray-400">By: {item.product.artisanName} | Unit Price: ₹{item.product.price.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="flex items-center gap-2.5 bg-purple-950/40 p-1.5 rounded-lg border border-purple-500/10">
                          <button onClick={() => handleUpdateCartQty(item.product.id, -1)} className="p-1 rounded bg-purple-900/40 hover:bg-purple-900 text-white">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold text-white px-1.5">{item.quantity}</span>
                          <button onClick={() => handleUpdateCartQty(item.product.id, 1)} className="p-1 rounded bg-purple-900/40 hover:bg-purple-900 text-white">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-[#FFD700] text-xs font-bold font-mono">₹{(item.product.price * item.quantity).toLocaleString()}</div>

                        <button onClick={() => handleRemoveFromCart(item.product.id)} className="p-2 bg-purple-950/60 hover:bg-red-950 text-purple-400 hover:text-red-400 rounded-lg transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-purple-500/10 pt-4 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Total Fair Price Booking Amount:</span>
                    <span className="text-[#FFD700] text-base font-black font-sub">₹{cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-emerald-400 bg-emerald-500/5 p-2 rounded-xl border border-emerald-500/10">
                    <span>🛡️ KalaSetu Escrow Protected: Funds locked safety metrics active</span>
                  </div>

                  <button
                    onClick={startCheckoutFlow}
                    className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-[#1E1B4B] font-sub font-black text-xs uppercase tracking-wider rounded-xl transition-all hover:scale-[1.01] flex items-center justify-center gap-1.5"
                  >
                    Proceed with Escrow Purchase Checkout <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CHECKOUT WIZARD MODAL (Step 4 to Step 8) */}
        {isCheckoutOpen && (
          <div className="fixed inset-0 bg-[#070514]/90 flex items-center justify-center p-4 z-[99999] overflow-y-auto">
            <div className="bg-[#14112E] border border-purple-500/25 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl relative my-8">
              
              {/* Wizard Nav Steps Indicators */}
              <div className="grid grid-cols-5 gap-1.5 border-b border-purple-500/10 pb-4">
                {[4, 5, 6, 7, 8].map((stepNum) => (
                  <div key={stepNum} className="space-y-1 text-center">
                    <div className={`h-1.5 rounded-full transition-all ${
                      checkoutStep >= stepNum ? 'bg-amber-500' : 'bg-purple-950'
                    }`}></div>
                    <span className={`text-[8.5px] font-bold block ${
                      checkoutStep === stepNum ? 'text-amber-400' : 'text-gray-500'
                    }`}>
                      {stepNum === 4 ? 'Address' : stepNum === 5 ? 'Payment' : stepNum === 6 ? 'Review' : stepNum === 7 ? 'Processing' : 'Done'}
                    </span>
                  </div>
                ))}
              </div>

              {/* STEP 4: BUYER ADDRESS INFORMATION */}
              {checkoutStep === 4 && (
                <form onSubmit={goToPaymentStep} className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-sub font-bold text-white uppercase tracking-wider">Step 4: Delivery Address Info</h3>
                    <p className="text-[10px] text-gray-400">Please provide delivery address coordinates safely.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-semibold">Recipient Full Name</label>
                      <input
                        type="text"
                        value={addressInfo.fullName}
                        onChange={(e) => setAddressInfo({...addressInfo, fullName: e.target.value})}
                        className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-amber-400"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-semibold">Phone Number</label>
                      <input
                        type="text"
                        placeholder="+91 XXXXX XXXXX"
                        value={addressInfo.phone}
                        onChange={(e) => setAddressInfo({...addressInfo, phone: e.target.value})}
                        className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-amber-400"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-semibold">Address Line</label>
                    <input
                      type="text"
                      placeholder="Street address, block number, weaver depot region"
                      value={addressInfo.addressLine}
                      onChange={(e) => setAddressInfo({...addressInfo, addressLine: e.target.value})}
                      className="w-full px-3 py-2.5 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none focus:border-amber-400"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-semibold">City</label>
                      <input
                        type="text"
                        value={addressInfo.city}
                        onChange={(e) => setAddressInfo({...addressInfo, city: e.target.value})}
                        className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-semibold">State</label>
                      <input
                        type="text"
                        value={addressInfo.state}
                        onChange={(e) => setAddressInfo({...addressInfo, state: e.target.value})}
                        className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-semibold">Postal Code</label>
                      <input
                        type="text"
                        placeholder="700001"
                        value={addressInfo.postalCode}
                        onChange={(e) => setAddressInfo({...addressInfo, postalCode: e.target.value})}
                        className="w-full px-3 py-2 text-xs bg-purple-950/25 border border-purple-500/20 rounded-xl text-white outline-none"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-purple-950 font-bold text-xs uppercase rounded-xl tracking-wider"
                  >
                    Proceed to Payment Choice
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="w-full py-2 bg-transparent text-gray-400 text-xs text-center"
                  >
                    Cancel Checkout
                  </button>
                </form>
              )}

              {/* STEP 5: PAYMENT SELECTION */}
              {checkoutStep === 5 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-sub font-bold text-white uppercase tracking-wider">Step 5: Select Escrow Payment Instrument</h3>
                    <p className="text-[10px] text-gray-400">Funds are held safely in verified Escrow protection accounts during trade.</p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {[
                      { id: 'UPI', desc: '⚡ Secure Instant UPI (Fastest Dispatch Link)' },
                      { id: 'Net Banking', desc: '🏛️ Net Banking from Nationalized Banks' },
                      { id: 'Credit Card', desc: '💳 Credit Card (Premium Merchant Shielded)' },
                      { id: 'Debit Card', desc: '💳 Standard Debit Card Network' },
                      { id: 'Cash on Delivery', desc: '🚚 Cash on Delivery (Approved for certified micro weavers)' }
                    ].map((opt) => (
                      <div
                        key={opt.id}
                        onClick={() => setPaymentMethod(opt.id as any)}
                        className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center transition-all ${
                          paymentMethod === opt.id ? 'bg-purple-900/35 border-amber-400 text-white' : 'bg-purple-950/20 border-purple-500/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        <span className="text-xs font-semibold">{opt.desc}</span>
                        <input
                          type="radio"
                          checked={paymentMethod === opt.id}
                          onChange={() => {}}
                          className="text-amber-500 focus:ring-0"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setCheckoutStep(4)}
                      className="w-1/2 py-2.5 bg-purple-950 hover:bg-purple-900 border border-purple-500/20 text-white rounded-xl text-xs font-semibold"
                    >
                      &larr; Back to Address
                    </button>
                    <button
                      onClick={goToReviewStep}
                      className="w-1/2 py-2.5 bg-amber-500 hover:bg-amber-600 text-purple-950 font-bold text-xs uppercase rounded-xl tracking-wider"
                    >
                      Review Order Details
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 6: ORDER REVIEW */}
              {checkoutStep === 6 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-sub font-bold text-white uppercase tracking-wider">Step 6: Confirm Craft Booking Review</h3>
                    <p className="text-[10px] text-gray-400">Please review target details before locking escrow security.</p>
                  </div>

                  <div className="bg-[#0A081C] p-3 rounded-2xl border border-purple-500/10 space-y-3.5 text-xs">
                    <div className="space-y-1">
                      <p className="text-[10px] text-amber-500 uppercase font-black">1. Craft Items Packaged:</p>
                      {cart.map((item) => (
                        <div key={item.product.id} className="flex justify-between text-[11px] text-gray-300">
                          <span>{item.quantity}x {item.product.name}</span>
                          <span className="font-mono">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-purple-500/10 pt-2 space-y-0.5">
                      <p className="text-[10px] text-purple-400 uppercase font-black">2. Delivery Address Target:</p>
                      <p className="text-gray-300 leading-snug">{addressInfo.fullName}, {addressInfo.addressLine}, {addressInfo.city}, {addressInfo.state} - {addressInfo.postalCode}</p>
                    </div>

                    <div className="border-t border-purple-500/10 pt-2 flex justify-between">
                      <span className="text-[10px] text-purple-400 uppercase font-black">3. Selected Method:</span>
                      <span className="text-[#FFD700] font-bold text-[11px]">{paymentMethod}</span>
                    </div>

                    <div className="border-t border-purple-500/10 pt-2 flex justify-between items-center">
                      <span className="font-black text-white text-xs">Grand Escrow Allocation:</span>
                      <span className="text-amber-400 font-mono text-sm font-black">₹{cartTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setCheckoutStep(5)}
                      className="w-1/2 py-2.5 bg-purple-950 hover:bg-purple-900 border border-purple-500/20 text-white rounded-xl text-xs font-semibold"
                    >
                      Change Payment
                    </button>
                    <button
                      onClick={finalizeOrder}
                      className="w-1/2 py-2.5 bg-green-600 hover:bg-green-500 text-white font-bold text-xs uppercase rounded-xl tracking-wider"
                    >
                      🚀 Place Lock-in Order
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 7: ORDER PLACEMENT IN PROGRESS */}
              {checkoutStep === 7 && (
                <div className="py-12 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-amber-500 animate-spin mx-auto"></div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Step 7: Allocating Safe Escrow Safeties...</h3>
                  <p className="text-xs text-gray-400">Locking secure contract tokens. Communicating with weaver cooperatives.</p>
                </div>
              )}

              {/* STEP 8: ORDER CONFIRMATION */}
              {checkoutStep === 8 && (
                <div className="py-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-center mx-auto text-xl text-emerald-400">
                    ✓
                  </div>
                  <h3 className="text-sm font-display font-bold text-white uppercase tracking-wider">Step 8: Booking Confirmation Issued!</h3>
                  <p className="text-xs text-gray-300">Your payments are locked inside dynamic escrow. Traditional weavers have dispatched yarns.</p>
                  <div className="bg-[#0A081C] p-3 rounded-xl border border-purple-500/10 max-w-sm mx-auto text-left text-[11px] space-y-1">
                    <p className="text-gray-400">Merchant: <strong className="text-white">KalaSetu Heritage Pool</strong></p>
                    <p className="text-gray-400">Status: <strong className="text-emerald-400">Active Secures Verified</strong></p>
                    <p className="text-gray-400">Reference: <strong className="text-amber-400">REF-KS-2026</strong></p>
                  </div>
                  <button
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      setActiveTab('orders');
                    }}
                    className="px-6 py-2 bg-[#F8F8FF] hover:bg-neutral-200 text-[#070514] font-bold text-xs rounded-xl"
                  >
                    View My Orders Timeline
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MY ORDERS TAB + TRACKING TIMELINE + FILE COMPLAINT */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-4 bg-[#0E0B25]/80">
              <h2 className="text-sm font-sub font-semibold text-white">📦 Your Ordered Heritage Crafts ({myOrders.length})</h2>
              
              {myOrders.length === 0 ? (
                <div className="text-center py-10 text-xs text-gray-500 font-sub">
                  No orders discovered. Explore the catalogs and purchase unique, verified crafts!
                </div>
              ) : (
                <div className="space-y-4">
                  {myOrders.map((ord) => (
                    <div key={ord.id} className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-xl flex flex-col space-y-3">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-purple-500/5 pb-2">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-purple-400 font-bold">#{ord.id}</span>
                          <h4 className="text-white text-xs font-semibold">{ord.productName}</h4>
                          <p className="text-[10.5px] text-gray-400 font-sub">
                            Artisan: <strong>{ord.artisanName}</strong> | Amount: <strong className="text-amber-500">₹{ord.totalPrice.toLocaleString()}</strong> | Quantity: {ord.quantity}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedTrackingOrder(ord)}
                            className="bg-purple-800/40 hover:bg-purple-700/50 border border-purple-500/20 text-white text-[10.5px] px-3 py-1 rounded-lg font-semibold flex items-center gap-1"
                          >
                            <Truck className="w-3 h-3" /> Track Order
                          </button>
                          
                          <button
                            onClick={() => setComplaintOrder(ord)}
                            className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-400 text-[10.5px] px-3 py-1 rounded-lg font-semibold flex items-center gap-1"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" /> File Complaint
                          </button>
                        </div>
                      </div>

                      {/* Display Mini Timeline Card directly inside */}
                      <div className="p-3 bg-[#070514]/40 rounded-xl space-y-2">
                        <div className="flex justify-between text-[9px] text-gray-400">
                          <span>Current Status: <strong className="text-amber-400">{ord.status}</strong></span>
                          <span>Dated: {new Date(ord.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1.5 h-1 bg-purple-950 rounded-full overflow-hidden">
                          <div
                            className="bg-amber-400 h-full"
                            style={{ width: `${((getStepIndex(ord.status) + 1) / 8) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* TRACKING VISUAL TIMELINE COMPONENT */}
            {selectedTrackingOrder && (
              <div className="fixed inset-0 bg-[#070514]/90 flex items-center justify-center p-4 z-[99999] animate-in fade-in duration-200">
                <div className="bg-[#121028] border border-purple-500/25 rounded-3xl p-6 max-w-lg w-full space-y-4">
                  <div className="flex justify-between items-center border-b border-purple-500/10 pb-3">
                    <div>
                      <span className="text-[9.5px] text-purple-400 uppercase font-black block">Geographical Cargo Tracking</span>
                      <h3 className="text-sm font-sub font-semibold text-white">Order: #{selectedTrackingOrder.id}</h3>
                    </div>
                    <button onClick={() => setSelectedTrackingOrder(null)} className="text-gray-400 hover:text-white">✕</button>
                  </div>

                  <p className="text-xs text-[#F8F8FF] font-semibold">{selectedTrackingOrder.productName}</p>

                  {/* VISUAL TIMELINE PROGRESS CARDS */}
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {trackingSteps.map((step, idx) => {
                      const isActive = getStepIndex(selectedTrackingOrder.status) >= idx;
                      const isCurrent = getStepIndex(selectedTrackingOrder.status) === idx;
                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                            isCurrent
                              ? 'bg-amber-500/15 border-amber-500 text-[#FFD700] ring-1 ring-amber-500/30'
                              : isActive
                              ? 'bg-purple-950/25 border-purple-500/20 text-gray-300'
                              : 'bg-purple-950/5 border-transparent text-gray-600'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              isActive ? 'bg-amber-500 text-purple-950' : 'bg-purple-950 text-gray-500'
                            }`}>
                              {idx + 1}
                            </span>
                            <span className="font-semibold">{step.label}</span>
                          </div>
                          {isActive && <CheckCircle2 className="w-4 h-4 text-amber-500" />}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setSelectedTrackingOrder(null)}
                    className="w-full py-2 bg-purple-950 hover:bg-purple-900 border border-purple-500/10 text-gray-300 text-xs rounded-xl"
                  >
                    Close Tracker
                  </button>
                </div>
              </div>
            )}

            {/* FILE COMPLAINT MODAL FORM */}
            {complaintOrder && (
              <div className="fixed inset-0 bg-[#070514]/90 flex items-center justify-center p-4 z-[99999] animate-in fade-in duration-200">
                <div className="bg-[#121028] border border-purple-500/25 rounded-3xl p-6 max-w-sm w-full space-y-4">
                  <div className="flex justify-between items-center border-b border-purple-500/10 pb-3">
                    <h3 className="text-xs font-sub font-bold text-white flex items-center gap-1.5 uppercase">
                      <AlertTriangle className="w-4 h-4 text-red-400" /> File Trade dispute
                    </h3>
                    <button onClick={() => setComplaintOrder(null)} className="text-gray-400 hover:text-white">✕</button>
                  </div>

                  <div className="bg-purple-950/20 p-2.5 rounded-xl border border-purple-500/5 text-[10.5px]">
                    <p className="text-gray-400">Order Ref: <strong className="text-white">#{complaintOrder.id}</strong></p>
                    <p className="text-gray-400 text-xs">Product: <span className="text-amber-400 font-semibold">{complaintOrder.productName}</span></p>
                  </div>

                  <form onSubmit={handleFileComplaintSubmit} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-semibold">Select Discrepancy Category</label>
                      <select
                        value={complaintCategory}
                        onChange={(e) => setComplaintCategory(e.target.value as any)}
                        className="w-full px-3 py-2 text-xs bg-purple-950/30 border border-purple-500/15 rounded-xl text-white outline-none"
                      >
                        <option className="bg-[#141226]" value="Product Quality">Product Quality (clotting yarn, design mismatch)</option>
                        <option className="bg-[#141226]" value="Fraud">Fraud (claims authenticity without credentials)</option>
                        <option className="bg-[#141226]" value="Delayed Delivery">Delayed Delivery (exceeds delivery contract frames)</option>
                        <option className="bg-[#141226]" value="Wrong Product">Wrong Product received</option>
                        <option className="bg-[#141226]" value="Payment Issue">Payment Issue / Double billing</option>
                        <option className="bg-[#141226]" value="Other">Other Category</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-semibold">Elaborate Grievance details</label>
                      <textarea
                        rows={3}
                        placeholder="Detail exact findings, thread analysis defects or delay factors..."
                        value={complaintText}
                        onChange={(e) => setComplaintText(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-purple-950/30 border border-purple-500/15 rounded-xl text-white outline-none focus:border-red-400"
                        required
                      ></textarea>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setComplaintOrder(null)}
                        className="w-1/2 py-2 bg-purple-950 hover:bg-purple-900 border border-purple-500/10 text-gray-400 text-xs rounded-xl"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="w-1/2 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase rounded-xl"
                      >
                        File Legal Dispute
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TRACK COMPLAINTS TAB */}
        {activeTab === 'complaints' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-4 bg-[#0E0B25]/80">
            <h2 className="text-sm font-sub font-semibold text-white flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-red-400" /> Active Ombudsmen Dispute Tracker
            </h2>
            {myComplaints.length === 0 ? (
              <div className="text-center py-10 text-xs text-gray-500 font-sub">
                No disputes registered. Safe Escrow protections are running smoothly in this sandbox profile.
              </div>
            ) : (
              <div className="space-y-4">
                {myComplaints.map((comp) => (
                  <div key={comp.id} className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-xl space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono text-purple-400 font-semibold block">#{comp.id}</span>
                        <h4 className="text-white text-xs font-semibold">{comp.title}</h4>
                        <p className="text-[10px] text-gray-400">Order ID: #{comp.orderId} | Respondent: {comp.respondentName} ({comp.respondentRole})</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-semibold border ${
                        comp.status === 'Resolved' || comp.status === 'Closed'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                          : 'bg-red-500/10 text-red-400 border-red-500/25 animate-pulse'
                      }`}>
                        {comp.status}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-gray-300 leading-relaxed font-sans">{comp.description}</p>
                    {comp.decisionNotes && (
                      <div className="p-2.5 bg-purple-900/10 border-l border-amber-500 rounded text-[11px] text-amber-300 font-sub">
                        <strong>Ombudsman Resolution:</strong> {comp.decisionNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <AiAssistant role={UserRole.BUYER} userName={user.name} />
    </div>
  );
};
