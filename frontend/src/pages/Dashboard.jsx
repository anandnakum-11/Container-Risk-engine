import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
    BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend, RadarChart, Radar, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { Shield, AlertTriangle, CheckCircle, Activity, TrendingUp, Loader2, Target, Crosshair, Download, Upload, BarChart3 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';
import { useNavigate } from 'react-router-dom';

/* Animated number counter */
function CountUp({ value, duration = 1200 }) {
    const [count, setCount] = useState(typeof value === 'number' ? 0 : value);
    const prev = useRef(0);
    useEffect(() => {
        if (typeof value !== 'number') { setCount(value); return; }
        const start = performance.now();
        const animate = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const v = Math.round(prev.current + (value - prev.current) * eased);
            setCount(v);
            if (t < 1) requestAnimationFrame(animate);
            else prev.current = value;
        };
        requestAnimationFrame(animate);
    }, [value, duration]);
    return <>{typeof count === 'number' ? count.toLocaleString() : count}</>;
}

const COLORS = ['#EF4444', '#22C55E'];
const METRIC_COLORS = ['#38BDF8', '#3B82F6', '#818CF8', '#F59E0B', '#34D399'];

export default function Dashboard() {
    const { results, summary, countryRisk, routeRisk, importerRisk } = useApp();
    const navigate = useNavigate();
    const [modelReady, setModelReady] = useState(false);
    const [metrics, setMetrics] = useState(null);

    useEffect(() => {
        axios.get('/api/status').then(r => setModelReady(r.data.trained)).catch(() => { });
    }, []);

    // Only fetch metrics after user has uploaded and analyzed data
    useEffect(() => {
        if (results.length > 0) {
            axios.get('/api/metrics').then(r => setMetrics(r.data)).catch(() => { });
        }
    }, [results]);

    const hasData = results.length > 0 && summary;

    const pieData = hasData ? [
        { name: 'Critical', value: summary.critical },
        { name: 'Low', value: summary.low },
    ] : [];

    // importerRisk comes from AppContext (set by Upload.jsx after CSV analysis)
    const localImporterRisk = hasData && (!importerRisk || importerRisk.length === 0) ? (() => {
        const map = {};
        results.filter(r => r.Risk_Level === 'Critical').forEach(r => {
            const imp = r.Importer_ID || 'Unknown';
            map[imp] = (map[imp] || 0) + 1;
        });
        return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([importer, count]) => ({ importer, count }));
    })() : [];
    const importerRiskData = (importerRisk && importerRisk.length > 0) ? importerRisk : localImporterRisk;

    const scoreDistribution = hasData ? (() => {
        const bins = [
            { range: '0-10%', count: 0 }, { range: '10-20%', count: 0 },
            { range: '20-30%', count: 0 }, { range: '30-40%', count: 0 },
            { range: '40-50%', count: 0 }, { range: '50-60%', count: 0 },
            { range: '60-70%', count: 0 }, { range: '70-80%', count: 0 },
            { range: '80-90%', count: 0 }, { range: '90-100%', count: 0 },
        ];
        results.forEach(r => {
            const idx = Math.min(Math.floor((r.Risk_Score || 0) * 10), 9);
            bins[idx].count++;
        });
        return bins;
    })() : [];

    // Radar chart data for model metrics
    const radarData = metrics ? [
        { metric: 'Accuracy', value: metrics.accuracy * 100 },
        { metric: 'Precision', value: metrics.precision_macro * 100 },
        { metric: 'Recall', value: metrics.recall_macro * 100 },
        { metric: 'F1 Score', value: metrics.macro_f1 * 100 },
        { metric: 'Weighted F1', value: metrics.weighted_f1 * 100 },
    ] : [];

    return (
        <div className="page-bg" style={{ padding: 28, maxWidth: 1300, margin: '0 auto' }}>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
                    <div>
                        <h1 style={{ color: 'var(--text-primary)', fontSize: 24, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Analytics Dashboard</h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
                            {hasData ? `${summary.total.toLocaleString()} containers analyzed` : 'Upload a dataset to see analytics'}
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {hasData && (
                            <motion.button
                                whileHover={{ y: -2, scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => window.open('/api/download', '_blank')}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 6,
                                    background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.25)',
                                    borderRadius: 9, padding: '7px 14px',
                                    color: '#38BDF8', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                                }}
                            >
                                <Download size={14} /> Download CSV
                            </motion.button>
                        )}
                        <motion.div
                            animate={{ opacity: [0.8, 1, 0.8] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                background: modelReady ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                                border: `1px solid ${modelReady ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.2)'}`,
                                borderRadius: 999, padding: '4px 12px',
                            }}
                        >
                            {modelReady
                                ? <span className="live-dot" style={{ width: 6, height: 6 }} />
                                : <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444' }} />
                            }
                            <span style={{ color: modelReady ? '#34D399' : '#FCA5A5', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>
                                {modelReady ? 'Model Live' : 'Offline'}
                            </span>
                        </motion.div>
                    </div>
                </div>
            </motion.div>

            {/* ── MODEL PERFORMANCE METRICS ── */}
            {hasData && metrics && (
                <>
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                        <h2 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Target size={18} color="#0EA5E9" /> XGBoost Model Performance
                        </h2>
                    </motion.div>

                    {/* Metric summary cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 16 }}>
                        {metrics.overall.map(({ metric, value }, i) => (
                            <motion.div
                                key={metric}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.04 }}
                                whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                                className="metric-card"
                                style={{ padding: '18px 14px', textAlign: 'center' }}
                            >
                                <p style={{ color: 'var(--text-muted)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>{metric}</p>
                                <p style={{ color: METRIC_COLORS[i], fontSize: 28, fontWeight: 900, margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                                    {(value * 100).toFixed(1)}%
                                </p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Charts row: Per-class metrics + Radar */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                        {/* Per-class bar chart */}
                        <GlassCard delay={0.1}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Per-Class Metrics (Precision / Recall / F1)</p>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={metrics.per_class}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="class" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                                    <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} domain={[0, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                                    <Tooltip
                                        contentStyle={{ background: 'var(--tooltip-bg)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }}
                                        formatter={(v) => `${(v * 100).toFixed(1)}%`}
                                    />
                                    <Legend wrapperStyle={{ color: 'var(--text-secondary)', fontSize: 12 }} />
                                    <Bar dataKey="precision" name="Precision" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="recall" name="Recall" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="f1" name="F1 Score" fill="#22C55E" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>

                        {/* Radar chart */}
                        <GlassCard delay={0.15}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Model Performance Radar</p>
                            <ResponsiveContainer width="100%" height={260}>
                                <RadarChart data={radarData}>
                                    <PolarGrid stroke="rgba(148,163,184,0.15)" />
                                    <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 9 }} />
                                    <Radar name="Score" dataKey="value" stroke="#0EA5E9" fill="#0EA5E9" fillOpacity={0.2} strokeWidth={2} />
                                    <Tooltip
                                        contentStyle={{ background: 'var(--tooltip-bg)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }}
                                        formatter={v => `${v.toFixed(1)}%`}
                                    />
                                </RadarChart>
                            </ResponsiveContainer>
                        </GlassCard>
                    </div>

                    {/* Confusion Matrix */}
                    {metrics.confusion_matrix && (
                        <GlassCard delay={0.2} style={{ marginBottom: 16 }}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Confusion Matrix</p>
                            <div style={{ display: 'flex', gap: 24, alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '80px 120px 120px', gap: 0, textAlign: 'center' }}>
                                    <div />
                                    <div style={{ padding: 8, color: 'var(--text-secondary)', fontSize: 11, fontWeight: 700 }}>Predicted Low</div>
                                    <div style={{ padding: 8, color: 'var(--text-secondary)', fontSize: 11, fontWeight: 700 }}>Predicted Critical</div>
                                    <div style={{ padding: 8, color: 'var(--text-secondary)', fontSize: 11, fontWeight: 700, textAlign: 'right' }}>Actual Low</div>
                                    <div style={{
                                        padding: 16, background: 'rgba(34,197,94,0.15)', borderRadius: '8px 0 0 0',
                                        border: '1px solid rgba(34,197,94,0.2)',
                                    }}>
                                        <span style={{ color: '#4ADE80', fontSize: 24, fontWeight: 800 }}>{metrics.confusion_matrix[0][0]}</span>
                                        <br /><span style={{ color: 'var(--text-muted)', fontSize: 10 }}>True Negative</span>
                                    </div>
                                    <div style={{
                                        padding: 16, background: 'rgba(239,68,68,0.08)', borderRadius: '0 8px 0 0',
                                        border: '1px solid rgba(239,68,68,0.15)',
                                    }}>
                                        <span style={{ color: '#FCA5A5', fontSize: 24, fontWeight: 800 }}>{metrics.confusion_matrix[0][1]}</span>
                                        <br /><span style={{ color: 'var(--text-muted)', fontSize: 10 }}>False Positive</span>
                                    </div>
                                    <div style={{ padding: 8, color: 'var(--text-secondary)', fontSize: 11, fontWeight: 700, textAlign: 'right' }}>Actual Critical</div>
                                    <div style={{
                                        padding: 16, background: 'rgba(245,158,11,0.08)', borderRadius: '0 0 0 8px',
                                        border: '1px solid rgba(245,158,11,0.15)',
                                    }}>
                                        <span style={{ color: '#FCD34D', fontSize: 24, fontWeight: 800 }}>{metrics.confusion_matrix[1][0]}</span>
                                        <br /><span style={{ color: 'var(--text-muted)', fontSize: 10 }}>False Negative</span>
                                    </div>
                                    <div style={{
                                        padding: 16, background: 'rgba(14,165,233,0.15)', borderRadius: '0 0 8px 0',
                                        border: '1px solid rgba(14,165,233,0.2)',
                                    }}>
                                        <span style={{ color: '#38BDF8', fontSize: 24, fontWeight: 800 }}>{metrics.confusion_matrix[1][1]}</span>
                                        <br /><span style={{ color: 'var(--text-muted)', fontSize: 10 }}>True Positive</span>
                                    </div>
                                </div>
                                <div style={{ maxWidth: 220 }}>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Model Evaluation Summary</p>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6 }}>
                                        Total samples: <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{metrics.total_samples?.toLocaleString()}</span><br />
                                        Actual Critical: <span style={{ color: '#EF4444', fontWeight: 700 }}>{metrics.total_critical?.toLocaleString()}</span><br />
                                        Actual Low: <span style={{ color: '#22C55E', fontWeight: 700 }}>{metrics.total_low?.toLocaleString()}</span>
                                    </p>
                                </div>
                            </div>
                        </GlassCard>
                    )}
                </>
            )}

            {/* ── PREDICTION ANALYTICS ── */}
            {!hasData ? (
                <GlassCard style={{ textAlign: 'center', padding: '60px 32px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                        <div style={{
                            width: 72, height: 72, borderRadius: 18,
                            background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.18)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <BarChart3 size={32} color="#0EA5E9" style={{ opacity: 0.7 }} />
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-primary)', fontSize: 18, fontWeight: 700, margin: '0 0 6px' }}>No Analysis Data Yet</p>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, margin: 0, maxWidth: 400 }}>
                                Upload a CSV dataset and run analysis to see model performance metrics,
                                risk distributions, and prediction charts here.
                            </p>
                        </div>
                        <button className="btn-primary" onClick={() => navigate('/upload')} style={{ marginTop: 8 }}>
                            <Upload size={15} /> Upload & Analyze
                        </button>
                    </div>
                </GlassCard>
            ) : (
                <>
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                        <h2 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, margin: '16px 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Crosshair size={18} color="#0EA5E9" /> Prediction Analytics
                        </h2>
                    </motion.div>

                    {/* Summary cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 16 }}>
                        {[                            { label: 'Total Containers', value: summary.total,           icon: Activity,       color: '#38BDF8' },
                            { label: 'Critical Risk',     value: summary.critical,         icon: AlertTriangle,  color: '#EF4444' },
                            { label: 'Low Risk',          value: summary.low,              icon: CheckCircle,    color: '#34D399' },
                            { label: 'Avg Risk Score',    value: `${(summary.avg_score * 100).toFixed(1)}%`, icon: TrendingUp, color: '#F59E0B' },
                            { label: 'ML Anomalies',      value: summary.anomalies || 0,   icon: Shield,         color: '#818CF8' },
                        ].map(({ label, value, icon: Icon, color }, i) => (
                            <motion.div
                                key={label}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.04 }}
                                whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                                className="metric-card"
                                style={{ padding: 20 }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>{label}</p>
                                        <p style={{ color: 'var(--text-primary)', fontSize: 26, fontWeight: 900, margin: '6px 0 0', fontVariantNumeric: 'tabular-nums' }}>
                                            <CountUp value={value} />
                                        </p>
                                    </div>
                                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${color}28` }}>
                                        <Icon size={18} color={color} />
                                    </div>
                                </div>
                            </motion.div>
                        ))}}
                    </div>

                    {/* Charts */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                        <GlassCard delay={0.35}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Risk Score Distribution</p>
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={scoreDistribution}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="range" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                                    <Tooltip contentStyle={{ background: 'var(--tooltip-bg)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)' }} />
                                    <Bar dataKey="count" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>

                        <GlassCard delay={0.4}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Critical vs Low Risk</p>
                            <ResponsiveContainer width="100%" height={240}>
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{ background: 'var(--tooltip-bg)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)' }} />
                                    <Legend wrapperStyle={{ color: 'var(--text-secondary)', fontSize: 12 }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </GlassCard>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <GlassCard delay={0.45}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Top Risky Origin Countries</p>
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={countryRisk.slice(0, 8)} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                                    <YAxis type="category" dataKey="country" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} width={80} />
                                    <Tooltip contentStyle={{ background: 'var(--tooltip-bg)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)' }} />
                                    <Bar dataKey="count" fill="#EF4444" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>

                        <GlassCard delay={0.5}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Importer Risk Analysis</p>
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={importerRiskData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="importer" tick={{ fill: 'var(--text-secondary)', fontSize: 9 }} angle={-30} textAnchor="end" height={50} />
                                    <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                                    <Tooltip contentStyle={{ background: 'var(--tooltip-bg)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                                    <Bar dataKey="count" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>
                    </div>
                </>
            )}
        </div>
    );
}
