
import { Block, Transaction } from './types';

export class Blockchain {
  chain: Block[] = [];
  mempool: Transaction[] = [];
  difficulty = 2; // Number of leading zeros
  gridTaxRate = 0.02; // 2% Grid Tax

  constructor() {
    this.createGenesisBlock();
  }

  private async hash(data: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  private async createGenesisBlock() {
    const genesisBlock: Block = {
      index: 0,
      timestamp: Date.now(),
      transactions: [],
      nonce: 0,
      previousHash: "0",
      hash: ""
    };
    genesisBlock.hash = await this.calculateHash(genesisBlock);
    this.chain.push(genesisBlock);
  }

  async calculateHash(block: Omit<Block, 'hash'>): Promise<string> {
    const data = JSON.stringify({
      index: block.index,
      timestamp: block.timestamp,
      transactions: block.transactions,
      nonce: block.nonce,
      previousHash: block.previousHash
    });
    return await this.hash(data);
  }

  async mineBlock(minerAddress: string): Promise<Block> {
    const previousBlock = this.chain[this.chain.length - 1];
    const newBlock: Omit<Block, 'hash'> = {
      index: previousBlock.index + 1,
      timestamp: Date.now(),
      transactions: [...this.mempool],
      nonce: 0,
      previousHash: previousBlock.hash
    };

    // Calculate total volume for Miner Reward (Grid Tax)
    const totalVolume = newBlock.transactions.reduce((sum, tx) => sum + tx.price, 0);
    const reward = Math.floor(totalVolume * this.gridTaxRate);

    // Miner Reward Transaction (Coinbase)
    const coinbase: Transaction = {
      id: `cb-${Date.now()}`,
      from: "GRID_NETWORK",
      to: minerAddress,
      amount: 0,
      price: reward,
      tax: 0,
      // Added missing transmissionFee to satisfy Transaction interface (0 for coinbase)
      transmissionFee: 0,
      timestamp: Date.now(),
      // Fix: Add missing matchingScore property to satisfy Transaction interface
      matchingScore: 1.0
    };
    newBlock.transactions.push(coinbase);

    let hash = await this.calculateHash(newBlock);
    while (!hash.startsWith("0".repeat(this.difficulty))) {
      newBlock.nonce++;
      hash = await this.calculateHash(newBlock);
    }

    const minedBlock: Block = { ...newBlock, hash };
    this.chain.push(minedBlock);
    this.mempool = [];
    return minedBlock;
  }

  addTransaction(tx: Transaction) {
    this.mempool.push(tx);
  }
}
