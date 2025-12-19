
import React from 'react';
import { Block } from '../types';

interface BlockchainExplorerProps {
  blocks: Block[];
}

const BlockchainExplorer: React.FC<BlockchainExplorerProps> = ({ blocks }) => {
  return (
    <div className="space-y-6">
      <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
        <h2 className="text-xl font-bold mb-2">Immutable Ledger Explorer</h2>
        <p className="text-sm text-gray-400 mb-6">Real-time view of the SolarGrid-RL PoW Blockchain</p>
        
        <div className="space-y-4">
          {[...blocks].reverse().map((block, idx) => (
            <div key={block.hash} className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden shadow-xl shadow-black/20">
              <div className="bg-gray-800/80 px-4 py-3 border-b border-gray-700 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <span className="bg-orange-600/20 text-orange-500 px-2 py-1 rounded text-xs font-bold font-mono">
                    BLOCK #{block.index}
                  </span>
                  <span className="text-gray-400 text-xs">{new Date(block.timestamp).toLocaleString()}</span>
                </div>
                <div className="text-[10px] text-gray-500 font-mono uppercase truncate max-w-[200px]">
                  HASH: {block.hash}
                </div>
              </div>
              
              <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div className="col-span-1 border-r border-gray-800 pr-4">
                  <p className="text-gray-500 uppercase font-bold tracking-widest mb-1 text-[9px]">Transactions</p>
                  <p className="text-lg font-mono text-gray-200">{block.transactions.length}</p>
                </div>
                <div className="col-span-1 border-r border-gray-800 pr-4">
                  <p className="text-gray-500 uppercase font-bold tracking-widest mb-1 text-[9px]">Nonce</p>
                  <p className="text-lg font-mono text-gray-200">{block.nonce}</p>
                </div>
                <div className="col-span-2 overflow-hidden">
                  <p className="text-gray-500 uppercase font-bold tracking-widest mb-1 text-[9px]">Previous Hash</p>
                  <p className="text-xs font-mono text-gray-400 truncate">{block.previousHash}</p>
                </div>
              </div>

              {block.transactions.length > 0 && (
                <div className="bg-gray-950/50 p-4 border-t border-gray-800">
                  <p className="text-[9px] uppercase font-bold text-gray-500 mb-3 tracking-widest">Transaction Manifest</p>
                  <div className="space-y-2">
                    {block.transactions.map((tx, i) => (
                      <div key={i} className="flex items-center justify-between text-[11px] bg-gray-900 p-2 rounded border border-gray-800">
                        <div className="flex items-center space-x-2">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${tx.from === 'GRID_NETWORK' ? 'bg-blue-900 text-blue-200' : 'bg-gray-800 text-gray-400'}`}>
                            {tx.from === 'GRID_NETWORK' ? 'COINBASE' : 'P2P'}
                          </span>
                          <span className="text-gray-300 font-mono">{tx.from.slice(0, 8)}...</span>
                          <i className="fas fa-arrow-right text-gray-600 scale-75"></i>
                          <span className="text-gray-300 font-mono">{tx.to.slice(0, 8)}...</span>
                        </div>
                        <div className="flex space-x-3 font-mono">
                          <span className="text-yellow-500">{tx.amount} mWh</span>
                          <span className="text-green-500">{(tx.price / 100).toFixed(2)} ¢</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BlockchainExplorer;
