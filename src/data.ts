import { User, UserRole, Product, GroupPurchase, Course, Certification, Complaint, Notification } from './types';

// State-District Lookup
export const STATE_DISTRICTS: Record<string, string[]> = {
  "Andhra Pradesh": ["Anantapur", "Chittoor", "East Godavari", "Guntur", "Krishna", "Kurnool", "Prakasam", "Nellore", "Srikakulam", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa"],
  "Arunachal Pradesh": ["Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kamle", "Tawang", "Tirap", "West Kameng"],
  "Assam": ["Barpeta", "Cachar", "Dibrugarh", "Jorhat", "Kamrup", "Kokrajhar", "Majuli", "Nagaon", "Sivasagar", "Tinsukia"],
  "Bihar": ["Bhagalpur", "Darbhanga", "Gaya", "Madhubani", "Muzaffarpur", "Nalanda", "Patna", "West Champaran"],
  "Chhattisgarh": ["Bastar", "Bilaspur", "Durg", "Korba", "Raigarh", "Raipur", "Surguja"],
  "Goa": ["North Goa", "South Goa"],
  "Gujarat": ["Ahmedabad", "Bhavnagar", "Gandhinagar", "Jamnagar", "Kutch", "Rajkot", "Surat", "Vadodara"],
  "Haryana": ["Ambala", "Faridabad", "Gurugram", "Hisar", "Karnal", "Panipat", "Rohtak", "Sonipat"],
  "Himachal Pradesh": ["Chamba", "Kangra", "Kullu", "Mandi", "Shimla", "Solan"],
  "Jharkhand": ["Bokaro", "Dhanbad", "Dumka", "Hazaribagh", "Jamshedpur", "Ranchi"],
  "Karnataka": ["Bengaluru Urban", "Bidar", "Channapatna", "Dakshina Kannada", "Mysuru", "Shivamogga", "Udupi", "Uttara Kannada"],
  "Kerala": ["Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kozhikode", "Palakkad", "Thiruvananthapuram", "Thrissur"],
  "Madhya Pradesh": ["Bhopal", "Gwalior", "Indore", "Jabalpur", "Rewa", "Sagar", "Ujjain"],
  "Maharashtra": ["Aurangabad", "Kolhapur", "Mumbai City", "Nagpur", "Nashik", "Pune", "Ratnagiri", "Thane"],
  "Manipur": ["Churachandpur", "Imphal East", "Imphal West", "Thoubal", "Ukhrul"],
  "Meghalaya": ["East Garo Hills", "East Khasi Hills", "Ri Bhoi", "West Jaintia Hills"],
  "Mizoram": ["Aizawl", "Champhai", "Lunglei", "Serchhip"],
  "Nagaland": ["Dimapur", "Kohima", "Mokokchung", "Mon", "Phek"],
  "Odisha": ["Balasore", "Bhadrak", "Cuttack", "Ganjam", "Puri", "Sambalpur", "Mayurbhanj"],
  "Punjab": ["Amritsar", "Bathinda", "Jalandhar", "Ludhiana", "Patiala", "Mohali"],
  "Rajasthan": ["Ajmer", "Bikaner", "Jaipur", "Jaisalmer", "Jodhpur", "Kota", "Udaipur"],
  "Sikkim": ["East Sikkim", "North Sikkim", "South Sikkim", "West Sikkim"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Kanchipuram", "Madurai", "Salem", "Thanjavur", "Tiruchirappalli"],
  "Telangana": ["Hyderabad", "Karimnagar", "Khammam", "Nalgonda", "Nizamabad", "Warangal"],
  "Tripura": ["Dhalai", "Gomati", "North Tripura", "West Tripura"],
  "Uttar Pradesh": ["Agra", "Aligarh", "Bareilly", "Gorakhpur", "Kanpur", "Lucknow", "Meerut", "Varanasi", "Khurja", "Saharanpur"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Nainital", "Pithoragarh", "Rishikesh"],
  "West Bengal": ["Bankura", "Darjeeling", "Howrah", "Kolkata", "Murshidabad", "Nadia", "South 24 Parganas"],
  "Delhi (NCT)": ["New Delhi", "Central Delhi", "South Delhi", "West Delhi"],
  "Ladakh": ["Leh", "Kargil"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla"],
  "Puducherry": ["Puducherry", "Karaikal"],
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu"],
  "Lakshadweep": ["Kavaratti"]
};

// Initial Users List with credentials (for mock authorization)
export const INITIAL_USERS: User[] = [
  {
    userId: 'ART-001',
    name: 'Rameez Khan',
    email: 'rameez@kalasetu.in',
    role: UserRole.ARTISAN,
    state: 'Uttar Pradesh',
    district: 'Varanasi',
    artisanType: 'Silk Weaving',
    languagePreference: 'hi'
  },
  {
    userId: 'BUY-001',
    name: 'Anjali Sharma',
    email: 'anjali@gmail.com',
    role: UserRole.BUYER,
    state: 'Delhi (NCT)',
    district: 'New Delhi',
    languagePreference: 'en'
  },
  {
    userId: 'SUP-001',
    name: 'Babu Lal Materials',
    email: 'babulal@supplier.com',
    role: UserRole.SUPPLIER,
    state: 'Gujarat',
    district: 'Surat',
    languagePreference: 'gu'
  },
  {
    userId: 'EXP-001',
    name: 'Dr. Madhavan Pillai',
    email: 'madhavan@expert.org',
    role: UserRole.EXPERT,
    state: 'Kerala',
    district: 'Thiruvananthapuram',
    languagePreference: 'ml'
  },
  {
    userId: 'VER-001',
    name: 'Ranganathan Raju',
    email: 'raju@verifier.gov.in',
    role: UserRole.VERIFIER,
    state: 'Tamil Nadu',
    district: 'Chennai',
    languagePreference: 'ta'
  },
  {
    userId: 'RES-001',
    name: 'Justice S. K. Roy',
    email: 'roy@grievance.gov.in',
    role: UserRole.RESOLVER,
    state: 'West Bengal',
    district: 'Kolkata',
    languagePreference: 'bn'
  },
  {
    userId: 'ADM-001',
    name: 'KalaSetu Admin Portal',
    email: 'admin@kalasetu.ai',
    role: UserRole.ADMIN,
    state: 'Telangana',
    district: 'Hyderabad',
    languagePreference: 'en'
  }
];

// Preloaded Premium Craft Products
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'PRD-101',
    name: 'Royal Heritage Banarasi Brocade Silk Saree',
    description: 'Exquisite handwoven pure mulberry silk saree featuring traditional gold zari brocade work of Varanasi artisans. Takes 25 days of precision hand-loom work.',
    price: 18500,
    category: 'Handloom & Textiles',
    craftType: 'Handloom Silk Weaving',
    stateOfOrigin: 'Uttar Pradesh',
    districtOfOrigin: 'Varanasi',
    artisanId: 'ART-001',
    artisanName: 'Rameez Khan',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600',
    giCertified: true,
    certificateId: 'CERT-GI-UP-001',
    rating: 4.9,
    stock: 2
  },
  {
    id: 'PRD-102',
    name: 'Hand-painted Madhubani Mithila Painting (Tree of Life)',
    description: 'Authentic Madhubani painting drawn on handmade paper using natural dye pigments and twigs/nib pens. Expresses prosperity and relationship harmony.',
    price: 4800,
    category: 'Paintings & Wall Art',
    craftType: 'Traditional Folk Painting',
    stateOfOrigin: 'Bihar',
    districtOfOrigin: 'Madhubani',
    artisanId: 'ART-002',
    artisanName: 'Gauri Devi',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=600',
    giCertified: true,
    certificateId: 'CERT-GI-BH-105',
    rating: 4.8,
    stock: 5
  },
  {
    id: 'PRD-103',
    name: 'Jaipur Blue Pottery Cobolt Floral Vase',
    description: 'Exquisite pottery made with quartz glaze mix, entirely handpainted with cobalt blue and gold leaf pigments. Non-cracking historical craft of Jaipur.',
    price: 2400,
    category: 'Pottery & Ceramics',
    craftType: 'Blue Pottery / Terracotta Ceramics',
    stateOfOrigin: 'Rajasthan',
    districtOfOrigin: 'Jaipur',
    artisanId: 'ART-003',
    artisanName: 'Mohan Lal Gehlot',
    imageUrl: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&q=80&w=600',
    giCertified: true,
    certificateId: 'CERT-GI-RJ-432',
    rating: 4.7,
    stock: 8
  },
  {
    id: 'PRD-104',
    name: 'Channapatna Eco-Friendly Lathe-Turned Wooden Toy Elephant',
    description: 'Safe ivory-wood toy polished natural tree-lac colors. Completely child-friendly and biodegradable. Prepared on traditional turning lathes.',
    price: 650,
    category: 'Woodcraft & Toys',
    craftType: 'Woodcraft & Lacquerware',
    stateOfOrigin: 'Karnataka',
    districtOfOrigin: 'Channapatna',
    artisanId: 'ART-004',
    artisanName: 'Mahadeva Shetty',
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=600',
    giCertified: true,
    certificateId: 'CERT-GI-KA-078',
    rating: 5.0,
    stock: 15
  },
  {
    id: 'PRD-105',
    name: 'Cuttack Fine Silver Filigree Krishna Pendant',
    description: 'Sterling silver (92.5) handcrafted pendant prepared by knitting extremely thin silver threads recursively. Antique silver styling from state artisans.',
    price: 3200,
    category: 'Jewelry & Metalwork',
    craftType: 'Traditional Jewelry / Metal Craft',
    stateOfOrigin: 'Odisha',
    districtOfOrigin: 'Cuttack',
    artisanId: 'ART-005',
    artisanName: 'Niranjan Sahoo',
    imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600',
    giCertified: true,
    certificateId: 'CERT-GI-OR-882',
    rating: 4.6,
    stock: 4
  }
];

// Raw Materials Pricing Lists for comparisons
export const RAW_MATERIALS_PRICING = [
  { id: 'RM-1', material: 'Pure Mulberry Silk Yarn (Grade A)', supplier: 'Babu Lal Materials', price: 1650, minOrder: 10, unit: 'kg', location: 'Surat, Gujarat', contact: '+91 9988776655' },
  { id: 'RM-2', material: 'Pure Mulberry Silk Yarn (Grade A)', supplier: 'Varanasi Weaving Supplies', price: 1720, minOrder: 5, unit: 'kg', location: 'Varanasi, Uttar Pradesh', contact: '+91 9445566332' },
  { id: 'RM-3', material: 'Natural Indigo Dye (Organic Leaf Extract)', supplier: 'Eco Dyes India', price: 480, minOrder: 15, unit: 'kg', location: 'Chittoor, Andhra Pradesh', contact: '+91 8877665544' },
  { id: 'RM-4', material: 'Natural Indigo Dye (Organic Leaf Extract)', supplier: 'Babu Lal Materials', price: 440, minOrder: 20, unit: 'kg', location: 'Surat, Gujarat', contact: '+91 9988776655' },
  { id: 'RM-5', material: 'Channapatna Ivory Wood blocks', supplier: 'Forest Corp Depot', price: 120, minOrder: 100, unit: 'kg', location: 'Channapatna, Karnataka', contact: '+91 9122334455' },
  { id: 'RM-6', material: 'German Silver Wire (Extreme Thin Filigree)', supplier: 'Choksi Metal Suppliers', price: 850, minOrder: 2, unit: 'kg', location: 'Jaipur, Rajasthan', contact: '+91 7766554433' }
];

// Initial Government Schemes Database for Artisan matching
export const GOVT_SCHEMES = [
  {
    name: 'Ambedkar Hastshilp Vikas Yojana (AHVY)',
    description: 'Promotes handicraft artisans by organizing them into self-help groups, providing design training, raw material banks, and tech support.',
    benefit: '₹50,000 direct tool grant + ₹1,50,000 credit guarantee for raw materials.',
    stateScope: 'All States',
    eligibility: 'Registered Artisan card holder doing certified Traditional Craft.'
  },
  {
    name: 'NHDP - National Handloom Development Programme',
    description: 'Focuses on financial assistance for loom up-gradation, raw material subsidies (mostly on silk, cotton yarn), and digital portal linkages.',
    benefit: '80% subsidy on looms up to ₹1,20,000 + 10% price subsidy on silk/cotton thread.',
    stateScope: 'All States',
    eligibility: 'Handloom weavers owning a cooperative card or verified state weaver status.'
  },
  {
    name: 'Uttar Pradesh One District One Product (ODOP) Margin Money Scheme',
    description: 'Boosts local specialized crafts like Varanasi silk weaving or Khurja pottery in UP.',
    benefit: 'Capital subsidy up to 25% of total project cost or ₹6.25 Lakhs margin grant.',
    stateScope: 'Uttar Pradesh',
    eligibility: 'Artisans executing localized ODOP craft belonging to targeted cities.'
  },
  {
    name: 'Mukhya Mantri Karigar Sahayata Scheme (Odisha)',
    description: 'Ensures monthly stipend rewards for veteran handicraft artisans with over 10 years of craft experience.',
    benefit: '₹1,200 per month stipend support + free exhibition stalls in national events.',
    stateScope: 'Odisha',
    eligibility: 'Registered craft weavers aged above 50 with certified artisan status.'
  }
];

// Demo Notifications list
export const ROLE_DEMO_NOTIFICATIONS: Record<string, Notification[]> = {
  Artisan_demo: [
    { id: 'N1', type: 'order', title: '🎉 New Order Received!', message: 'Anjali Sharma purchased Your Banarasi silk saree! Order ID: ORD-8871.', read: false, timestamp: new Date().toISOString() },
    { id: 'N2', type: 'group', title: '⚙️ Raw Material Update', message: 'Mulberry silk thread group purchase group GP002 has 320/500 kg committed.', read: true, timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: 'N3', type: 'system', title: '🛡️ Certificate Issued', message: 'Govt verifier Ranganathan approved GI certificate for your saree craft!', read: true, timestamp: new Date(Date.now() - 86400000).toISOString() }
  ],
  Buyer_demo: [
    { id: 'N1', type: 'order', title: '📦 Order Dispatched', message: 'Artisan Rameez shipped your Banarasi silk saree! Tracking ID: TRK-9922.', read: false, timestamp: new Date().toISOString() },
    { id: 'N2', type: 'system', title: '🎓 Certificate Active', message: 'A new GI Tag certificate CERT-GI-UP-001 has been registered to your product.', read: true, timestamp: new Date(Date.now() - 7200000).toISOString() }
  ],
  Supplier_demo: [
    { id: 'N1', type: 'order', title: '🆕 Raw Material Request', message: 'Artisan Rameez sent a raw material order (15 kg yarn) to you.', read: false, timestamp: new Date().toISOString() }
  ],
  Expert_demo: [
    { id: 'N1', type: 'system', title: '📈 Course Stats Up', message: "Your 'Fair Pricing for Handcraft' course reached 48 active artisan enrollments!", read: false, timestamp: new Date().toISOString() }
  ],
  Verifier_demo: [
    { id: 'N1', type: 'system', title: '🔎 Verification Request', message: 'A new craft application of Woodcraft by Mahadeva Shetty is pending review.', read: false, timestamp: new Date().toISOString() }
  ],
  Resolver_demo: [
    { id: 'N1', type: 'complaint', title: '⚠️ New Complaint Lodged', message: 'Artisan filed a complaint against buyer raw material payment dispute DISP-101.', read: false, timestamp: new Date().toISOString() }
  ],
  Admin_demo: [
    { id: 'N1', type: 'system', title: '📊 Daily Trade Metric', message: 'Trade volume has surpassed ₹10Cr for the 2026 quarter! Excellent platform health.', read: false, timestamp: new Date().toISOString() }
  ]
};
