export enum UserRole {
  ARTISAN = 'Artisan',
  BUYER = 'Buyer',
  SUPPLIER = 'Supplier',
  EXPERT = 'Expert',
  VERIFIER = 'Verifier',
  RESOLVER = 'Resolver',
  ADMIN = 'Admin'
}

export interface User {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  state: string;
  district: string;
  artisanType?: string; // e.g. Silk, Pottery, Woodcraft, Embroidery, Painting
  languagePreference: string;
  profilePic?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  craftType: string;
  stateOfOrigin: string;
  districtOfOrigin: string;
  artisanId: string;
  artisanName: string;
  imageUrl: string;
  giCertified: boolean;
  certificateId?: string;
  rating: number;
  stock: number;
}

export interface Order {
  id: string; // ORD-XYZ
  type: 'craft' | 'raw_material';
  buyerId?: string; // Only for crafts
  buyerName?: string;
  artisanId: string;
  artisanName: string;
  supplierId?: string; // Only for raw materials
  supplierName?: string;
  material?: string; // Only for raw materials
  productId?: string; // Only for crafts
  productName?: string;
  quantity: number;
  totalPrice: number;
  status: 'Pending' | 'Approved' | 'Shipped' | 'Delivered' | 'Target Met';
  paymentMode: string; // e.g. 'full' | 'advance' | 'cod'
  deliveryDate?: string;
  notes?: string;
  createdAt: string;
}

export interface GroupPurchase {
  id: string; // GP-XYZ
  material: string;
  targetQty: number;
  currentQty: number;
  targetPrice: number;
  individualPrice: number;
  minParticipants: number;
  deadline: string;
  description: string;
  createdBy: string;
  status: 'Open' | 'Target Met' | 'Closed';
  participants: Array<{
    userId: string;
    name: string;
    quantity: number;
    joinedAt: string;
  }>;
}

export interface Course {
  id: string; // COURSE-XYZ
  title: string;
  category: string;
  language: string;
  level: string;
  duration: number; // hours
  description: string;
  prerequisites?: string;
  learningOutcomes: string[];
  sections: Array<{
    id: string;
    title: string;
    lessons: Array<{
      id: string;
      title: string;
      type: 'text' | 'video' | 'pdf';
      content?: string;
    }>;
  }>;
  price: number;
  isFree: boolean;
  thumbnail: string | null;
  tags: string[];
  expertId: string;
  expertName: string;
  status: 'Published' | 'Draft';
  enrollmentCount: number;
  rating?: number;
  createdAt: string;
  publishedAt?: string;
}

export interface Certification {
  id: string; // CERT-XYZ
  artisanId: string;
  artisanName: string;
  craftType: string;
  productTitle?: string;
  stateOfOrigin: string;
  giTagNumber: string;
  dateIssued: string;
  verifierId: string;
  verifierName: string;
  status: 'Active' | 'PendingReview' | 'Suspended';
}

export interface Complaint {
  id: string; // DISP-XYZ
  title: string;
  description: string;
  complainantId: string;
  complainantName: string;
  complainantRole: UserRole;
  respondentId: string;
  respondentName: string;
  respondentRole: UserRole;
  orderId?: string;
  status: 'Pending' | 'Under Investigation' | 'Resolved' | 'Closed';
  decisionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  type: string; // e.g. 'order' | 'group' | 'complaint' | 'system'
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  icon?: string;
}

export interface SupportedLanguage {
  flag: string;
  nativeName: string;
  englishName: string;
}
