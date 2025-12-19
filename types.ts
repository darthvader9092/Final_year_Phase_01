
export interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: number; // in mWh
  price: number;  // in Paise
  tax: number;    // in Paise
  transmissionFee: number;
  timestamp: number;
  matchingScore: number;
}

export interface Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  nonce: number;
  previousHash: string;
  hash: string;
}

export type RoleType = 'Producer' | 'Consumer' | 'Prosumer';

export interface UserWeights {
  wp: number; // Price weight
  wq: number; // Quantity weight
  wMP?: number; // Market Power weight
  wd?: number; // Distance weight
  wc?: number; // Carbon Preference weight
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'trader';
  roleType?: RoleType;
  bio?: string;
  password?: string;
  energyBalance: number; // mWh
  coinBalance: number;   // Paise
  location: { x: number; y: number };
  marketPower: number;    // 0.0 - 1.0 (Reliability)
  carbonPreference: number; // 0.0 - 1.0 (Green affinity)
  weights: UserWeights;
  isSimulated?: boolean;
}

export interface TradeProposal {
  buyerId: string;
  sellerId: string;
  amount: number;
  pricePerUnit: number;
  totalPrice: number;
  tax: number;
  distance: number;
  transmissionFee: number;
  score: number;
}
