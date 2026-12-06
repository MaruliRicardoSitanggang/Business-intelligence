import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Network } from 'vis-network';
import { getAnalytics } from '../utils/graphAnalytics';
import { useSearch } from '../context/SearchContext';

// Warna sama persis dengan color_map di Colab (sel 11)
const COLOR_MAP = {
  Person: '#38bdf8',
  MusicalGroup: '#a855f7',
  Song: '#4ade80',
  Album: '#facc15',
  RecordLabel: '#f87171',
};

const LEGEND = [
  { label: 'Pusat', color: '#ffffff' },
  { label: 'Person', color: COLOR_MAP.Person },
  { label: 'MusicalGroup', color: COLOR_MAP.MusicalGroup },
  { label: 'Song', color: COLOR_MAP.Song },
  { label: 'Album', color: COLOR_MAP.Album },
  { label: 'RecordLabel', color: COLOR_MAP.RecordLabel },
];

const buildTooltip = (n) => {
  const el = document.createElement('div');
  el.style.whiteSpace = 'pre';
  el.textContent =
    `Nama: ${n.name}\n` +
    `Tipe: ${n.type}\n` +
    `Genre: ${n.genre}\n` +
    `Notable: ${n.notable ? 'True' : 'False'}\n` +
    `Total Koneksi: ${n.totalDegree}`;
  return el;
};

export default function EgoNetwork() {
  const analytics = useMemo(() => getAnalytics(), []);
  const { searchQuery, setSearchQuery } = useSearch();

  const [selectedId, setSelectedId] = useState(analytics.topEntities[0]?.id);
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  const containerRef = useRef(null);

  // Kotak "Cari Nama" memakai state yang sama dengan search di Header; tunggu user selesai mengetik.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const query = debouncedQuery.trim();
  const lookup = useMemo(() => (query ? analytics.findByName(query) : null), [analytics, query]);

  // Nama manual menang atas dropdown (sama seperti perilaku Colab)
  const centerId = lookup ? lookup.exact?.id ?? null : selectedId;
  const ego = useMemo(
    () => (centerId !== null && centerId !== undefined ? analytics.getEgoNetwork(centerId) : null),
    [analytics, centerId],
  );

  useEffect(() => {
    if (!ego || !containerRef.current) return undefined;

    const nodes = ego.nodes.map((n) => {
      const isCenter = n.id === ego.center.id;
      return {
        id: n.id,
        label: n.name,
        title: buildTooltip(n),
        color: isCenter ? '#ffffff' : COLOR_MAP[n.type] || '#94a3b8',
        size: isCenter ? 32 : n.notable ? 18 : 12,
      };
    });

    const edges = ego.edges.map((e) => ({
      from: e.source,
      to: e.target,
      label: e.type,
      title: e.type,
      arrows: 'to',
      color: '#64748b',
      font: { size: 9, color: '#cbd5e1', strokeWidth: 0 },
    }));

    const network = new Network(
      containerRef.current,
      { nodes, edges },
      {
        nodes: { shape: 'dot', font: { color: '#ffffff', size: 14 } },
        edges: { width: 1 },
        // Setara net.repulsion(node_distance=150, central_gravity=0.25, spring_length=130) di PyVis
        physics: {
          solver: 'repulsion',
          repulsion: {
            nodeDistance: 150,
            centralGravity: 0.25,
            springLength: 130,
            springConstant: 0.05,
            damping: 0.09,
          },
          stabilization: { iterations: 200 },
        },
        interaction: { hover: true, tooltipDelay: 200 },
      },
    );

    // Klik dua kali pada node = jadikan node itu pusat ego-network baru
    network.on('doubleClick', (params) => {
      if (params.nodes.length > 0) {
        setSearchQuery('');
        setDebouncedQuery('');
        setSelectedId(params.nodes[0]);
      }
    });

    return () => network.destroy();
  }, [ego, setSearchQuery]);

  const handleDropdown = (e) => {
    setSearchQuery('');
    setDebouncedQuery('');
    setSelectedId(Number(e.target.value));
  };

  const pickSuggestion = (name) => {
    setSearchQuery(name);
    setDebouncedQuery(name);
  };

  const quickValue = analytics.topEntities.some((n) => n.id === centerId) ? centerId : '';

  return (
    <div className="flex flex-col h-full">
      {/* Kontrol: Pilihan Cepat + Cari Nama */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4 border-b border-slate-700">
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <span className="font-medium">Pilihan Cepat:</span>
          <select
            value={quickValue}
            onChange={handleDropdown}
            className="w-[420px] max-w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {quickValue === '' && (
              <option value="" disabled>
                — hasil pencarian —
              </option>
            )}
            {analytics.topEntities.map((n) => (
              <option key={n.id} value={n.id}>
                {`${n.name} (${n.type} — ${n.totalDegree} koneksi)`}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-300">
          <span className="font-medium">Cari Nama:</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ketik nama bebas..."
            className="w-[320px] max-w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </label>
      </div>

      {/* Header + legenda (sama dengan bar di atas iframe Colab) */}
      {ego && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-3 bg-slate-800 text-white text-[13px]">
          <b>
            Ego-Network: {ego.center.name} ({ego.center.type})
          </b>
          <span className="text-slate-500">|</span>
          {LEGEND.map((l) => (
            <span key={l.label} className="flex items-center gap-1.5">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: l.color }}
              />
              {l.label}
            </span>
          ))}
        </div>
      )}

      {/* Kanvas graf */}
      <div className="flex-1 relative min-h-[450px] bg-[#0f172a]">
        <div ref={containerRef} className="absolute inset-0 outline-none" />

        {ego && (
          <p className="absolute bottom-2 left-4 text-xs text-slate-500 pointer-events-none">
            {ego.nodes.length - 1} tetangga · {ego.edges.length} relasi · klik dua kali node untuk
            menjadikannya pusat
          </p>
        )}

        {!ego && lookup && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center bg-[#0f172a]">
            {lookup.suggestions.length === 0 ? (
              <p className="text-red-500">
                <b>&apos;{query}&apos;</b> tidak ditemukan di dataset.
              </p>
            ) : (
              <>
                <p className="text-amber-500">
                  Nama persis tidak ditemukan. Mungkin maksud Anda:
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {lookup.suggestions.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => pickSuggestion(s.name)}
                      className="px-3 py-1 rounded-full bg-slate-800 border border-slate-600 text-slate-200 text-sm hover:border-amber-500 transition-colors"
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
