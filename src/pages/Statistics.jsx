import React from 'react';
import GenreDashboard from '../components/GenreDashboard';

export default function Statistics() {
  return (
    <div className="p-8 h-full overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-100">Statistik Network</h2>
        <p className="text-slate-400">
          Tren rilis, efektivitas format, label & artis teratas per genre (data Colab BI)
        </p>
      </div>

      <GenreDashboard />
    </div>
  );
}
