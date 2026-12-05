import React from 'react';

export default function KPICard({ title, value, subtitle, icon: Icon, colorClass }) {
  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 flex items-start justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-100">{value}</h3>
        <p className="text-slate-500 text-sm mt-2">{subtitle}</p>
      </div>
      <div className={`p-3 rounded-lg ${colorClass}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  );
}