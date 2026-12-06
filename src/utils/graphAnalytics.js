// Port dari logika pandas + networkx di notebook Colab (Milestone BI) ke JavaScript.
// Semua angka di dashboard dihitung dari networkData.json, tidak ada data dummy.
import networkData from '../data/networkData.json';

export const ALL_GENRES = 'Semua Genre';

const toYear = (value) => {
  if (value === undefined || value === null) return null;
  const m = String(value).match(/(\d{4})/);
  return m ? Number(m[1]) : null;
};

const countBy = (items, keyFn) => {
  const map = new Map();
  for (const item of items) {
    const key = keyFn(item);
    map.set(key, (map.get(key) || 0) + 1);
  }
  return map;
};

// Padanan value_counts().head(n): urut menurun, tie dipertahankan sesuai urutan kemunculan.
const topCounts = (items, keyFn, n) =>
  [...countBy(items, keyFn).entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

let cache = null;

export function getAnalytics() {
  if (cache) return cache;

  const rawNodes = networkData.nodes || [];
  const rawEdges = networkData.links || networkData.edges || [];

  // ---- Tahap 2: preprocessing node ----
  const nodes = rawNodes.map((n) => {
    const releaseYear = toYear(n.release_date);
    const notorietyYear = toYear(n.notoriety_date);
    return {
      id: n.id,
      type: n['Node Type'] || 'Unknown',
      name: n.name !== undefined ? String(n.name) : `Node ${n.id}`,
      genre: n.genre || 'Unknown',
      notable: n.notable === true,
      single: n.single === true,
      releaseYear,
      delay:
        releaseYear !== null && notorietyYear !== null ? notorietyYear - releaseYear : null,
    };
  });
  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  // ---- Tahap 3: degree (setara G.degree / in_degree / out_degree pada MultiDiGraph) ----
  const degree = new Map();
  const adjacency = new Map(); // id -> Set(id tetangga, arah masuk & keluar)
  const edges = [];
  for (const e of rawEdges) {
    if (e.source === undefined || e.target === undefined) continue;
    if (!nodeById.has(e.source) || !nodeById.has(e.target)) continue;
    edges.push({ source: e.source, target: e.target, type: e['Edge Type'] || '' });
    degree.set(e.source, (degree.get(e.source) || 0) + 1);
    degree.set(e.target, (degree.get(e.target) || 0) + 1);
    if (!adjacency.has(e.source)) adjacency.set(e.source, new Set());
    if (!adjacency.has(e.target)) adjacency.set(e.target, new Set());
    adjacency.get(e.source).add(e.target);
    adjacency.get(e.target).add(e.source);
  }
  for (const n of nodes) n.totalDegree = degree.get(n.id) || 0;

  // ---- Peta karya -> label & karya -> artis (sel 14 Colab) ----
  const workToLabel = new Map();
  for (const e of edges) {
    if (e.type !== 'RecordedBy' && e.type !== 'DistributedBy') continue;
    const label = nodeById.get(e.target);
    if (!label || label.type !== 'RecordLabel') continue;
    if (!workToLabel.has(e.source)) workToLabel.set(e.source, label.name); // drop_duplicates(source)
  }

  const works = nodes
    .filter((n) => n.type === 'Song' || n.type === 'Album')
    .map((n) => ({ ...n, recordLabel: workToLabel.get(n.id) || 'Independent / Unknown' }));
  const workById = new Map(works.map((w) => [w.id, w]));

  const workArtist = []; // { artist, genre }
  for (const e of edges) {
    if (e.type !== 'PerformerOf' && e.type !== 'ComposerOf' && e.type !== 'ProducerOf') continue;
    const artist = nodeById.get(e.source);
    const work = workById.get(e.target);
    if (!artist || !work) continue;
    if (artist.type !== 'Person' && artist.type !== 'MusicalGroup') continue;
    workArtist.push({ artist: artist.name, genre: work.genre });
  }

  const genres = [
    ALL_GENRES,
    ...[...new Set(works.map((w) => w.genre))].filter((g) => g !== 'Unknown').sort(),
  ];

  // ---- Agregat per genre: 6 panel dashboard ----
  const genreCache = new Map();
  const getGenreStats = (genre) => {
    if (genreCache.has(genre)) return genreCache.get(genre);

    const dff = genre === ALL_GENRES ? works : works.filter((w) => w.genre === genre);
    const dfa = genre === ALL_GENRES ? workArtist : workArtist.filter((a) => a.genre === genre);

    const total = dff.length;
    const notable = dff.filter((w) => w.notable).length;
    const delays = dff.map((w) => w.delay).filter((d) => d !== null && d >= 0);
    const avgDelay = delays.length
      ? Math.round((delays.reduce((a, b) => a + b, 0) / delays.length) * 100) / 100
      : 0;

    // Panel 1: tren rilis per tahun (stacked notable / non-notable)
    const byYear = new Map();
    for (const w of dff) {
      if (w.releaseYear === null) continue;
      const row = byYear.get(w.releaseYear) || { year: w.releaseYear, notable: 0, nonNotable: 0 };
      if (w.notable) row.notable += 1;
      else row.nonNotable += 1;
      byYear.set(w.releaseYear, row);
    }
    const yearly = [...byYear.values()].sort((a, b) => a.year - b.year);

    // Panel 2: single vs album
    const fmt = { false: { nonNotable: 0, notable: 0 }, true: { nonNotable: 0, notable: 0 } };
    for (const w of dff) fmt[w.single][w.notable ? 'notable' : 'nonNotable'] += 1;
    const format = [
      { name: 'Album / Non-Single', ...fmt.false },
      { name: 'Single', ...fmt.true },
    ].filter((r) => r.notable + r.nonNotable > 0);

    // Panel 3 & 4: top 10 (urut dari terbesar ke terkecil; chart horizontal menampilkan dari atas)
    const topLabels = topCounts(
      dff.filter((w) => w.recordLabel !== 'Independent / Unknown'),
      (w) => w.recordLabel,
      10,
    ).map(([name, value]) => ({ name, value }));
    const topArtists = topCounts(dfa, (a) => a.artist, 10).map(([name, value]) => ({ name, value }));

    // Panel 5: distribusi jeda rilis -> notable (10 nilai jeda terkecil)
    const delayCounts = [...countBy(delays, (d) => d).entries()]
      .sort((a, b) => a[0] - b[0])
      .slice(0, 10)
      .map(([d, value]) => ({ name: `${d} thn`, value }));

    // Panel 6: proporsi Song vs Album
    const typeCounts = countBy(dff, (w) => w.type);
    const typeShare = ['Song', 'Album']
      .filter((t) => typeCounts.has(t))
      .map((t) => ({ name: t, value: typeCounts.get(t) }));

    const stats = {
      total,
      notable,
      notablePct: total > 0 ? (notable / total) * 100 : 0,
      avgDelay,
      yearly,
      format,
      topLabels,
      topArtists,
      delayCounts,
      typeShare,
    };
    genreCache.set(genre, stats);
    return stats;
  };

  // ---- KPI global (Overview) ----
  const typeCount = countBy(nodes, (n) => n.type);
  const kpi = {
    totalNodes: nodes.length,
    totalEdges: edges.length,
    songs: typeCount.get('Song') || 0,
    albums: typeCount.get('Album') || 0,
    artists: (typeCount.get('Person') || 0) + (typeCount.get('MusicalGroup') || 0),
    labels: typeCount.get('RecordLabel') || 0,
    notablePct: getGenreStats(ALL_GENRES).notablePct,
  };

  // ---- Ego-network (sel 11 Colab) ----
  const topEntities = [...nodes].sort((a, b) => b.totalDegree - a.totalDegree).slice(0, 25);

  const findByName = (query) => {
    const q = query.trim().toLowerCase();
    if (!q) return { exact: null, suggestions: [] };
    const exact = nodes.find((n) => n.name.toLowerCase() === q) || null;
    if (exact) return { exact, suggestions: [] };
    const suggestions = nodes.filter((n) => n.name.toLowerCase().includes(q)).slice(0, 5);
    return { exact: null, suggestions };
  };

  const getEgoNetwork = (centerId, maxNeighbors = 65) => {
    const center = nodeById.get(centerId);
    if (!center) return null;
    const neighborIds = [...(adjacency.get(centerId) || [])]
      .filter((id) => id !== centerId)
      .sort((a, b) => a - b)
      .slice(0, maxNeighbors);
    const included = new Set([centerId, ...neighborIds]);
    const egoEdges = edges.filter((e) => included.has(e.source) && included.has(e.target));
    return {
      center,
      nodes: [...included].map((id) => nodeById.get(id)),
      edges: egoEdges,
    };
  };

  cache = { genres, getGenreStats, kpi, topEntities, findByName, getEgoNetwork };
  return cache;
}
