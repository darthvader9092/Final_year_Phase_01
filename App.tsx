
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Blockchain } from './blockchain';
import { RLEngine } from './rl-engine';
import { initializeUsers, updateUserSimulations } from './simulation';
import { User, TradeProposal, Block } from './types';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import BlockchainExplorer from './components/BlockchainExplorer';
import MiningModal from './components/MiningModal';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginForm, setLoginForm] = useState({ id: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'blockchain' | 'users'>('dashboard');
  const [users, setUsers] = useState<User[]>([]);
  const [proposals, setProposals] = useState<TradeProposal[]>([]);
  const [blockchain] = useState(() => new Blockchain());
  const [rlEngine] = useState(() => new RLEngine());
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [priceHistory, setPriceHistory] = useState<{time: string, price: number}[]>([]);
  const [isMining, setIsMining] = useState(false);
  const [showMiningModal, setShowMiningModal] = useState(false);
  const [aiInsight, setAiInsight] = useState<string>("Initializing Neural Advisor...");

  useEffect(() => {
    const initial = initializeUsers(50);
    setUsers(initial);
    setBlocks([...blockchain.chain]);
    
    const interval = window.setInterval(() => {
      setUsers(prev => updateUserSimulations(prev));
    }, 5000);

    return () => clearInterval(interval);
  }, [blockchain.chain]);

  useEffect(() => {
    if (users.length > 0) {
      const newProposals = rlEngine.proposeTrades([...users]);
      setProposals(newProposals);
      
      if (newProposals.length > 0) {
        const avgPrice = newProposals.reduce((sum, p) => sum + p.pricePerUnit, 0) / newProposals.length;
        setPriceHistory(prev => [...prev.slice(-19), { 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
          price: avgPrice / 100 
        }]);
      }
    }
  }, [users, rlEngine]);

  // Gemini AI Insight Generator
  useEffect(() => {
    const fetchAiInsight = async () => {
      if (proposals.length === 0) return;
      
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
        const avgScore = proposals.reduce((s, p) => s + p.score, 0) / proposals.length;
        const prompt = `As a P2P Grid Strategist, analyze this snapshot: 
          Trades: ${proposals.length}, 
          Avg Match Score: ${(avgScore * 10).toFixed(1)}/10, 
          Top Unit Price: ₹${(Math.max(...proposals.map(p => p.pricePerUnit)) / 100).toFixed(2)}. 
          Provide a 1-sentence market outlook focusing on prosumer behavior and grid constraints. Keep it highly professional and technical.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
        });
        
        if (response.text) {
          setAiInsight(response.text.trim());
        }
      } catch (err) {
        setAiInsight("AI Neutral: Grid stability maintained within standard deviation. Neural link pending valid API Key.");
      }
    };

    const aiInterval = setInterval(fetchAiInsight, 20000);
    fetchAiInsight();
    return () => clearInterval(aiInterval);
  }, [proposals.length]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.id === loginForm.id);
    if (user && user.password === loginForm.password) {
      setCurrentUser(user);
      setLoginError('');
    } else {
      setLoginError('Invalid ID or Password. (Traders: 123, Admin: 1234)');
    }
  };

  const executeMining = async () => {
    setIsMining(true);
    setShowMiningModal(false);

    proposals.forEach(p => {
      blockchain.addTransaction({
        id: `tx-${Date.now()}-${Math.random()}`,
        from: p.sellerId,
        to: p.buyerId,
        amount: p.amount,
        price: p.totalPrice,
        tax: p.tax,
        transmissionFee: p.transmissionFee,
        timestamp: Date.now(),
        matchingScore: p.score
      });
    });

    const newBlock = await blockchain.mineBlock("ADMIN_MINER_01");

    setUsers(prev => prev.map(u => {
      const selling = proposals.filter(p => p.sellerId === u.id);
      const buying = proposals.filter(p => p.buyerId === u.id);
      let newEnergy = u.energyBalance;
      let newCoins = u.coinBalance;
      selling.forEach(p => { newEnergy -= p.amount; newCoins += (p.totalPrice - p.tax); });
      buying.forEach(p => { newEnergy += p.amount; newCoins -= p.totalPrice; });
      if (u.id === "ADMIN_MINER_01") {
          const rewardTx = newBlock.transactions.find(tx => tx.to === "ADMIN_MINER_01");
          if (rewardTx) newCoins += rewardTx.price;
      }
      return { ...u, energyBalance: newEnergy, coinBalance: newCoins };
    }));

    setBlocks([...blockchain.chain]);
    setProposals([]);
    setIsMining(false);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-orange-900/20 via-gray-950 to-black">
        <div className="max-w-md w-full bg-gray-900 border border-gray-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-600 rounded-3xl mb-6 shadow-2xl transform -rotate-6">
              <i className="fas fa-bolt text-4xl text-white"></i>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter mb-2">SolarGrid-RL</h1>
            <p className="text-gray-500 uppercase text-[10px] font-bold tracking-[0.3em]">Institutional Grade Ledger</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 px-1">Access Identity</label>
              <select 
                value={loginForm.id}
                onChange={e => setLoginForm({...loginForm, id: e.target.value})}
                className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-4 py-4 text-white focus:border-orange-500 outline-none transition-all"
                required
              >
                <option value="">Select Account...</option>
                {users.map(u => (<option key={u.id} value={u.id}>{u.name} ({u.role === 'admin' ? 'Authority' : u.roleType})</option>))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 px-1">Authorization Code</label>
              <input type="password" value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} placeholder="Enter password..." className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-4 py-4 text-white outline-none focus:border-orange-500 transition-all" required />
            </div>
            {loginError && <p className="text-red-500 text-xs font-bold text-center animate-bounce">{loginError}</p>}
            <button type="submit" className="w-full py-5 bg-white text-black rounded-2xl font-black uppercase tracking-widest hover:bg-orange-500 hover:text-white transition-all shadow-xl shadow-black/50">Initialize Session</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-black font-sans text-gray-100 selection:bg-orange-500/30">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-y-auto p-8 scroll-smooth bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-gray-900/20 via-transparent to-transparent">
        {showMiningModal && <MiningModal onSolve={executeMining} onCancel={() => setShowMiningModal(false)} />}
        <header className="flex justify-between items-start mb-12">
          <div>
            <div className="flex items-center space-x-2 text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-2">
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse shadow-[0_0_8px_#f97316]"></span>
              <span>Grid Node Active: {currentUser.location.x}, {currentUser.location.y}</span>
            </div>
            <h1 className="text-5xl font-black tracking-tighter leading-none">Control <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">Center</span></h1>
          </div>
          <div className="flex items-center space-x-6">
             <div className="flex flex-col items-end">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em] mb-1">Authenticated As</span>
                <span className="text-xl font-black text-white leading-none">{currentUser.name}</span>
                <button onClick={() => setCurrentUser(null)} className="mt-2 text-[9px] text-gray-600 font-bold uppercase hover:text-orange-500 tracking-widest transition-colors">Terminate Session</button>
             </div>
             <div className="relative group">
               <div className="absolute -inset-1 bg-gradient-to-r from-orange-600 to-yellow-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000"></div>
               <div className="relative w-14 h-14 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center text-2xl shadow-2xl">
                  <i className="fas fa-fingerprint text-orange-500/50 group-hover:text-orange-500 transition-colors"></i>
               </div>
             </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <Dashboard proposals={proposals} users={users} priceHistory={priceHistory} onMine={() => setShowMiningModal(true)} isMining={isMining} aiInsight={aiInsight} currentUser={currentUser} />
        )}

        {activeTab === 'blockchain' && <BlockchainExplorer blocks={blocks} />}

        {activeTab === 'users' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
            <h2 className="text-3xl font-black tracking-tight mb-8">Market Registry</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
              {users.map(u => (
                <div key={u.id} className="group bg-gray-900/40 border border-gray-800/60 p-8 rounded-[2.5rem] hover:border-orange-500/30 hover:bg-gray-900/60 transition-all shadow-xl">
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors shadow-inner ${
                      u.roleType === 'Producer' ? 'bg-orange-600/10 text-orange-500' : 
                      u.roleType === 'Consumer' ? 'bg-blue-600/10 text-blue-500' : 'bg-purple-600/10 text-purple-500'
                    }`}>
                      <i className={`fas ${u.roleType === 'Producer' ? 'fa-sun' : u.roleType === 'Consumer' ? 'fa-bolt' : 'fa-house-signal'} text-2xl`}></i>
                    </div>
                    <span className="px-3 py-1 bg-gray-800/50 rounded-full text-[9px] font-bold text-gray-500 uppercase tracking-tighter">NODE ID: {u.id.toUpperCase()}</span>
                  </div>
                  <h3 className="font-black text-2xl mb-2 group-hover:text-orange-400 transition-colors">{u.name}</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-50">{u.roleType || 'AUTHORITY'}</p>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-500">
                      <span>Market Power (MP)</span>
                      <span className="text-white">{(u.marketPower * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden border border-gray-700">
                       <div className="bg-orange-500 h-full shadow-[0_0_8px_#f97316]" style={{ width: `${u.marketPower * 100}%` }}></div>
                    </div>

                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-500">
                      <span>Carbon Pref (C)</span>
                      <span className="text-white">{(u.carbonPreference * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden border border-gray-700">
                       <div className="bg-green-500 h-full shadow-[0_0_8px_#10b981]" style={{ width: `${u.carbonPreference * 100}%` }}></div>
                    </div>
                  </div>

                  {/* Weights Breakdown */}
                  <div className="mb-6 p-4 bg-black/40 rounded-2xl border border-gray-800/50">
                    <p className="text-[9px] text-gray-600 font-black uppercase tracking-widest mb-2">Algorithm Weights</p>
                    <div className="flex flex-wrap gap-2">
                       {Object.entries(u.weights).map(([k, v]) => (
                         <span key={k} className="px-2 py-0.5 bg-gray-800 rounded text-[8px] font-mono text-gray-400">{k.toUpperCase()}: {v}</span>
                       ))}
                    </div>
                  </div>

                  <p className="text-gray-500 text-sm leading-relaxed mb-8 italic">"{u.bio}"</p>
                  
                  <div className="grid grid-cols-2 gap-4 border-t border-gray-800 pt-6">
                    <div>
                      <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mb-1">Equity</p>
                      <p className="text-xl font-black text-green-400">₹{(u.coinBalance / 100).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mb-1">Net Load</p>
                      <p className="text-xl font-black text-yellow-500">{u.energyBalance} <span className="text-[10px]">mWh</span></p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
