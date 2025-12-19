
import React from 'react';

interface SidebarProps {
  activeTab: 'dashboard' | 'blockchain' | 'users';
  setActiveTab: (tab: 'dashboard' | 'blockchain' | 'users') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col p-4">
      <div className="mb-10 flex items-center space-x-3 px-2">
        <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-orange-900/20">
          <i className="fas fa-bolt text-xl"></i>
        </div>
        <span className="font-bold text-lg tracking-tight">SOLAR GRID</span>
      </div>

      <nav className="flex-1 space-y-2">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            activeTab === 'dashboard' ? 'bg-gray-800 text-orange-400 border border-gray-700' : 'text-gray-400 hover:bg-gray-800'
          }`}
        >
          <i className="fas fa-chart-line w-5"></i>
          <span>Dashboard</span>
        </button>
        <button
          onClick={() => setActiveTab('blockchain')}
          className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            activeTab === 'blockchain' ? 'bg-gray-800 text-orange-400 border border-gray-700' : 'text-gray-400 hover:bg-gray-800'
          }`}
        >
          <i className="fas fa-link w-5"></i>
          <span>Ledger Explorer</span>
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            activeTab === 'users' ? 'bg-gray-800 text-orange-400 border border-gray-700' : 'text-gray-400 hover:bg-gray-800'
          }`}
        >
          <i className="fas fa-users w-5"></i>
          <span>Market Agents</span>
        </button>
      </nav>

      <div className="mt-auto bg-gray-800/50 p-4 rounded-xl border border-gray-700/50">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <span className="text-xs font-bold">AD</span>
          </div>
          <div>
            <p className="text-sm font-bold">Grid Admin</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest">Enterprise Mode</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
