import React from 'react';
import KnowledgeGraph from '../components/KnowledgeGraph';

export default function NetworkGraph() {
  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-100">Full Network Graph</h2>
        <p className="text-slate-400">Tampilan penuh analisis Knowledge Graph</p>
      </div>
      <div className="flex-1 bg-slate-800 rounded-xl border border-slate-700 shadow-lg relative min-h-[600px]">
        <KnowledgeGraph />
      </div>
    </div>
  );
}