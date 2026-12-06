import React, { useMemo } from 'react';
import { Music, Disc, Users, Tag, Star } from 'lucide-react';
import KPICard from '../components/KPICard';
import EgoNetwork from '../components/EgoNetwork';
import { getAnalytics } from '../utils/graphAnalytics';

const fmt = (n) => n.toLocaleString('id-ID');

export default function Overview() {
  const { kpi } = useMemo(() => getAnalytics(), []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-100">Ego-Network Overview</h2>
        <p className="text-slate-400">
          Analisis koneksi label rekaman dan entitas musik (Data Colab BI) · {fmt(kpi.totalNodes)} node ·{' '}
          {fmt(kpi.totalEdges)} relasi
        </p>
      </div>

      {/* KPI Summary Cards (sama dengan rancangan dashboard di Colab) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <KPICard
          title="Total Lagu"
          value={fmt(kpi.songs)}
          subtitle="Entitas Song"
          icon={Music}
          colorClass="bg-green-500"
        />
        <KPICard
          title="Total Album"
          value={fmt(kpi.albums)}
          subtitle="Entitas Album"
          icon={Disc}
          colorClass="bg-yellow-500"
        />
        <KPICard
          title="Total Artis"
          value={fmt(kpi.artists)}
          subtitle="Person & Musical Group"
          icon={Users}
          colorClass="bg-blue-500"
        />
        <KPICard
          title="Total Label"
          value={fmt(kpi.labels)}
          subtitle="Record Label"
          icon={Tag}
          colorClass="bg-red-500"
        />
        <KPICard
          title="Karya Notable"
          value={`${kpi.notablePct.toFixed(1)}%`}
          subtitle="Dari lagu & album"
          icon={Star}
          colorClass="bg-purple-500"
        />
      </div>

      {/* Ego-Network Explorer */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 h-[780px] overflow-hidden shadow-lg">
        <EgoNetwork />
      </div>
    </div>
  );
}
