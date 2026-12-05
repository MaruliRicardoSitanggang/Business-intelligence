import React from 'react';
import { Database, Share2, Users, Music } from 'lucide-react';
import KPICard from '../components/KPICard';
import networkData from '../data/networkData.json';
import KnowledgeGraph from '../components/KnowledgeGraph'; 

export default function Overview() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-100">Ego-Network Overview</h2>
        <p className="text-slate-400">Analisis koneksi label rekaman dan entitas musik (Data Colab BI)</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <KPICard 
          title="Total Nodes" 
          value={networkData.nodes.length} 
          subtitle="Entitas dalam network" 
          icon={Database} 
          colorClass="bg-blue-500" 
        />
        <KPICard 
          title="Total Edges" 
          value={networkData.links.length} 
          subtitle="Koneksi terjalin" 
          icon={Share2} 
          colorClass="bg-purple-500" 
        />
        <KPICard 
          title="Top Record Label" 
          value="Echo Chamber" 
          subtitle="224 koneksi aktif" 
          icon={Music} 
          colorClass="bg-red-500" 
        />
        <KPICard 
          title="Active Persons" 
          value="2" 
          subtitle="Produser / Artis" 
          icon={Users} 
          colorClass="bg-green-500" 
        />
      </div>

      {/* Network Graph Area */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 flex flex-col h-[600px] overflow-hidden shadow-lg">
        <div className="px-6 py-4 border-b border-slate-700 bg-slate-800/80 flex gap-4 text-sm font-medium z-10">
          <span className="text-slate-200">⚪ Pusat</span>
          <span className="text-blue-400">🔵 Person</span>
          <span className="text-green-400">🟢 Song</span>
          <span className="text-red-400">🔴 Record Label</span>
          <span className="text-purple-400">🟣 Musical Group</span>
        </div>
        
        <div className="flex-1 bg-slate-900/50 relative">
            <KnowledgeGraph /> 
        </div>
      </div>
    </div>
  );
}