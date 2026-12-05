import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import networkData from '../data/networkData.json';

export default function Statistics() {
  // Gunakan 'Node Type' sebagai ganti 'group', dan random metrik untuk Bar Chart karena data aslimu tak punya bobot/connections
  const topNodes = [...networkData.nodes]
    .slice(0, 5) // Ambil 5 data pertama
    .map(node => ({
      label: node.name || `Node ${node.id}`,
      connections: Math.floor(Math.random() * 50) + 10 // Dummy data untuk visualisasi Bar
    }))
    .sort((a, b) => b.connections - a.connections);

  const groupCount = networkData.nodes.reduce((acc, node) => {
    const type = node['Node Type'] || 'Unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.keys(groupCount).map(key => ({
    name: key,
    value: groupCount[key]
  }));

  const COLORS = ['#f87171', '#4ade80', '#60a5fa', '#facc15', '#c084fc', '#fb923c'];

  return (
    <div className="p-8 h-full overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-100">Statistik Network</h2>
        <p className="text-slate-400">Distribusi node dan koneksi dari Knowledge Graph</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Top 5 Entitas (Sampel)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topNodes} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis dataKey="label" type="category" stroke="#94a3b8" width={120} tick={{fill: '#cbd5e1', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc', borderRadius: '0.5rem' }}
                  itemStyle={{ color: '#60a5fa' }}
                  cursor={{fill: '#334155', opacity: 0.4}}
                />
                <Bar dataKey="connections" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Distribusi Tipe Node</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem' }} itemStyle={{ color: '#e2e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-center flex-wrap gap-4 mt-4">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2 text-sm text-slate-300">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                {entry.name} ({entry.value})
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}