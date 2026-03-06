// Types for the MCP Voucher Shop POC

export interface Voucher {
  id: string;
  name: string;
  category: VoucherCategory;
  originalPrice: number;
  discountPrice: number;
  discountPercentage: number;
  competitorPrice: number;
  rating: number;
  amountSold: number;
  image: string;
  description: string;
  validityDays: number;
}

export type VoucherCategory = 
  | "streaming" 
  | "gaming" 
  | "shopping" 
  | "food" 
  | "music" 
  | "travel";

export interface PaymentDetails {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
}

export interface PurchaseConfirmation {
  transactionId: string;
  voucherCode: string;
  purchaseDate: string;
  expiryDate: string;
  voucher: Voucher;
}

// Mock data for vouchers
export const mockVouchers: Voucher[] = [
  {
    id: "v001",
    name: "Netflix Premium 1 Month",
    category: "streaming",
    originalPrice: 22.99,
    discountPrice: 18.99,
    discountPercentage: 17,
    competitorPrice: 21.50,
    rating: 4.8,
    amountSold: 15420,
    image: "/vouchers/netflix.png",
    description: "Access to Netflix Premium plan with 4K streaming",
    validityDays: 30,
  },
  {
    id: "v002",
    name: "Spotify Premium 3 Months",
    category: "music",
    originalPrice: 32.97,
    discountPrice: 24.99,
    discountPercentage: 24,
    competitorPrice: 29.99,
    rating: 4.9,
    amountSold: 23150,
    image: "/vouchers/spotify.png",
    description: "Ad-free music streaming with offline downloads",
    validityDays: 90,
  },
  {
    id: "v003",
    name: "PlayStation Store $50",
    category: "gaming",
    originalPrice: 50.00,
    discountPrice: 42.50,
    discountPercentage: 15,
    competitorPrice: 47.00,
    rating: 4.7,
    amountSold: 8920,
    image: "/vouchers/playstation.png",
    description: "Digital credit for PlayStation Store purchases",
    validityDays: 365,
  },
  {
    id: "v004",
    name: "Amazon Gift Card $100",
    category: "shopping",
    originalPrice: 100.00,
    discountPrice: 92.00,
    discountPercentage: 8,
    competitorPrice: 97.00,
    rating: 4.6,
    amountSold: 45200,
    image: "/vouchers/amazon.png",
    description: "Redeemable for millions of items on Amazon",
    validityDays: 365,
  },
  {
    id: "v005",
    name: "Disney+ Annual Plan",
    category: "streaming",
    originalPrice: 139.99,
    discountPrice: 109.99,
    discountPercentage: 21,
    competitorPrice: 129.99,
    rating: 4.5,
    amountSold: 12300,
    image: "/vouchers/disney.png",
    description: "12 months of Disney+ streaming service",
    validityDays: 365,
  },
  {
    id: "v006",
    name: "Steam Wallet $20",
    category: "gaming",
    originalPrice: 20.00,
    discountPrice: 17.50,
    discountPercentage: 13,
    competitorPrice: 19.00,
    rating: 4.8,
    amountSold: 31500,
    image: "/vouchers/steam.png",
    description: "Digital funds for Steam game purchases",
    validityDays: 365,
  },
  {
    id: "v007",
    name: "Uber Eats $25 Credit",
    category: "food",
    originalPrice: 25.00,
    discountPrice: 21.25,
    discountPercentage: 15,
    competitorPrice: 24.00,
    rating: 4.4,
    amountSold: 18700,
    image: "/vouchers/ubereats.png",
    description: "Food delivery credit for Uber Eats orders",
    validityDays: 180,
  },
  {
    id: "v008",
    name: "Xbox Game Pass Ultimate 1 Month",
    category: "gaming",
    originalPrice: 16.99,
    discountPrice: 12.99,
    discountPercentage: 24,
    competitorPrice: 15.50,
    rating: 4.9,
    amountSold: 27800,
    image: "/vouchers/xbox.png",
    description: "Access to 100+ games on console and PC",
    validityDays: 30,
  },
];

export function generateVoucherCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) code += "-";
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function generateTransactionId(): string {
  return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}
