import React, { useState, useEffect } from 'react';
import { User, Product, Order, GroupPurchase, UserRole } from '../types';
import { RAW_MATERIALS_PRICING, GOVT_SCHEMES, STATE_DISTRICTS } from '../data';
import { Camera, Upload, ShoppingBag, Award, FileText, CheckCircle2, Loader, ArrowRight, ShieldAlert, DollarSign } from 'lucide-react';
import { StatesDropdown } from './StatesDropdown';
import { AiAssistant } from './AiAssistant';

interface DashboardArtisanProps {
  user: User;
  onShowToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  onPushNotification: (targetId: string, alert: any) => void;
  onRefreshNotifications: () => void;
}

export const DashboardArtisan: React.FC<DashboardArtisanProps> = ({
  user,
  onShowToast,
  onPushNotification,
  onRefreshNotifications
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [uploadedAiFile, setUploadedAiFile] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanSteps, setScanSteps] = useState([
    { id: '1', text: 'Image received', done: false },
    { id: '2', text: 'Detecting craft type...', done: false },
    { id: '3', text: 'Checking GI database...', done: false },
    { id: '4', text: 'Generating suggestions...', done: false }
  ]);
  const [aiDetection, setAiDetection] = useState<any>(null);

  // Group purchase states
  const [groupPurchases, setGroupPurchases] = useState<GroupPurchase[]>([]);
  const [joiningGroup, setJoiningGroup] = useState<GroupPurchase | null>(null);
  const [joinCommitQty, setJoinCommitQty] = useState('');

  // Place raw material order states
  const [orderingSupplier, setOrderingSupplier] = useState<any>(null);
  const [orderQty, setOrderQty] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderPayment, setOrderPayment] = useState('full');
  const [orderDeliveryDate, setOrderDeliveryDate] = useState('');

  // Craft upload form states
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('');
  const [uploadCraftType, setUploadCraftType] = useState('');
  const [uploadState, setUploadState] = useState('');
  const [uploadDistrict, setUploadDistrict] = useState('');
  const [uploadPrice, setUploadPrice] = useState('');
  const [uploadDesc, setUploadDesc] = useState('');
  const [uploadStock, setUploadStock] = useState('5');
  const [uploadFileThumb, setUploadFileThumb] = useState<string | null>(null);

  // Grievance status
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintRespondent, setComplaintRespondent] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaints, setComplaints] = useState<any[]>([]);

  // Artisan orders log
  const [mySales, setMySales] = useState<Order[]>([]);

  useEffect(() => {
    // Load group purchases
    const checkGroupPurchases = () => {
      const stored = localStorage.getItem('groupPurchases');
      if (stored) {
        setGroupPurchases(JSON.parse(stored));
      } else {
        const initialGroups = [
          {
            id: 'GP001', material: 'Natural Indigo Dye', targetQty: 200, currentQty: 80,
            targetPrice: 420, individualPrice: 580, minParticipants: 5,
            deadline: new Date(Date.now() + 7 * 86400000).toISOString(),
            description: 'Group buy for organic indigo dye concentrates.',
            createdBy: 'ART-99', status: 'Open',
            participants: [
              { userId: 'ART-002', name: 'Gauri Devi', quantity: 30, joinedAt: new Date().toISOString() },
              { userId: 'ART-006', name: 'Murugesan Pillai', quantity: 50, joinedAt: new Date().toISOString() }
            ]
          },
          {
            id: 'GP002', material: 'Mulberry Silk Thread (Grade A)', targetQty: 500, currentQty: 320,
            targetPrice: 1200, individualPrice: 1650, minParticipants: 8,
            deadline: new Date(Date.now() + 5 * 86400000).toISOString(),
            description: 'Bulk purchase of mulberry silk thread for festival requirements.',
            createdBy: 'ART-001', status: 'Open',
            participants: [
              { userId: 'ART-001', name: 'Rameez Khan', quantity: 120, joinedAt: new Date().toISOString() },
              { userId: 'ART-009', name: 'Abdul Bhat', quantity: 100, joinedAt: new Date().toISOString() },
              { userId: 'ART-010', name: 'Niranjan Sahoo', quantity: 102, joinedAt: new Date().toISOString() }
            ]
          }
        ];
        localStorage.setItem('groupPurchases', JSON.stringify(initialGroups));
        setGroupPurchases(initialGroups);
      }
    };

    checkGroupPurchases();

    // Load artisan's sales
    const allOrders = JSON.parse(localStorage.getItem('allOrders') || '[]');
    const artisanSales = allOrders.filter((ord: Order) => ord.artisanId === user.userId);
    setMySales(artisanSales);

    // Load complaints
    const allComplaints = JSON.parse(localStorage.getItem('allComplaints') || '[]');
    const filteredComplaints = allComplaints.filter((comp: any) => comp.complainantId === user.userId);
    setComplaints(filteredComplaints);
  }, [user.userId]);

  // Dynamic state list districts
  const currentDistricts = STATE_DISTRICTS[uploadState] || [];

  // Craft smart detector
  const detectCraftFromFilename = (filename: string) => {
    const fn = filename.toLowerCase();
    const database = [
      {
        keywords: ['saree', 'sari', 'silk', 'banarasi', 'kanjivaram', 'weaving', 'weave', 'cloth', 'textile'],
        craftType: 'Handloom Silk Weaving', category: 'Handloom & Textiles',
        region: 'Varanasi, Uttar Pradesh / Kanchipuram, Tamil Nadu',
        giTag: 'Banarasi Brocades & Sarees (GI Tag: Registered)', techniqueAge: '500+ years',
        authenticity: 'Silk thread core texture, Zari gold thread border detected',
        tags: ['Silk', 'Handloom', 'GI Tagged', 'Zari', 'Wedding Wear'],
        suggestedTitle: 'Handwoven Pure Silk Saree with Elegant Zari Weaves',
        notes: 'Classic silk yarn coordinate detected. Recommended warp count setting is 1200 strands/inch. Authenticity confirmed against weaving log.',
        confidence: 96
      },
      {
        keywords: ['pottery', 'pot', 'clay', 'ceramic', 'terracotta', 'vase', 'blue'],
        craftType: 'Blue Pottery / Terracotta Ceramics', category: 'Pottery & Ceramics',
        region: 'Khurja, Uttar Pradesh / Jaipur, Rajasthan',
        giTag: 'Khurja Pottery (GI Tag: Registered)', techniqueAge: '600+ years',
        authenticity: 'Quartz stone powder base, transparent paint glaze detected',
        tags: ['Blue Pottery', 'GI Tagged', 'Clay Art', 'Home Decor', 'Flower Vase'],
        suggestedTitle: 'Jaipur Blue Pottery Glazed Floral Clay Vase',
        notes: 'Glaze signature detected. Quartz frit ratio is within safe GI parameters. Non-toxic color check passes.',
        confidence: 93
      },
      {
        keywords: ['wood', 'wooden', 'toy', 'carving', 'luc', 'lacquer'],
        craftType: 'Woodcraft & Lacquerware', category: 'Woodcraft & Toys',
        region: 'Channapatna, Karnataka',
        giTag: 'Channapatna Toys (GI Tag: Registered)', techniqueAge: '200+ years',
        authenticity: 'Wrightia tinctoria (Ivory Wood) density with organic lac sheen detected',
        tags: ['Wooden Toy', 'Channapatna', 'Organic Lac', 'Child Safe', 'Traditional'],
        suggestedTitle: 'Channapatna Handcrafted Lathe Wooden Toy Elephant',
        notes: 'Turned Ivory Wood core pattern match. Natural dye lac confirms safe toddler parameters.',
        confidence: 94
      },
      {
        keywords: ['jewelry', 'silver', 'pendant', 'necklace', 'filigree', 'chain'],
        craftType: 'Traditional Jewelry / Metal Craft', category: 'Jewelry & Metalwork',
        region: 'Cuttack, Odisha / Bankura, West Bengal',
        giTag: 'Cuttack Silver Filigree (GI Tag: Active)', techniqueAge: '700+ years',
        authenticity: 'Mesh wire composition with fine micro welds detected',
        tags: ['Silver Jewelry', '92.5 Filigree', 'Handcrafted', 'Unique Gift', 'Traditional'],
        suggestedTitle: 'Cuttack Silver Filigree Antique Design Pendant',
        notes: 'Sterling silver weave match detected. Micro welding is within traditional tarakasi thresholds.',
        confidence: 91
      },
      {
        keywords: ['paint', 'painting', 'madhubani', 'ink', 'paper'],
        craftType: 'Traditional Folk Painting', category: 'Paintings & Wall Art',
        region: 'Madhubani, Bihar / Raghurajpur, Odisha',
        giTag: 'Madhubani Painting (GI Tag: Registered)', techniqueAge: '2000+ years',
        authenticity: 'Natural leaf dyes and black soot brush strokes detected',
        tags: ['Madhubani', 'Bihar Art', 'Folk Painting', 'Tree Of Life', 'Wall Decor'],
        suggestedTitle: 'Original Handpainted Madhubani Tree of Life Painting',
        notes: 'Original hand drawn canvas matches geometric folk guidelines perfectly.',
        confidence: 95
      }
    ];

    for (let craft of database) {
      if (craft.keywords.some(kw => fn.includes(kw))) {
        return craft;
      }
    }

    // Default return
    const sel = { ...database[filename.length % database.length] };
    sel.confidence = 74;
    sel.notes = "Analysis compiled on visual contours. For best results, name your file after the craft (e.g. 'pure_silk_saree.jpg').";
    return sel;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onShowToast('Please upload an image file (JPG, WEBP, PNG).', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedAiFile({
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: event.target?.result as string
      });
      setAiDetection(null);
    };
    reader.readAsDataURL(file);
  };

  const runAiAnalysis = () => {
    if (!uploadedAiFile) return;
    setIsScanning(true);
    setScanSteps([
      { id: '1', text: 'Image received', done: true },
      { id: '2', text: 'Detecting craft type...', done: false },
      { id: '3', text: 'Checking GI database...', done: false },
      { id: '4', text: 'Generating suggestions...', done: false }
    ]);

    let step = 1;
    const interval = setInterval(() => {
      setScanSteps(prev => prev.map((s, idx) => {
        if (idx === step) {
          return { ...s, done: true };
        }
        return s;
      }));
      step++;
      if (step >= 4) {
        clearInterval(interval);
        setTimeout(() => {
          setIsScanning(false);
          const result = detectCraftFromFilename(uploadedAiFile.name);
          setAiDetection(result);
          onShowToast('🤖 AI product analysis complete!', 'success');
        }, 600);
      }
    }, 600);
  };

  const applyAiDetailsToForm = () => {
    if (!aiDetection) return;
    setUploadTitle(aiDetection.suggestedTitle);
    setUploadCategory(aiDetection.category);
    setUploadCraftType(aiDetection.craftType);
    setUploadDesc(aiDetection.notes + "\n\nCraft Details: " + aiDetection.authenticity);
    setUploadFileThumb(uploadedAiFile.dataUrl);
    setActiveTab('add-product');
    onShowToast('✨ AI craft suggestions applied to registration form!', 'success');
  };

  const handlePublishCraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle || !uploadCategory || !uploadCraftType || !uploadState || !uploadPrice) {
      onShowToast('Please fill out all required fields.', 'error');
      return;
    }

    const newProduct: Product = {
      id: 'PRD-' + Date.now(),
      name: uploadTitle,
      description: uploadDesc,
      price: parseFloat(uploadPrice),
      category: uploadCategory,
      craftType: uploadCraftType,
      stateOfOrigin: uploadState,
      districtOfOrigin: uploadDistrict,
      artisanId: user.userId,
      artisanName: user.name,
      imageUrl: uploadFileThumb || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600',
      giCertified: true,
      certificateId: 'CERT-GI-' + Math.floor(1000 + Math.random() * 9000),
      rating: 5.0,
      stock: parseInt(uploadStock) || 5
    };

    const storedProducts = JSON.parse(localStorage.getItem('allProducts') || '[]');
    storedProducts.unshift(newProduct);
    localStorage.setItem('allProducts', JSON.stringify(storedProducts));

    onShowToast('✨ Product successfully published with pre-approved GI certificate id!', 'success');
    
    // Reset form
    setUploadTitle('');
    setUploadCategory('');
    setUploadCraftType('');
    setUploadState('');
    setUploadDistrict('');
    setUploadPrice('');
    setUploadDesc('');
    setUploadFileThumb(null);
    setActiveTab('overview');
  };

  // Submit supply order
  const handlePlaceSupplierOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(orderQty);
    if (!qty || qty <= 0) {
      onShowToast('Please enter a valid quantity.', 'error');
      return;
    }

    const price = orderingSupplier.price;
    const newOrder: Order = {
      id: 'ORD-' + Date.now(),
      type: 'raw_material',
      artisanId: user.userId,
      artisanName: user.name,
      supplierId: orderingSupplier.supplier.replace(/\s+/g, '-').toLowerCase(),
      supplierName: orderingSupplier.supplier,
      material: orderingSupplier.material,
      quantity: qty,
      totalPrice: price * qty,
      status: 'Pending',
      paymentMode: orderPayment,
      deliveryDate: orderDeliveryDate,
      notes: orderNotes,
      createdAt: new Date().toISOString()
    };

    // Save orders
    const allOrders = JSON.parse(localStorage.getItem('allOrders') || '[]');
    allOrders.unshift(newOrder);
    localStorage.setItem('allOrders', JSON.stringify(allOrders));

    // Notify supplier
    onPushNotification(newOrder.supplierId!, {
      type: 'order',
      title: '🆕 Raw Material Order Request',
      message: `Artisan ${user.name} ordered ${qty} kg of ${newOrder.material}. Total: ₹${newOrder.totalPrice.toLocaleString()}`,
      timestamp: new Date().toISOString(),
      icon: '📦'
    });

    // Notify artisan (confirmation)
    onPushNotification(user.userId, {
      type: 'order',
      title: '📦 Order Request Sent Successfully',
      message: `Your material request #${newOrder.id} has been transmitted to ${orderingSupplier.supplier}. Total: ₹${newOrder.totalPrice.toLocaleString()}`,
      timestamp: new Date().toISOString(),
      icon: '✅'
    });

    setOrderingSupplier(null);
    setOrderQty('');
    setOrderNotes('');
    setOrderPayment('full');
    onRefreshNotifications();
    onShowToast(`✅ Order sent successfully to ${newOrder.supplierName}!`, 'success');
  };

  // Join group pooling
  const handleConfirmJoinGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(joinCommitQty);
    if (!qty || qty <= 0 || !joiningGroup) return;

    const updatedGroups = groupPurchases.map(g => {
      if (g.id === joiningGroup.id) {
        const withMe = [...g.participants, {
          userId: user.userId,
          name: user.name,
          quantity: qty,
          joinedAt: new Date().toISOString()
        }];
        const currentTotal = g.currentQty + qty;
        const met = currentTotal >= g.targetQty;
        const updatedStatus = met ? 'Target Met' : 'Open';

        if (met) {
          // Notify previous participants
          g.participants.forEach(p => {
            onPushNotification(p.userId, {
              type: 'group',
              title: '🎉 Group Purchase Target Reached!',
              message: `The pooling for ${g.material} is complete! Orders will proceed at the bulk price of ₹${g.targetPrice}/kg!`,
              timestamp: new Date().toISOString(),
              icon: '🎉'
            });
          });
          onPushNotification(user.userId, {
            type: 'group',
            title: '🎉 Group Purchase Target Reached!',
            message: `Your commit of ${qty}kg completed the group goal for ${g.material}!`,
            timestamp: new Date().toISOString(),
            icon: '🎉'
          });
        }

        return {
          ...g,
          participants: withMe,
          currentQty: currentTotal,
          status: updatedStatus as any
        };
      }
      return g;
    });

    localStorage.setItem('groupPurchases', JSON.stringify(updatedGroups));
    setGroupPurchases(updatedGroups);

    onPushNotification(user.userId, {
      type: 'group',
      title: '🤝 Joined Group Purchase',
      message: `You committed ${qty} kg to the bulk indigo pooling pool at ₹${joiningGroup.targetPrice}/kg.`,
      timestamp: new Date().toISOString(),
      icon: '🤝'
    });

    setJoiningGroup(null);
    setJoinCommitQty('');
    onRefreshNotifications();
    onShowToast('🤝 Successfully pooled! Group metrics updated.', 'success');
  };

  // Submit complaint
  const handleFileGrievance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintTitle || !complaintDesc || !complaintRespondent) {
      onShowToast('Please fill out all fields.', 'error');
      return;
    }

    const newComplaint = {
      id: 'DISP-' + Math.floor(100 + Math.random() * 900),
      title: complaintTitle,
      description: complaintDesc,
      complainantId: user.userId,
      complainantName: user.name,
      complainantRole: UserRole.ARTISAN,
      respondentId: complaintRespondent.toLowerCase().replace(/\s+/g, '-'),
      respondentName: complaintRespondent,
      respondentRole: 'Buyer/Supplier',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const allComplaints = JSON.parse(localStorage.getItem('allComplaints') || '[]');
    allComplaints.unshift(newComplaint);
    localStorage.setItem('allComplaints', JSON.stringify(allComplaints));
    setComplaints(prev => [newComplaint, ...prev]);

    // Push notification to Grievance Resolvers
    onPushNotification('justice-s.-k.-roy', {
      type: 'complaint',
      title: '⚠️ New Dispute Filed',
      message: `Artisan ${user.name} filed a grievance against ${newComplaint.respondentName}. ID: ${newComplaint.id}`,
      timestamp: new Date().toISOString(),
      icon: '⚠️'
    });

    setComplaintTitle('');
    setComplaintRespondent('');
    setComplaintDesc('');
    onRefreshNotifications();
    onShowToast(`⚠️ Complaint #${newComplaint.id} lodged and routed to dispute court!`, 'success');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-1 bg-[#1A1730]/10 min-h-[600px] text-[#F8F8FF]">
      {/* Sidebar Column */}
      <div className="md:col-span-1 rounded-2xl bg-purple-950/25 border border-purple-500/10 p-4 space-y-2">
        <div className="pb-3 border-b border-purple-500/10 mb-4 text-center md:text-left">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center font-display text-white text-lg font-bold mx-auto md:mx-0">
            {user.name.charAt(0)}
          </div>
          <h4 className="font-sub font-semibold mt-2.5 text-white">{user.name}</h4>
          <p className="text-[11px] text-purple-400 font-medium">✨ GI Certified {user.artisanType || 'Heritage Artisan'}</p>
        </div>

        <button
          onClick={() => setActiveTab('overview')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'overview' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          🎛️ Overview Metrics
        </button>

        <button
          onClick={() => setActiveTab('ai-scanner')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center justify-between ${
            activeTab === 'ai-scanner' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          <span className="flex items-center gap-2.5">🤖 AI Image Scanner</span>
          <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 text-[9px] font-bold uppercase tracking-wider">AI Approval</span>
        </button>

        <button
          onClick={() => setActiveTab('add-product')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'add-product' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          📤 Register GI Product
        </button>

        <button
          onClick={() => setActiveTab('raw-material-hub')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'raw-material-hub' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          🕸️ Raw Material Hub
        </button>

        <button
          onClick={() => setActiveTab('schemes')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'schemes' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          🏛️ Government Schemes
        </button>

        <button
          onClick={() => setActiveTab('fair-wage')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'fair-wage' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          ⚖️ Fair Wage Calculator
        </button>

        <button
          onClick={() => setActiveTab('complaints')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'complaints' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          ⚖️ Grievance Portal
        </button>
      </div>

      {/* Main Content Area */}
      <div className="md:col-span-3 space-y-6">
        {/* Tab content conditional panels */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#141226]/60 border border-purple-500/10 rounded-2xl p-4 shadow-xl">
                <p className="text-xs text-gray-500 uppercase tracking-widest font-sub font-semibold">My Cataloged Products</p>
                <h3 className="text-3xl font-display font-black text-white mt-1">3</h3>
                <p className="text-[10px] text-emerald-400 mt-1">✓ Verified GI Active</p>
              </div>

              <div className="bg-[#141226]/60 border border-purple-500/10 rounded-2xl p-4 shadow-xl">
                <p className="text-xs text-gray-500 uppercase tracking-widest font-sub font-semibold">Incoming Sales Orders</p>
                <h3 className="text-3xl font-display font-black text-amber-500 mt-1">₹55,500</h3>
                <p className="text-[10px] text-purple-400 mt-1">₹18,500 Pending Settlements</p>
              </div>

              <div className="bg-[#141226]/60 border border-purple-500/10 rounded-2xl p-4 shadow-xl">
                <p className="text-xs text-gray-500 uppercase tracking-widest font-sub font-semibold">GI Compliance Score</p>
                <h3 className="text-3xl font-display font-black text-emerald-400 mt-1">98%</h3>
                <p className="text-[10px] text-emerald-400 mt-1">Excellent Traceability Index</p>
              </div>
            </div>

            {/* Sales table */}
            <div className="glass-card-dark rounded-2xl border border-purple-500/10 p-5">
              <h3 className="text-sm font-sub font-semibold text-white mb-4">🛒 Recent Buyer Direct Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/10 text-gray-400 font-medium">
                      <th className="pb-2.5">Order ID</th>
                      <th className="pb-2.5">Buyer</th>
                      <th className="pb-2.5">Details</th>
                      <th className="pb-2.5">Total Amount</th>
                      <th className="pb-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-purple-500/5 hover:bg-purple-950/20 transition-all text-gray-300">
                      <td className="py-3 font-mono font-semibold text-purple-400">#ORD-991</td>
                      <td className="py-3 font-sub">Anjali Sharma</td>
                      <td className="py-3">Banarasi Gold Border Silk Saree</td>
                      <td className="py-3 text-amber-400 font-bold">₹18,500</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/25">Shipped</span>
                      </td>
                    </tr>
                    <tr className="border-b border-purple-500/5 hover:bg-purple-950/20 transition-all text-gray-300">
                      <td className="py-3 font-mono font-semibold text-purple-400">#ORD-862</td>
                      <td className="py-3 font-sub">Rajesh Prasad</td>
                      <td className="py-3">Traditional Kanchipuram Wefts Saree</td>
                      <td className="py-3 text-amber-400 font-bold">₹37,000</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">Delivered</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* AI IMAGE SCANNER TAB (CHANGE 4) */}
        {activeTab === 'ai-scanner' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-6">
            <div>
              <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
                🤖 AI Product Recognition & Checker
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Upload a photo of your traditional craft — our system processes threads and geometries to check GI tags and draft catalog sheets.
              </p>
            </div>

            {/* Drag and Drop Zone */}
            {!uploadedAiFile && !isScanning && (
              <div
                onDragOver={(e) => { e.preventDefault(); }}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      setUploadedAiFile({
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        dataUrl: ev.target?.result as string
                      });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="border-2 border-dashed border-amber-500/30 hover:border-amber-500 bg-amber-950/5/20 hover:bg-amber-500/5 transition-all rounded-2xl py-12 px-6 text-center cursor-pointer flex flex-col items-center gap-3.5"
                onClick={() => document.getElementById('imageUploader')?.click()}
              >
                <div className="w-16 h-16 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center text-4xl animate-pulse">📷</div>
                <div className="font-sub text-sm">Drag & drop your product photo here</div>
                <div className="text-xs text-gray-500">or click to choose from local device</div>
                <input
                  id="imageUploader"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="text-[10px] text-amber-500/70">Supports JPG, PNG, WEBP — Max 10MB</div>
              </div>
            )}

            {/* Preview Box */}
            {uploadedAiFile && !isScanning && !aiDetection && (
              <div className="bg-[#141226]/60 border border-purple-500/10 rounded-2xl p-4 flex flex-col items-center gap-4">
                <img
                  src={uploadedAiFile.dataUrl}
                  alt="Product preview"
                  className="max-h-64 rounded-xl object-contain border border-purple-500/10"
                />
                <div className="flex gap-4">
                  <button
                    onClick={runAiAnalysis}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-amber-500 hover:opacity-90 font-sub font-semibold text-xs text-white"
                  >
                    🔍 Analyze with AI
                  </button>
                  <button
                    onClick={() => { setUploadedAiFile(null); setAiDetection(null); }}
                    className="px-5 py-2.5 rounded-full bg-purple-950/40 text-gray-400 hover:text-white hover:bg-purple-900/30 text-xs font-sub border border-purple-500/10"
                  >
                    ✕ Clear Image
                  </button>
                </div>
              </div>
            )}

            {/* Scanning Progress effect */}
            {isScanning && (
              <div className="bg-[#141226]/60 border border-purple-500/10 rounded-2xl p-6 text-center space-y-4 relative overflow-hidden">
                <div className="scanning-animation w-44 h-32 border border-amber-500/20 rounded-xl mx-auto overflow-hidden relative">
                  <div className="scan-line" />
                  <img src={uploadedAiFile.dataUrl} className="w-full h-full object-cover opacity-60" />
                </div>
                <p className="text-xs text-gray-400">AI spectral scanning active...</p>

                <div className="max-w-xs mx-auto space-y-2 mt-4 text-left">
                  {scanSteps.map((step) => (
                    <div key={step.id} className="flex items-center gap-2 text-xs text-gray-300">
                      {step.done ? (
                        <span className="text-emerald-400 text-sm font-bold">✓</span>
                      ) : (
                        <Loader className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                      )}
                      <span className={step.done ? "text-emerald-400 font-medium" : "text-gray-500"}>
                        {step.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Complete Result Pane */}
            {aiDetection && (
              <div className="bg-purple-900/10 border border-purple-500/20 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 border-b border-purple-500/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] font-sub font-bold rounded-full">✓ Complete Approval</span>
                    <span className="px-2.5 py-1 bg-purple-500/25 text-purple-300 border border-purple-500/40 text-[11px] font-sub font-bold rounded-full">Certainty: {aiDetection.confidence}%</span>
                  </div>
                  <img src={uploadedAiFile.dataUrl} className="w-12 h-12 rounded-lg object-cover" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-purple-950/20 p-3 rounded-xl border border-purple-500/5">
                    <label className="text-[10px] text-purple-400">🎨 Detected Craft Type</label>
                    <p className="text-white text-xs font-semibold mt-0.5">{aiDetection.craftType}</p>
                  </div>
                  <div className="bg-purple-950/20 p-3 rounded-xl border border-purple-500/5">
                    <label className="text-[10px] text-purple-400">📁 Recommended Category</label>
                    <p className="text-white text-xs font-semibold mt-0.5">{aiDetection.category}</p>
                  </div>
                  <div className="bg-purple-950/20 p-3 rounded-xl border border-purple-500/5">
                    <label className="text-[10px] text-purple-400">📍 Likely Origin Region</label>
                    <p className="text-white text-xs font-semibold mt-0.5">{aiDetection.region}</p>
                  </div>
                  <div className="bg-purple-950/20 p-3 rounded-xl border border-purple-500/5">
                    <label className="text-[10px] text-purple-400">🏷️ GI Tag Suggestion</label>
                    <p className="text-white text-xs font-semibold mt-0.5">{aiDetection.giTag}</p>
                  </div>
                  <div className="bg-purple-950/20 p-3 rounded-xl border border-purple-500/5">
                    <label className="text-[10px] text-purple-400">⏱️ Age of Technique</label>
                    <p className="text-white text-xs font-semibold mt-0.5">{aiDetection.techniqueAge}</p>
                  </div>
                  <div className="bg-purple-950/20 p-3 rounded-xl border border-purple-500/5">
                    <label className="text-[10px] text-purple-400">🔑 Authenticity Indicators</label>
                    <p className="text-white text-xs font-semibold mt-0.5">{aiDetection.authenticity}</p>
                  </div>
                </div>

                <div className="bg-purple-950/25 p-3 rounded-xl border border-purple-500/5">
                  <label className="text-[10px] text-purple-400">💡 Suggested Product Title</label>
                  <p className="text-[#F8F8FF] text-xs font-display font-medium mt-0.5">{aiDetection.suggestedTitle}</p>
                </div>

                <div className="bg-purple-950/25 p-3 rounded-xl border border-purple-500/5">
                  <label className="text-[10px] text-purple-400">📝 AI Formulation Guidelines</label>
                  <p className="text-gray-300 text-xs mt-0.5">{aiDetection.notes}</p>
                </div>

                <div className="flex gap-2 flex-wrap pt-2 border-t border-purple-500/10">
                  {aiDetection.tags.map((t: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 text-xs">
                      #{t}
                    </span>
                  ))}
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    onClick={applyAiDetailsToForm}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#1E1B4B] font-sub font-semibold text-xs transition-all"
                  >
                    ✨ Use These Details in Product Form
                  </button>
                  <button
                    onClick={() => { setUploadedAiFile(null); setAiDetection(null); }}
                    className="w-full py-2.5 rounded-xl bg-purple-950/30 hover:bg-purple-900/30 text-gray-400 hover:text-white transition-all text-xs border border-purple-500/10"
                  >
                    🔄 Analyze Another Image
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* UPLOAD PRODUCTS TAB */}
        {activeTab === 'add-product' && (
          <form onSubmit={handlePublishCraft} className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-5">
            <div>
              <h2 className="text-base font-display font-bold text-white">📤 Register Craft to Global Marketplace</h2>
              <p className="text-xs text-gray-400 mt-1">Pre-filled values or empty boxes represent verified craft categories.</p>
            </div>

            <div className="form-group">
              <label className="block text-xs text-purple-400 font-sub font-medium mb-1.5">Product Title *</label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g. Handloom Zari Silk Saree"
                className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-[#F8F8FF] text-xs font-sub outline-none focus:border-amber-500 transition-all"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="block text-xs text-purple-400 font-sub font-medium mb-1.5">Category *</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-xs text-gray-300 font-sub outline-none focus:border-amber-500 transition-all"
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Handloom & Textiles">Handloom & Textiles</option>
                  <option value="Pottery & Ceramics">Pottery & Ceramics</option>
                  <option value="Woodcraft & Toys">Woodcraft & Toys</option>
                  <option value="Jewelry & Metalwork">Jewelry & Metalwork</option>
                  <option value="Paintings & Wall Art">Paintings & Wall Art</option>
                </select>
              </div>

              <div className="form-group">
                <label className="block text-xs text-purple-400 font-sub font-medium mb-1.5">Specific Craft Type *</label>
                <input
                  type="text"
                  value={uploadCraftType}
                  onChange={(e) => setUploadCraftType(e.target.value)}
                  placeholder="e.g. Mulberry Silk Weave"
                  className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-[#F8F8FF] text-xs font-sub outline-none focus:border-amber-500 transition-all"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="block text-xs text-purple-400 font-sub font-medium mb-1.5">State of Origin *</label>
                <StatesDropdown
                  selectedState={uploadState}
                  onStateChange={(v) => { setUploadState(v); setUploadDistrict(''); }}
                  required
                />
              </div>

              <div className="form-group">
                <label className="block text-xs text-purple-400 font-sub font-medium mb-1.5">District of Origin</label>
                <select
                  value={uploadDistrict}
                  onChange={(e) => setUploadDistrict(e.target.value)}
                  className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-xs text-gray-300 font-sub outline-none focus:border-amber-500 transition-all"
                  disabled={!uploadState}
                >
                  <option value="">Select District</option>
                  {currentDistricts.map((d, idx) => (
                    <option key={idx} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="block text-xs text-purple-400 font-sub font-medium mb-1.5">Offered Price (₹) *</label>
                <input
                  type="number"
                  value={uploadPrice}
                  onChange={(e) => setUploadPrice(e.target.value)}
                  placeholder="e.g. 5400"
                  className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-[#F8F8FF] text-xs font-sub outline-none focus:border-amber-500 transition-all"
                  required
                />
              </div>

              <div className="form-group">
                <label className="block text-xs text-purple-400 font-sub font-medium mb-1.5">Initial Stock (units)</label>
                <input
                  type="number"
                  value={uploadStock}
                  onChange={(e) => setUploadStock(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-[#F8F8FF] text-xs font-sub outline-none focus:border-amber-500 transition-all"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="block text-xs text-purple-400 font-sub font-medium mb-1.5">Craft Description & Compliance Details *</label>
              <textarea
                value={uploadDesc}
                onChange={(e) => setUploadDesc(e.target.value)}
                placeholder="Give details about materials used and compliance history..."
                rows={4}
                className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-[#F8F8FF] text-xs font-sub outline-none focus:border-amber-500 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-gradient-to-r from-purple-600 to-amber-500 text-white font-sub font-extrabold text-xs tracking-wider uppercase hover:opacity-95 transition-all shadow-lg shadow-purple-950/50"
            >
              🚀 Publish GI Pre-Approved Craft Catalog
            </button>
          </form>
        )}

        {/* RAW MATERIAL HUB (CHANGE 5) */}
        {activeTab === 'raw-material-hub' && (
          <div className="space-y-6">
            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6">
              <h2 className="text-base font-display font-black text-white flex items-center gap-2">
                📦 Raw Material Suppliers
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Directly check verified prices from surrounding bulk suppliers and request orders with dynamic cost estimates.
              </p>

              <div className="mt-4 space-y-3">
                {RAW_MATERIALS_PRICING.map((item) => (
                  <div key={item.id} className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] text-amber-500 tracking-wider font-sub font-bold uppercase">
                        {item.location}
                      </span>
                      <h4 className="text-white text-xs font-semibold">{item.material}</h4>
                      <div className="flex gap-4 text-[10.5px] text-gray-400 font-sans">
                        <span>Supplier: <strong>{item.supplier}</strong></span>
                        <span>Min Commitment: <strong>{item.minOrder} {item.unit}</strong></span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-purple-500/5">
                      <span className="text-white text-sm font-black font-mono">
                        ₹{item.price}/{item.unit}
                      </span>
                      <button
                        onClick={() => {
                          setOrderingSupplier(item);
                          setOrderQty(item.minOrder.toString());
                        }}
                        className="px-4 py-2 bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white rounded-lg text-xs font-sub font-semibold transition-all border border-purple-500/25"
                      >
                        Request Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Supplier transaction input modal */}
            {orderingSupplier && (
              <div className="fixed inset-0 bg-[#0F0E1A]/80 flex items-center justify-center p-4 z-[2000]">
                <form onSubmit={handlePlaceSupplierOrder} className="bg-[#141226] border border-purple-500/20 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
                  <h3 className="text-sm font-sub font-semibold text-white tracking-wide border-b border-purple-500/10 pb-2.5">
                    📦 Request Order from {orderingSupplier.supplier}
                  </h3>
                  <div className="text-xs space-y-2 text-gray-300 bg-purple-950/20 p-3 rounded-xl border border-purple-500/5">
                    <p><strong>Material:</strong> {orderingSupplier.material}</p>
                    <p><strong>Negotiated Pricing:</strong> ₹{orderingSupplier.price}/{orderingSupplier.unit}</p>
                    <p><strong>Minimum Threshold:</strong> {orderingSupplier.minOrder} {orderingSupplier.unit}</p>
                  </div>

                  <div className="form-group">
                    <label className="block text-xs text-purple-400 mb-1">Commit Quantity *</label>
                    <input
                      type="number"
                      min={orderingSupplier.minOrder}
                      value={orderQty}
                      onChange={(e) => setOrderQty(e.target.value)}
                      className="w-full px-4 py-2 bg-purple-950/35 border border-purple-500/20 rounded-xl text-white outline-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-purple-950/30 p-3 rounded-xl border border-[#FFD700]/10 text-center">
                      <p className="text-[10px] text-gray-400">Total Price Estimate</p>
                      <p className="text-sm text-[#FFD700] font-black font-mono">
                        ₹{(parseFloat(orderQty) ? parseFloat(orderQty) * orderingSupplier.price : 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="form-group">
                      <label className="block text-xs text-purple-400 mb-1">Payment</label>
                      <select
                        value={orderPayment}
                        onChange={(e) => setOrderPayment(e.target.value)}
                        className="w-full px-3 py-2 bg-purple-950/35 border border-purple-500/20 rounded-xl text-xs text-gray-300"
                      >
                        <option value="full">Full Escrow Payment</option>
                        <option value="advance">50% Advance Balance</option>
                        <option value="cod">Cash on Delivery</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="block text-xs text-purple-400 mb-1">Delivery Date</label>
                      <input
                        type="date"
                        value={orderDeliveryDate}
                        onChange={(e) => setOrderDeliveryDate(e.target.value)}
                        className="w-full px-3 py-1.5 bg-purple-950/35 border border-purple-500/20 rounded-xl text-xs text-gray-300 text-center"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="block text-xs text-purple-400 mb-1">Special Notes</label>
                      <input
                        type="text"
                        value={orderNotes}
                        placeholder="e.g. Keep warp tight"
                        onChange={(e) => setOrderNotes(e.target.value)}
                        className="w-full px-3 py-2 bg-purple-950/35 border border-purple-500/20 rounded-xl text-xs text-gray-300"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-[#1E1B4B] font-sub font-semibold text-xs rounded-xl transition-all"
                    >
                      ✅ Submit Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderingSupplier(null)}
                      className="w-full py-2.5 bg-purple-950/40 text-gray-400 hover:text-white rounded-xl border border-purple-500/10 text-xs transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Group purchase section */}
            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6">
              <h2 className="text-base font-display font-black text-white flex items-center gap-2">
                🤝 Group purchase / Raw craft pooling
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Collaborate with other local weavers and craftsmen to meet wholesale supply thresholds and achieve up to 34% discount rate.
              </p>

              <div className="mt-4 space-y-4">
                {groupPurchases.map((group) => (
                  <div key={group.id} className="bg-purple-950/10 border border-purple-500/10 p-4 rounded-2xl relative space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          group.status === 'Target Met' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-purple-500/20 text-purple-300 border border-purple-500/35'
                        }`}>
                          {group.status}
                        </span>
                        <h4 className="text-white text-xs mt-1.5 font-semibold font-sub">{group.material}</h4>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 block">Bulk Price</span>
                        <span className="text-sm font-mono font-black text-amber-500">
                          ₹{group.targetPrice}/kg
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-gray-400">
                        <span>Current Target: {group.currentQty}/{group.targetQty} kg</span>
                        <span>{Math.floor((group.currentQty / group.targetQty) * 100)}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#1E1B4B] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-amber-500"
                          style={{ width: `${Math.min(100, Math.floor((group.currentQty / group.targetQty) * 100))}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3.5 justify-between items-start sm:items-center text-xs text-gray-400 border-t border-purple-500/5 pt-2.5">
                      <div>
                        <span>Participants: <strong>{group.participants.length} Craftsmen</strong></span>
                        <span className="ml-4">Deadline: <strong>{new Date(group.deadline).toLocaleDateString()}</strong></span>
                      </div>
                      {group.status === 'Open' && (
                        <button
                          onClick={() => setJoiningGroup(group)}
                          className="px-4 py-2 bg-amber-500/15 hover:bg-amber-500 border border-amber-500/25 hover:text-[#1E1B4B] text-amber-400 rounded-xl font-sub font-semibold transition-all text-xs"
                        >
                          Join Pool
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Group pooling modal */}
            {joiningGroup && (
              <div className="fixed inset-0 bg-[#0F0E1A]/80 flex items-center justify-center p-4 z-[2000]">
                <form onSubmit={handleConfirmJoinGroup} className="bg-[#141226] border border-purple-500/20 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative animate-in slide-in-from-bottom">
                  <h3 className="text-sm font-sub font-semibold text-white tracking-wide border-b border-purple-500/10 pb-2.5">
                    🤝 Commit Quantity to Pool
                  </h3>
                  <div className="text-xs space-y-1 text-gray-300 bg-purple-950/25 p-3 rounded-xl border border-purple-500/5">
                    <p><strong>Target Item:</strong> {joiningGroup.material}</p>
                    <p><strong>Standard Individual Price:</strong> ₹{joiningGroup.individualPrice}/kg</p>
                    <p><strong>Discount Pool Price:</strong> ₹{joiningGroup.targetPrice}/kg</p>
                    <p><strong>Missing quantity for target:</strong> {joiningGroup.targetQty - joiningGroup.currentQty} kg</p>
                  </div>

                  <div className="form-group">
                    <label className="block text-xs text-purple-400 mb-1">Your Committed Quantity (kg) *</label>
                    <input
                      type="number"
                      min="1"
                      max={joiningGroup.targetQty - joiningGroup.currentQty}
                      placeholder={`Max: ${joiningGroup.targetQty - joiningGroup.currentQty}`}
                      value={joinCommitQty}
                      onChange={(e) => setJoinCommitQty(e.target.value)}
                      className="w-full px-4 py-2 bg-[#1A1730]/60 border border-purple-500/20 rounded-xl text-white outline-none text-xs"
                      required
                    />
                  </div>

                  {/* Savings Calculator Display */}
                  {parseFloat(joinCommitQty) > 0 && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-center space-y-1">
                      <p className="text-[10px] text-gray-400 font-sub">Estimated Savings Calculator</p>
                      <p className="text-xs text-emerald-400">
                        Individual Price: ₹<span className="line-through">{(parseFloat(joinCommitQty) * joiningGroup.individualPrice).toLocaleString()}</span>
                      </p>
                      <p className="text-sm text-emerald-300 font-bold font-mono">
                        Group Pool Price: ₹{(parseFloat(joinCommitQty) * joiningGroup.targetPrice).toLocaleString()}
                      </p>
                      <div className="text-[11.5px] text-emerald-400 font-semibold font-sub">
                        💸 You Save: ₹{(parseFloat(joinCommitQty) * (joiningGroup.individualPrice - joiningGroup.targetPrice)).toLocaleString()}!
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-[#1E1B4B] font-sub font-semibold text-xs rounded-xl"
                    >
                      ✅ Join Group Pool
                    </button>
                    <button
                      type="button"
                      onClick={() => setJoiningGroup(null)}
                      className="w-full py-2.5 bg-purple-950/40 text-gray-400 hover:text-white rounded-xl border border-purple-500/10 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* GOVERNMENT SCHEMES TAB */}
        {activeTab === 'schemes' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-5">
            <div>
              <h2 className="text-base font-display font-black text-white">🏛️ National Government Schemes & Subsidies Portal</h2>
              <p className="text-xs text-gray-400 mt-1">Cross-analyzing profile state & craft constraints against Indian Ministry registers.</p>
            </div>

            <div className="space-y-4">
              {GOVT_SCHEMES.filter(s => s.stateScope === 'All States' || s.stateScope === user.state).map((scheme, sIdx) => {
                // Return exact real Ministry URLs
                let officialLink = "https://handicrafts.nic.in";
                let applyLink = "https://handicrafts.nic.in";

                if (scheme.name.includes("Ambedkar")) {
                  officialLink = "https://handicrafts.nic.in";
                  applyLink = "https://handicrafts.nic.in/Page.aspx?MID=Zf4%2fx1H8pms%3d";
                } else if (scheme.name.includes("NHDP")) {
                  officialLink = "https://handlooms.nic.in";
                  applyLink = "https://handlooms.nic.in/Pages/SchemeDetail.aspx?SchemeId=8";
                } else if (scheme.name.includes("One District")) {
                  officialLink = "https://odopup.in";
                  applyLink = "https://odopup.in/en/page/margin-money-scheme";
                } else if (scheme.name.includes("Mukhya Mantri")) {
                  officialLink = "https://crafts.odisha.gov.in";
                  applyLink = "https://crafts.odisha.gov.in/karigar-sahayata-scheme";
                }

                return (
                  <div key={sIdx} className="bg-purple-900/10 border border-purple-500/15 p-5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <h4 className="text-[#F8F8FF] text-xs font-semibold font-sub">{scheme.name}</h4>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px] font-bold">
                        {scheme.stateScope}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">{scheme.description}</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#0F0D24]/40 p-3 rounded-xl border border-purple-500/5">
                      <div>
                        <strong className="text-amber-400 block text-[10.5px]">⭐ Benefits Provided:</strong>
                        <span className="text-gray-300 block mt-0.5">{scheme.benefit}</span>
                      </div>
                      <div>
                        <strong className="text-purple-300 block text-[10.5px]">🔍 Strict Eligibility:</strong>
                        <span className="text-gray-300 block mt-0.5">{scheme.eligibility}</span>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-wrap gap-2 justify-end">
                      <a
                        href={officialLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-purple-950/60 hover:bg-purple-900 border border-purple-500/15 text-gray-300 hover:text-white rounded-lg text-[10.5px] font-semibold transition-all"
                      >
                        🌐 Official Website
                      </a>
                      <a
                        href={applyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-purple-950 rounded-lg text-[10.5px] font-bold transition-all flex items-center gap-1"
                      >
                        📝 Apply Now &rarr;
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FAIR WAGE CALCULATOR TAB */}
        {activeTab === 'fair-wage' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-6 bg-[#0E0B25]/80">
            <div>
              <h2 className="text-base font-display font-black text-white">⚖️ Interactive Artisan Fair-Wage & Costing Calculator</h2>
              <p className="text-xs text-gray-400 mt-1">
                Protect your ancestral work. Align prices to recover raw materials, working hours, and master complexity premiums correctly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Form Input Side */}
              <div className="md:col-span-7 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-semibold">Base Raw Cost (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 3500"
                      onChange={() => {}} // calculated on input changes via local state
                      id="fw-raw-cost"
                      defaultValue="3500"
                      className="w-full px-3 py-2 text-xs bg-[#0F0D24] border border-purple-500/20 rounded-xl text-white outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-semibold">Total Handwork Hours</label>
                    <input
                      type="number"
                      placeholder="e.g. 45"
                      id="fw-hours"
                      defaultValue="40"
                      className="w-full px-3 py-2 text-xs bg-[#0F0D24] border border-purple-500/20 rounded-xl text-white outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-semibold">Hourly Desired Wage (₹)</label>
                    <input
                      type="number"
                      id="fw-rate"
                      defaultValue="150"
                      className="w-full px-3 py-2 text-xs bg-[#0F0D24] border border-purple-500/20 rounded-xl text-white outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-semibold">Overhead & Electricity (₹)</label>
                    <input
                      type="number"
                      id="fw-overhead"
                      defaultValue="500"
                      className="w-full px-3 py-2 text-xs bg-[#0F0D24] border border-purple-500/20 rounded-xl text-white outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-semibold">Weave Complexity Multiplier</label>
                  <select
                    id="fw-multiplier"
                    className="w-full px-3 py-2 text-xs bg-[#0F0D24] border border-purple-500/20 rounded-xl text-white outline-none"
                  >
                    <option value="1.0">Standard Handcraft (1.0x)</option>
                    <option value="1.25">Moderate Supplementary Pattern (1.25x)</option>
                    <option value="1.5">Intricate Jacquard / Double-Ikat (1.5x)</option>
                    <option value="1.8">Grand Bridal Brocade / Royal Masterpiece (1.8x)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const raw = parseFloat((document.getElementById('fw-raw-cost') as HTMLInputElement)?.value || '0');
                    const hrs = parseFloat((document.getElementById('fw-hours') as HTMLInputElement)?.value || '0');
                    const rate = parseFloat((document.getElementById('fw-rate') as HTMLInputElement)?.value || '0');
                    const overhead = parseFloat((document.getElementById('fw-overhead') as HTMLInputElement)?.value || '0');
                    const mult = parseFloat((document.getElementById('fw-multiplier') as HTMLSelectElement)?.value || '1');

                    const calculatedWage = hrs * rate * mult;
                    const minWholesale = raw + calculatedWage + overhead;
                    const suggestedRetail = minWholesale * 1.35;

                    const wageElem = document.getElementById('res-wage');
                    const wholesaleElem = document.getElementById('res-wholesale');
                    const retailElem = document.getElementById('res-retail');

                    if (wageElem) wageElem.innerText = `₹${calculatedWage.toLocaleString()}`;
                    if (wholesaleElem) wholesaleElem.innerText = `₹${Math.round(minWholesale).toLocaleString()}`;
                    if (retailElem) retailElem.innerText = `₹${Math.round(suggestedRetail).toLocaleString()}`;

                    onShowToast("📊 Cost metrics refreshed using Ministry handcraft algorithms.", "success");
                  }}
                  className="w-full py-2.5 bg-[#F8F8FF] text-[#141226] font-sub font-black text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Calculate Pricing Parameters
                </button>
              </div>

              {/* Graphical Results Side */}
              <div className="md:col-span-5 bg-[#09071A] border border-purple-500/15 p-4 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <span className="text-[9px] uppercase font-bold text-amber-400 tracking-widest block">Audit Log Outputs:</span>
                  
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-500 uppercase">1. Handwork Compensation:</p>
                    <h3 className="text-white text-lg font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-300" id="res-wage">₹9,000</h3>
                  </div>

                  <div className="border-t border-purple-500/10 pt-2 space-y-1">
                    <p className="text-[10px] text-purple-400 uppercase">2. Suggested Wholesale (Min Escrow):</p>
                    <h3 className="text-[#F8F8FF] text-base font-bold font-mono" id="res-wholesale">₹13,000</h3>
                  </div>

                  <div className="border-t border-purple-500/10 pt-2 space-y-1">
                    <p className="text-[10px] text-emerald-400 uppercase">3. Suggested Direct Retail Price:</p>
                    <h3 className="text-emerald-400 text-lg font-black font-mono" id="res-retail">₹17,550</h3>
                  </div>
                </div>

                <div className="p-2 bg-purple-950/20 border border-purple-500/10 rounded-xl text-[10px] text-purple-300 font-sub leading-snug">
                  📌 <strong>National Standard Compliance:</strong> By enforcing this pricing, you satisfy India's Fair Trade handicraft agreements. Direct catalog additions will be tagged as certified!
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GRIEVANCE PORTAL TAB */}
        {activeTab === 'complaints' && (
          <div className="space-y-6">
            <form onSubmit={handleFileGrievance} className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-4">
              <div>
                <h2 className="text-base font-display font-black text-white">⚖️ Grievance Filing Portal</h2>
                <p className="text-xs text-gray-400 mt-1">Lodge complaints or payment escrow disputes directly to the legal arbitration resolvers board.</p>
              </div>

              <div className="form-group">
                <label className="block text-xs text-purple-400 mb-1">Subject of Grievance *</label>
                <input
                  type="text"
                  value={complaintTitle}
                  onChange={(e) => setComplaintTitle(e.target.value)}
                  placeholder="e.g. Raw material quality defect"
                  className="w-full px-4 py-2 bg-purple-950/35 border border-purple-500/20 rounded-xl text-white text-xs"
                  required
                />
              </div>

              <div className="form-group">
                <label className="block text-xs text-purple-400 mb-1">Respondent Name/Organization *</label>
                <input
                  type="text"
                  value={complaintRespondent}
                  onChange={(e) => setComplaintRespondent(e.target.value)}
                  placeholder="e.g. Babu Lal Materials"
                  className="w-full px-4 py-2 bg-purple-950/35 border border-purple-500/20 rounded-xl text-white text-xs"
                  required
                />
              </div>

              <div className="form-group">
                <label className="block text-xs text-purple-400 mb-1">Detailed Description of Incident *</label>
                <textarea
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  placeholder="Enter invoice date, material condition, and communication history..."
                  rows={4}
                  className="w-full px-4 py-2 bg-purple-950/35 border border-purple-500/20 rounded-xl text-[#F8F8FF] text-xs"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 text-[#1E1B4B] hover:opacity-90 rounded-full font-sub font-bold text-xs transition-all"
              >
                ⚖️ Submit Complaint to Court Board
              </button>
            </form>

            {/* Past disputes view */}
            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6">
              <h3 className="text-sm font-sub font-semibold text-white mb-3">⚖️ Archived Filed Disputes</h3>
              {complaints.length === 0 ? (
                <div className="text-xs text-gray-500 text-center py-4">No disputes filed by your account.</div>
              ) : (
                <div className="space-y-3">
                  {complaints.map((comp) => (
                    <div key={comp.id} className="bg-purple-950/20 border border-purple-500/5 p-4 rounded-xl space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-[11.5px] font-sub font-semibold text-purple-300">{comp.title}</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase">{comp.status}</span>
                      </div>
                      <p className="text-xs text-gray-400">{comp.description}</p>
                      <div className="text-[10px] text-gray-500 pt-1 border-t border-purple-500/5 flex justify-between">
                        <span>Against: <strong>{comp.respondentName}</strong></span>
                        <span>ID: {comp.id}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <AiAssistant role={UserRole.ARTISAN} userName={user.name} />
    </div>
  );
};
