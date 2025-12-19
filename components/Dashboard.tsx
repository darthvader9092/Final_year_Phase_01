
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { TradeProposal, User } from '../types';

interface DashboardProps {
  proposals: TradeProposal[];
  users: User[];
  priceHistory: { time: string; price: number }[];
  onMine: () => void;
  isMining: boolean;
  aiInsight: string;
  currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ proposals, users, priceHistory, onMine, isMining, aiInsight, currentUser }) => {
  const topWealthy = users
    .filter(u => u.role === 'trader')
    .sort((a, b) => b.coinBalance - a.coinBalance)
    .slice(0, 6)
    .map(u => ({ name: u.name.split(' ')[0], wealth: u.coinBalance / 100 }));

  const COLORS = ['#F59E0B', '#10B981', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899'];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      
      {/* AI NEURAL INSIGHT CARD */}
      <div className="relative group overflow-hidden rounded-[2.5rem] border border-orange-500/30 bg-gray-900/60 p-1 flex items-center shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-600/5 to-transparent"></div>
        <div className="w-20 h-20 bg-orange-600 flex items-center justify-center rounded-[2rem] m-2 shadow-lg shrink-0">
           <i className="fas fa-brain text-white text-2xl animate-pulse"></i>
        </div>
        <div className="px-6 py-4 flex-1">
           <div className="flex items-center space-x-2 mb-1">
             <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.3em]">Neural Advisor 2.5</span>
             <span className="w-1 h-1 bg-gray-700 rounded-full"></span>
             <span className="text-[9px] text-gray-500 uppercase font-bold">Real-time Analysis</span>
           </div>
           <p className="text-gray-200 text-sm font-medium leading-relaxed italic">
             "{aiInsight}"
           </p>
        </div>
        <div className="hidden lg:flex flex-col items-end pr-8 text-right opacity-40">
           <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Model Latency</span>
           <span className="text-xs font-mono text-orange-500">142ms</span>
        </div>
      </div>

      {/* Constraints Legend Slide */}
      <div className="bg-gray-900/60 border border-gray-800 p-8 rounded-[2.5rem] shadow-2xl overflow-hidden relative group">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-orange-600/5 blur-[80px] rounded-full"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            <h3 className="text-xl font-black text-white mb-4 flex items-center">
              <i className="fas fa-microscope mr-3 text-orange-500"></i>
              Scientific Scoring Framework
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-mono text-xs">
              <div className="p-4 bg-black/30 rounded-2xl border border-gray-800">
                <p className="text-orange-500 font-bold mb-2 uppercase tracking-widest">Prosumer Utility (S<sup>P</sup>)</p>
                <p className="text-gray-400">w<sub>p</sub>×Price + w<sub>q</sub>×Qty + w<sub>MP</sub>×MarketPower</p>
              </div>
              <div className="p-4 bg-black/30 rounded-2xl border border-gray-800">
                <p className="text-blue-500 font-bold mb-2 uppercase tracking-widest">Consumer Utility (S<sup>C</sup>)</p>
                <p className="text-gray-400">w<sub>p</sub>×Price + w<sub>q</sub>×Qty + w<sub>d</sub>×Distance + w<sub>c</sub>×CarbonPreference</p>
              </div>
            </div>
          </div>
          <div className="hidden lg:block w-px h-24 bg-gray-800 mx-4"></div>
          <div className="bg-gray-800/40 p-4 rounded-2xl border border-gray-700/50">
             <p className="text-[10px] text-gray-500 font-bold uppercase mb-2">Algorithm Goal</p>
             <p className="text-sm font-bold text-gray-200">Maximize Joint Utility Score</p>
             <p className="text-[9px] text-gray-600 mt-1">Multi-criteria pairing in O(n log n) latency</p>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Live Grid Price', val: `₹${priceHistory.length > 0 ? priceHistory[priceHistory.length-1].price.toFixed(2) : '4.50'}`, sub: 'Real-time Spot', color: 'text-orange-500' },
          { label: 'Portfolio Value', val: `₹${(currentUser.coinBalance / 100).toLocaleString()}`, sub: 'Settled Ledger', color: 'text-green-500' },
          { label: 'Node Capacity', val: `${currentUser.energyBalance}`, sub: 'mWh Storage', color: 'text-yellow-500' },
          { label: 'Market Power', val: `${(currentUser.marketPower * 100).toFixed(0)}%`, sub: 'Reliability Index', color: 'text-blue-500' }
        ].map((m, i) => (
          <div key={i} className="bg-gray-900/60 border border-gray-800/80 p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden group hover:border-gray-700 transition-all">
            <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em] mb-3">{m.label}</p>
            <div className="flex items-baseline space-x-2">
              <span className={`text-4xl font-black ${m.color}`}>{m.val}</span>
            </div>
            <p className="text-gray-600 text-[10px] font-bold uppercase mt-2">{m.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-gray-900/60 border border-gray-800/80 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h3 className="text-2xl font-black tracking-tight">Market Volatility</h3>
              <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Multi-Criteria Optimization Active</p>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={priceHistory}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="5 5" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="time" stroke="#4B5563" fontSize={10} axisLine={false} tickLine={false} dy={15} fontStyle="bold" />
                <YAxis domain={['dataMin - 0.1', 'dataMax + 0.1']} stroke="#4B5563" fontSize={10} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val.toFixed(2)}`} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.95)', border: '1px solid #374151', borderRadius: '20px', backdropFilter: 'blur(10px)' }} />
                <Area type="monotone" dataKey="price" stroke="#F59E0B" strokeWidth={5} fillOpacity={1} fill="url(#colorPrice)" animationDuration={1500} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-900/60 border border-gray-800/80 p-10 rounded-[3rem] shadow-2xl">
          <h3 className="text-2xl font-black mb-10 tracking-tight text-center lg:text-left">Capital Leaderboard</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topWealthy} layout="vertical" margin={{ left: -10 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#9CA3AF" fontSize={10} width={80} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.03)'}} />
                <Bar dataKey="wealth" radius={[0, 15, 15, 0]} barSize={25}>
                  {topWealthy.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-gray-900/40 border border-gray-800/80 rounded-[3.5rem] overflow-hidden shadow-2xl pb-4">
        <div className="p-10 border-b border-gray-800/60 flex flex-col sm:flex-row justify-between items-center bg-gray-900/20 backdrop-blur-3xl gap-6">
          <div className="text-center sm:text-left">
            <h3 className="text-3xl font-black tracking-tight">Trade Pipe (Multi-Criteria)</h3>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-2">Ranked by Aggregate Utility Score</p>
          </div>
          {currentUser.role === 'admin' && (
             <button
              onClick={onMine}
              disabled={proposals.length === 0 || isMining}
              className={`group relative px-12 py-5 rounded-[1.5rem] font-black uppercase tracking-[0.2em] transition-all overflow-hidden ${
                proposals.length === 0 || isMining ? 'bg-gray-800 text-gray-600' : 'bg-white text-black hover:scale-105 shadow-[0_20px_40px_rgba(249,115,22,0.15)]'
              }`}
            >
              <span className="relative z-10">{isMining ? 'Encrypting...' : 'Sign Score Batch'}</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-gray-600 text-[11px] uppercase font-black tracking-[0.25em] bg-black/20">
                <th className="px-10 py-6 border-b border-gray-800/50">Node Pairing</th>
                <th className="px-10 py-6 border-b border-gray-800/50 text-center">Energy</th>
                <th className="px-10 py-6 border-b border-gray-800/50">Unit Value</th>
                <th className="px-10 py-6 border-b border-gray-800/50 text-center">Score (S)</th>
                <th className="px-10 py-6 border-b border-gray-800/50 text-right">Settlement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/30">
              {proposals.map((p, i) => (
                <tr key={i} className="hover:bg-orange-500/[0.03] transition-colors group">
                  <td className="px-10 py-8">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-gray-300 uppercase">{users.find(u => u.id === p.sellerId)?.name}</span>
                      <i className="fas fa-arrow-down text-[10px] text-gray-700 my-1 ml-2"></i>
                      <span className="text-xs font-black text-orange-500 uppercase">{users.find(u => u.id === p.buyerId)?.name}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-center">
                    <span className="bg-gray-900 border border-gray-800 px-4 py-2 rounded-xl text-sm font-black text-yellow-500">{p.amount} <span className="text-[10px] opacity-50">mWh</span></span>
                  </td>
                  <td className="px-10 py-8 text-gray-400 font-black text-sm">₹{(p.pricePerUnit / 100).toFixed(2)}</td>
                  <td className="px-10 py-8 text-center">
                    <div className={`inline-block px-4 py-1 rounded-full text-xs font-black border ${p.score > 0.7 ? 'bg-green-600/10 text-green-500 border-green-500/20' : 'bg-orange-600/10 text-orange-500 border-orange-500/20'}`}>
                       {(p.score * 10).toFixed(1)}
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right font-black text-xl text-white">₹{(p.totalPrice / 100).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
