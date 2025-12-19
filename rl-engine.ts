
import { User, TradeProposal } from './types';

export class RLEngine {
  gamma = 0.95;
  basePrice = 450; // In Paise
  transmissionCostFactor = 1.8;

  calculateDistance(u1: User, u2: User): number {
    return Math.sqrt(Math.pow(u1.location.x - u2.location.x, 2) + Math.pow(u1.location.y - u2.location.y, 2));
  }

  // S^P = wp * Price + wq * Quantity + wMP * MarketPower
  calculateProsumerScore(seller: User, price: number, quantity: number): number {
    const w = seller.weights;
    const normalizedPrice = price / 600; // Normalize against max expected price
    const normalizedQty = quantity / 1000;
    return (w.wp * normalizedPrice) + (w.wq * normalizedQty) + ((w.wMP || 0) * seller.marketPower);
  }

  // S^C = wp * Price + wq * Quantity + wd * Distance + wc * CarbonPreference
  calculateConsumerScore(buyer: User, seller: User, price: number, quantity: number): number {
    const w = buyer.weights;
    const invPrice = (600 - price) / 600; // Buyers prefer lower price
    const normalizedQty = quantity / 1000;
    const dist = this.calculateDistance(buyer, seller);
    const invDist = (141 - dist) / 141; // Max dist is ~141
    return (w.wp * invPrice) + (w.wq * normalizedQty) + ((w.wd || 0) * invDist) + ((w.wc || 0) * seller.carbonPreference);
  }

  proposeTrades(users: User[]): TradeProposal[] {
    const sellers = users.filter(u => u.energyBalance > 1000 && u.role === 'trader');
    const buyers = users.filter(u => u.coinBalance > 5000 && u.role === 'trader');
    const proposals: TradeProposal[] = [];
    
    const shuffledBuyers = [...buyers].sort(() => Math.random() - 0.5);

    for (const buyer of shuffledBuyers) {
      let bestMatch: { seller: User, score: number, qty: number, price: number } | null = null;
      let maxJointScore = -Infinity;

      for (const seller of sellers) {
        if (seller.id === buyer.id) continue;
        
        const testPrice = this.basePrice + (Math.random() * 40 - 20);
        const testQty = Math.min(seller.energyBalance - 500, 800);
        
        const sP = this.calculateProsumerScore(seller, testPrice, testQty);
        const sC = this.calculateConsumerScore(buyer, seller, testPrice, testQty);
        const jointScore = (sP + sC) / 2;

        if (jointScore > maxJointScore) {
          maxJointScore = jointScore;
          bestMatch = { seller, score: jointScore, qty: testQty, price: testPrice };
        }
      }

      if (bestMatch && maxJointScore > 0.4) {
        const dist = this.calculateDistance(buyer, bestMatch.seller);
        const transmissionFee = Math.floor(dist * this.transmissionCostFactor);
        const totalPrice = Math.floor(bestMatch.qty * (bestMatch.price / 100)) + transmissionFee;

        if (buyer.coinBalance >= totalPrice) {
          proposals.push({
            buyerId: buyer.id,
            sellerId: bestMatch.seller.id,
            amount: bestMatch.qty,
            pricePerUnit: bestMatch.price,
            totalPrice,
            tax: Math.floor(totalPrice * 0.02),
            distance: Math.round(dist),
            transmissionFee,
            score: maxJointScore
          });
          // Optimistic lock
          bestMatch.seller.energyBalance -= bestMatch.qty;
        }
      }
    }

    return proposals.sort((a, b) => b.score - a.score).slice(0, 10);
  }
}
