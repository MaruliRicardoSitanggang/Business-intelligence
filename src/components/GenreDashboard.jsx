import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { getAnalytics, ALL_GENRES } from '../utils/graphAnalytics';

// Gaya "plotly_white" seperti di Colab
const GRID = '#E5ECF6';
const AXIS = '#2a3f5f';
const TICK = { fill: AXIS, fontSize: 11 };
const TOOLTIP_STYLE = { borderRadius: 6, borderColor: '#cbd5e1', fontSize: 12 };

const shorten = (s, max = 24) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

function Panel({ title, empty, children }) {
  return (
    <div>
      <h4 className="text-center text-[15px] font-semibold text-[#2a3f5f] mb-2">{title}</h4>
      <div className="h-72">
        {empty ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">
            Tidak ada data untuk genre ini
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function HorizontalBars({ data, color }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid stroke={GRID} horizontal={false} />
        <XAxis type="number" tick={TICK} stroke={GRID} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          width={150}
          tick={TICK}
          stroke={GRID}
          interval={0}
          tickFormatter={(v) => shorten(v)}
        />
        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#e2e8f0', opacity: 0.5 }} />
        <Bar dataKey="value" name="Jumlah" fill={color} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function GenreDashboard() {
  const analytics = useMemo(() => getAnalytics(), []);
  const [genre, setGenre] = useState(ALL_GENRES);
  const stats = useMemo(() => analytics.getGenreStats(genre), [analytics, genre]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 text-slate-800">
      {/* Judul + KPI ringkas + filter genre */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-[#2a3f5f]">
            MUSIC KNOWLEDGE GRAPH DASHBOARD — {genre.toUpperCase()}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Total Karya: <b>{stats.total.toLocaleString('en-US')}</b> | Notable:{' '}
            <b>
              {stats.notable.toLocaleString('en-US')} ({stats.notablePct.toFixed(1)}%)
            </b>{' '}
            | Rata-rata Jeda Rilis ke Notable: <b>{stats.avgDelay} thn</b>
          </p>
        </div>

        <label className="flex items-center gap-2 text-[13px] font-bold text-slate-800">
          Filter Genre:
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="bg-slate-50 border border-slate-400 rounded px-3 py-1.5 text-xs font-normal focus:outline-none focus:border-blue-500"
          >
            {analytics.genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-8">
        {/* 1. Tren rilis (RQ1) */}
        <Panel title="1. Tren Rilis & Karya Notable per Tahun (RQ1)" empty={stats.yearly.length === 0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.yearly} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="year" tick={TICK} stroke={GRID} minTickGap={16} />
              <YAxis tick={TICK} stroke={GRID} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#e2e8f0', opacity: 0.5 }} />
              <Legend verticalAlign="top" align="right" iconType="square" wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="nonNotable" name="Non-Notable" stackId="a" fill="#94a3b8" />
              <Bar dataKey="notable" name="Notable" stackId="a" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        {/* 2. Single vs Album (RQ3) */}
        <Panel title="2. Efektivitas Format: Single vs Album (RQ3)" empty={stats.format.length === 0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.format} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="name" tick={TICK} stroke={GRID} />
              <YAxis tick={TICK} stroke={GRID} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#e2e8f0', opacity: 0.5 }} />
              <Legend verticalAlign="top" align="right" iconType="square" wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="nonNotable" name="Non-Notable" stackId="a" fill="#cbd5e1" />
              <Bar dataKey="notable" name="Notable" stackId="a" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        {/* 3. Top 10 label (RQ4) */}
        <Panel title="3. Top 10 Record Label Paling Aktif (RQ4)" empty={stats.topLabels.length === 0}>
          <HorizontalBars data={stats.topLabels} color="#f59e0b" />
        </Panel>

        {/* 4. Top 10 artis (RQ2) */}
        <Panel
          title="4. Top 10 Artis / Grup Musik Paling Produktif (RQ2)"
          empty={stats.topArtists.length === 0}
        >
          <HorizontalBars data={stats.topArtists} color="#06b6d4" />
        </Panel>

        {/* 5. Jeda rilis -> notable (RQ3) */}
        <Panel
          title="5. Distribusi Jeda Waktu Rilis ke Notable (RQ3)"
          empty={stats.delayCounts.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.delayCounts} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="name" tick={TICK} stroke={GRID} />
              <YAxis tick={TICK} stroke={GRID} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#e2e8f0', opacity: 0.5 }} />
              <Bar dataKey="value" name="Jumlah karya" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        {/* 6. Song vs Album (donut hole 0.45) */}
        <Panel title="6. Proporsi Tipe Karya: Song vs Album" empty={stats.typeShare.length === 0}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.typeShare}
                dataKey="value"
                nameKey="name"
                innerRadius="45%"
                outerRadius="80%"
                stroke="#ffffff"
                strokeWidth={1}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
              >
                {stats.typeShare.map((entry) => (
                  <Cell key={entry.name} fill={entry.name === 'Song' ? '#3b82f6' : '#8b5cf6'} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  );
}
