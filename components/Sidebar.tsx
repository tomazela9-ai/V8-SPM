import React from 'react';
import { LayoutDashboard, Wallet, Briefcase, FileText, Settings, Database, Hexagon } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  logoUrl?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, logoUrl }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Visão Geral', icon: <LayoutDashboard size={20} /> },
    { id: 'budget', label: 'Orçamento', icon: <Wallet size={20} /> },
    { id: 'portfolio', label: 'Portfolio & Demanda', icon: <Briefcase size={20} /> },
    { id: 'contracts', label: 'Contratos', icon: <FileText size={20} /> },
    { id: 'settings', label: 'Cadastros', icon: <Database size={20} /> },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen shadow-xl z-20">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
           <div className={`w-10 h-10 ${!logoUrl ? 'bg-gradient-to-tr from-blue-600 to-cyan-500' : 'bg-transparent'} rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30 shrink-0 overflow-hidden`}>
             {logoUrl ? (
               <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
             ) : (
               <Hexagon className="text-white" size={24} fill="currentColor" fillOpacity={0.2} />
             )}
           </div>
           <div>
             <h1 className="text-xl font-bold tracking-tight text-white leading-none">V8</h1>
             <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-1">Gestão de Portfolio</p>
           </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="font-medium text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
            activeTab === 'settings'
              ? 'bg-slate-800 text-white'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Settings size={20} />
          <span className="font-medium text-sm">Configurações</span>
        </button>
        <div className="mt-4 px-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold ring-2 ring-slate-800">
            JD
          </div>
          <div>
            <div className="text-sm font-medium text-slate-200">John Doe</div>
            <div className="text-xs text-slate-500">CIO</div>
          </div>
        </div>
      </div>
    </div>
  );
};