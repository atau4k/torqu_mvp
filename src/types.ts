export type Language = "ky" | "ru" | "en";
export type UserRole = "buyer" | "seller";

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  region: string;
  farmName?: string;
  specialization?: string;
  preferredEvent?: string;
  avatarUrl?: string;
  registeredAt: string;
}

export interface VaccineRecord {
  name: string;
  date: string;
  status: "valid" | "pending";
}

export interface SellerInfo {
  id: string;
  name: string;
  phone: string;
  farmName: string;
  trustScore: number;
  dealsCompleted: number;
  memberSince: string;
  badge: string;
  isVerifiedSupplier: boolean;
  ratingBreakdown?: {
    accuracy: number;
    healthCompliance: number;
    deliverySpeed: number;
  };
}

export interface Livestock {
  id: string;
  category: "bulls" | "cows" | "sheep" | "horses" | "goats";
  title: string;
  titleKy: string;
  titleRu?: string;
  breed: string;
  liveWeightKg: number;
  cleanMeatKg: number;
  ustukanCount: number;
  priceKgs: number;
  region: string;
  regionKy: string;
  regionRu?: string;
  location: string;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  age: string;
  ageYears?: number;
  headCount?: number;
  videoCount?: number;
  verified: boolean;
  healthStatus: string;
  bodyConditionScore: string;
  vetCertificateNumber: string;
  earTagNumber?: string;
  distanceKm?: number;
  vetInspector: string;
  inspectionDate?: string;
  reportNumber?: string;
  deliveryFeeKgs?: number;
  vaccines: VaccineRecord[];
  seller: SellerInfo;
  eventSuitability: string[];
}

export interface VetCertificateData {
  certificateNumber: string;
  stateRegistry: string;
  issueDate: string;
  expirationDate: string;
  status: string;
  livestockId: string;
  animalName: string;
  breed: string;
  age: string;
  weightKg: number;
  bodyScore: string;
  inspector: string;
  region: string;
  location: string;
  vaccines: VaccineRecord[];
  sanitaryStatus: string;
  ustukanSuitability: string;
  sellerName: string;
}

export interface OrderItem {
  id: string;
  livestockId: string;
  livestockTitle: string;
  livestockCategory: string;
  priceKgs: number;
  slaughterFee?: number;
  ustukanFee?: number;
  slaughterIncluded?: boolean;
  ustukanIncluded?: boolean;
  deliveryFee: number;
  totalAmount: number;
  buyerName: string;
  buyerPhone: string;
  sellerName: string;
  sellerPhone: string;
  eventDate: string;
  eventType: string;
  status: "Pending" | "Confirmed" | "In Delivery" | "Delivered";
  escrowStatus: string;
  createdAt: string;
  deliveryType: string;
  deliveryAddress: string;
  distanceKm?: number;
  estimatedSellerReply?: string;
  vetInspectionVerified: boolean;
  certificateNumber?: string;
  earTagNumber?: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "aksakal";
  text: string;
  timestamp: string;
  source?: string;
  model?: string;
  provider?: string;
  geminiError?: string;
  structuredPlan?: {
    title: string;
    items: { count: number; name: string; subtitle: string }[];
  };
}

export interface SellerChatMessage {
  id: string;
  sender: "buyer" | "seller";
  text: string;
  timestamp: string;
}

export interface SellerChatThread {
  id: string;
  sellerId: string;
  farmName: string;
  farmerInitials: string;
  livestockId: string;
  livestockTitle: string;
  priceKgs: number;
  unreadCount: number;
  messages: SellerChatMessage[];
}

export interface EventCalculation {
  eventType: string;
  guests: number;
  requiredCleanMeatKg: number;
  requiredLiveWeightKg: number;
  recommendedCategory: "bulls" | "cows" | "sheep" | "horses" | "goats";
  recommendedTitle: string;
  ustukanPortions: number;
  estimatedPriceKgs: number;
  explanationKy: string;
  explanationRu: string;
  matchedOptions: Livestock[];
}

