import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Download, ChevronLeft, ChevronRight, ArrowUpDown, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';

const PAGE_SIZE = 20;

export default function Results() {
    const { results, summary, uploadedFileName } = useApp();
    const [search, setSearch] = useState('');
    const [filterLevel, setFilterLevel] = useState('all');
    const [sortField, setSortField] = useState('Risk_Score');
    const [sortDir, setSortDir] = useState('desc');
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState(null);

    const filtered = useMemo(() => {
        let data = [...results];
        if (search) data = data.filter(r => (r.Container_ID || '').toLowerCase().includes(search.toLowerCase()));
        if (filterLevel !== 'all') data = data.filter(r => r.Risk_Level === filterLevel);
        data.sort((a, b) => {
            const aVal = a[sortField] ?? 0;
            const bVal = b[sortField] ?? 0;
            return sortDir === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
        });
        return data;
    }, [results, search, filterLevel, sortField, sortDir]);

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const toggleSort = (field) => {
        if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortField(field); setSortDir('desc'); }
        setPage(1);
    };

    const handleDownload = () => {
        window.open('/api/download-predictions', '_blank');
    };

    if (!results.length) {
        return (
            <div className="page-bg" style={{ padding: 28, maxWidth: 1200, margin: '0 auto' }}>
                <GlassCard style={{ textAlign: 'center', padding: '60px 32px' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 15, fontWeight: 600 }}>No results available</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Upload and analyze a dataset first.</p>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="page-bg" style={{ padding: 28, maxWidth: 1300, margin: '0 auto' }}>
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div>
                    <h1 style={{ color: 'var(--text-primary)', fontSize: 24, fontWeight: 800, margin: 0 }}>Prediction Results</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
                        {filtered.length} containers {uploadedFileName && `from ${uploadedFileName}`}
                    </p>
                </div>
                <button className="btn-primary" onClick={handleDownload} style={{ gap: 6 }}>
                    <Download size={16} /> Download CSV
                </button>
            </motion.div>

            {/* Summary bar */}
            {summary && (
                <GlassCard delay={0.05} style={{ marginBottom: 16, display: 'flex', gap: 24, padding: '14px 20px' }}>
                    <div><span style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}>Total</span> <span style={{ color: 'var(--text-primary)', fontWeight: 800, marginLeft: 6 }}>{summary.total}</span></div>
                    <div><span style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}>Critical</span> <span style={{ color: '#EF4444', fontWeight: 800, marginLeft: 6 }}>{summary.critical}</span></div>
                    <div><span style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}>Low</span> <span style={{ color: '#22C55E', fontWeight: 800, marginLeft: 6 }}>{summary.low}</span></div>
                    <div><span style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}>Avg Score</span> <span style={{ color: '#F59E0B', fontWeight: 800, marginLeft: 6 }}>{(summary.avg_score * 100).toFixed(1)}%</span></div>
                </GlassCard>
            )}

            {/* Controls */}
            <GlassCard delay={0.1} style={{ marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', padding: '12px 16px' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                        className="input-dark"
                        placeholder="Search by Container ID..."
                        value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                        style={{ paddingLeft: 34, height: 36 }}
                    />
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                    {['all', 'Critical', 'Low'].map(f => (
                        <button
                            key={f}
                            onClick={() => { setFilterLevel(f); setPage(1); }}
                            style={{
                                padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                                background: filterLevel === f ? 'rgba(14,165,233,0.12)' : 'rgba(30,41,59,0.5)',
                                color: filterLevel === f ? '#0EA5E9' : 'var(--text-muted)',
                                fontSize: 12, fontWeight: 600, transition: 'all 150ms ease',
                            }}
                        >
                            {f === 'all' ? 'All' : f}
                        </button>
                    ))}
                </div>
            </GlassCard>

            {/* Table */}
            <GlassCard delay={0.15} style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table className="risk-table">
                        <thead>
                            <tr>
                                {[
                                    { key: 'Container_ID', label: 'Container ID' },
                                    { key: 'Risk_Score', label: 'Risk Score' },
                                    { key: 'Risk_Level', label: 'Risk Level' },
                                    { key: 'Origin_Country', label: 'Origin' },
                                    { key: 'Destination_Country', label: 'Destination' },
                                    { key: 'Explanation', label: 'Explanation' },
                                ].map(col => (
                                    <th key={col.key} onClick={() => toggleSort(col.key)} style={{ cursor: 'pointer', userSelect: 'none' }}>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                            {col.label}
                                            <ArrowUpDown size={10} style={{ opacity: sortField === col.key ? 1 : 0.3 }} />
                                        </span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {pageData.map((row, i) => (
                                <motion.tr
                                    key={row.Container_ID || i}
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.02 }}
                                    className={row.Risk_Level === 'Critical' ? 'row-critical' : 'row-low'}
                                    onClick={() => setSelected(row)}
                                >
                                    <td style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 12 }}>{row.Container_ID}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div className="progress-track" style={{ width: 60, height: 4 }}>
                                                <div className={row.Risk_Level === 'Critical' ? 'progress-fill-red' : 'progress-fill-green'} style={{ width: `${(row.Risk_Score || 0) * 100}%` }} />
                                            </div>
                                            <span style={{ fontSize: 12, fontWeight: 700, color: row.Risk_Level === 'Critical' ? '#EF4444' : '#22C55E' }}>
                                                {((row.Risk_Score || 0) * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={row.Risk_Level === 'Critical' ? 'badge-critical' : 'badge-low'}>
                                            <span className="badge-dot" style={{ background: row.Risk_Level === 'Critical' ? '#EF4444' : '#22C55E' }} />
                                            {row.Risk_Level}
                                        </span>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{row.Origin_Country || '-'}</td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{row.Destination_Country || '-'}</td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: 12, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {row.Explanation || '-'}
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid rgba(148,163,184,0.08)' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                        Page {page} of {totalPages} ({filtered.length} results)
                    </span>
                    <div style={{ display: 'flex', gap: 4 }}>
                        <button className="pagination-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                            <ChevronLeft size={14} />
                        </button>
                        {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                            let p;
                            if (totalPages <= 7) p = i + 1;
                            else if (page <= 4) p = i + 1;
                            else if (page >= totalPages - 3) p = totalPages - 6 + i;
                            else p = page - 3 + i;
                            return (
                                <button key={p} className={`pagination-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>
                                    {p}
                                </button>
                            );
                        })}
                        <button className="pagination-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                            <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            </GlassCard>

            {/* Detail panel */}
            <AnimatePresence>
                {selected && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', justifyContent: 'flex-end' }}
                        onClick={() => setSelected(null)}
                    >
                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} />
                        <motion.div
                            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            onClick={e => e.stopPropagation()}
                            style={{
                                position: 'relative', width: 400, maxWidth: '90vw', height: '100vh',
                                background: 'var(--bg-primary)', borderLeft: '1px solid var(--border)',
                                padding: 24, overflowY: 'auto',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <h3 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, margin: 0 }}>Container Details</h3>
                                <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
                            </div>

                            <div style={{ marginBottom: 20, textAlign: 'center' }}>
                                <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, fontFamily: 'monospace' }}>{selected.Container_ID}</p>
                                <p style={{
                                    color: selected.Risk_Level === 'Critical' ? '#EF4444' : '#22C55E',
                                    fontSize: 36, fontWeight: 900, margin: '8px 0',
                                }}>
                                    {((selected.Risk_Score || 0) * 100).toFixed(1)}%
                                </p>
                                <span className={selected.Risk_Level === 'Critical' ? 'badge-critical' : 'badge-low'}>
                                    <span className="badge-dot" style={{ background: selected.Risk_Level === 'Critical' ? '#EF4444' : '#22C55E' }} />
                                    {selected.Risk_Level} Risk
                                </span>
                            </div>

                            <div style={{ display: 'grid', gap: 8 }}>
                                {Object.entries(selected).filter(([k]) => !['_route', '__v'].includes(k)).map(([key, val]) => (
                                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(30,41,59,0.4)', borderRadius: 8 }}>
                                        <span style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 600 }}>{key}</span>
                                        <span style={{ color: 'var(--text-primary)', fontSize: 12, fontWeight: 500 }}>{typeof val === 'number' ? val.toFixed(4) : String(val)}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
