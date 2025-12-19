
import React, { useState, useEffect } from 'react';

interface MiningModalProps {
  onSolve: () => void;
  onCancel: () => void;
}

const MiningModal: React.FC<MiningModalProps> = ({ onSolve, onCancel }) => {
  const [num1] = useState(Math.floor(Math.random() * 80) + 20);
  const [num2] = useState(Math.floor(Math.random() * 80) + 20);
  const [answer, setAnswer] = useState("");
  const [nonceSearch, setNonceSearch] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setNonceSearch(n => n + Math.floor(Math.random() * 1000));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(answer) === num1 + num2) {
      onSolve();
    } else {
      alert("Verification Failed: Network consensus rejected your solution.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-orange-500/30 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl shadow-orange-900/20">
        <div className="bg-gradient-to-r from-orange-600 to-red-600 px-6 py-4 flex justify-between items-center">
          <h2 className="font-bold text-lg uppercase tracking-widest">Network Challenge</h2>
          <i className="fas fa-microchip animate-pulse"></i>
        </div>
        
        <div className="p-8">
          <div className="mb-6 text-center">
            <p className="text-gray-400 text-sm mb-2 uppercase font-bold tracking-tighter">Hashing Sub-process</p>
            <div className="font-mono text-orange-500 text-xs bg-black p-3 rounded border border-gray-800 break-all">
              SEARCHING NONCE: {nonceSearch}...<br/>
              HASH: 000{Math.random().toString(16).slice(2, 10)}...
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center">
              <label className="block text-gray-300 mb-4 font-medium">
                Verify Proof-of-Work sequence:<br/>
                <span className="text-2xl font-bold text-white">{num1} + {num2} = ?</span>
              </label>
              <input 
                autoFocus
                type="number" 
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="w-full bg-gray-800 border-2 border-gray-700 rounded-xl px-4 py-3 text-center text-xl font-bold focus:border-orange-500 outline-none transition-all"
                placeholder="Enter result..."
              />
            </div>

            <div className="flex space-x-3">
              <button 
                type="button" 
                onClick={onCancel}
                className="flex-1 px-4 py-3 bg-gray-800 text-gray-400 font-bold rounded-xl hover:bg-gray-700 transition-colors"
              >
                Abort
              </button>
              <button 
                type="submit"
                className="flex-2 px-8 py-3 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-500 shadow-lg shadow-orange-900/40 transition-all"
              >
                Sign Block
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MiningModal;
