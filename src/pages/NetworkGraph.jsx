import React from 'react';
import EgoNetwork from '../components/EgoNetwork';

export default function NetworkGraph() {
  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-100">Interactive Ego-Network</h2>
        <p className="text-slate-400">
          Jaringan koneksi langsung (hingga 65 tetangga) dari artis, grup, atau label pilihan Anda
        </p>
      </div>
      <div className="flex-1 bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden min-h-[700px]">
        <EgoNetwork />
      </div>
    </div>
  );
}
