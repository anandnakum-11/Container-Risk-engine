import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend,
    LineChart, Line, ReferenceLine,
    ScatterChart, Scatter, ZAxis, Cell,
} from 'recharts';
import { BarChart3, Target, TrendingUp, Upload, Info, Scale, Brain, DollarSign, UserX, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';
import { useNavigate } from 'react-router-dom';

const TOOLTIP_STYLE = {
    contentStyle: {
        background: 'var(--tooltip-bg)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        color: 'var(--text-primary)',
        fontSize: 12,
    },
};

function SectionTitle({ icon: Icon, title, delay = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '24px 0 14px' }}
        >
            <Icon size={16} color="#0EA5E9" />
            <h2 style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 700, margin: 0 }}>{title}</h2>
        </motion.div>
    );
}

function ConfusionMatrixHeatmap({ cm }) {
    if (!cm || cm.length < 2) return null;
    const tn = cm[0][0], fp = cm[0][1], fn = cm[1][0], tp = cm[1][1];
    const total = tn + fp + fn + tp;
    const cells = [
        { label: 'True Negative', value: tn, pct: ((tn / total) * 100).toFixed(1), bg: 'rgba(34,197,94,0.18)', border: 'rgba(34,197,94,0.3)', color: '#4ADE80' },
        { label: 'False Positive', value: fp, pct: ((fp / total) * 100).toFixed(1), bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.25)', color: '#FCA5A5' },
        { label: 'False Negative', value: fn, pct: ((fn / total) * 100).toFixed(1), bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)', color: '#FCD34D' },
        { label: 'True Positive', value: tp, pct: ((tp / total) * 100).toFixed(1), bg: 'rgba(14,165,233,0.18)', border: 'rgba(14,165,233,0.3)', color: '#38BDF8' },
    ];
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 1fr', gap: 4, width: '100%', maxWidth: 460 }}>
                <div />
                <div style={{ textAlign: 'center', padding: '6px 0', color: 'var(--text-muted)', fontSize: 11, fontWeight: 700 }}>Predicted Low</div>
                <div style={{ textAlign: 'center', padding: '6px 0', color: 'var(--text-muted)', fontSize: 11, fontWeight: 700 }}>Predicted Critical</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, color: 'var(--text-muted)', fontSize: 11, fontWeight: 700 }}>Actual Low</div>
                {[cells[0], cells[1]].map(c => (
                    <div key={c.label} style={{ padding: '18px 10px', background: c.bg, border: `1px solid ${c.border}`, borderRadius: 10, textAlign: 'center' }}>
                        <span style={{ color: c.color, fontSize: 26, fontWeight: 900 }}>{c.value.toLocaleString()}</span><br />
                        <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>{c.label}</span><br />
                        <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>{c.pct}%</span>
                    </div>
                ))}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, color: 'var(--text-muted)', fontSize: 11, fontWeight: 700 }}>Actual Critical</div>
                {[cells[2], cells[3]].map(c => (
                    <div key={c.label} style={{ padding: '18px 10px', background: c.bg, border: `1px solid ${c.border}`, borderRadius: 10, textAlign: 'center' }}>
                        <span style={{ color: c.color, fontSize: 26, fontWeight: 900 }}>{c.value.toLocaleString()}</span><br />
                        <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>{c.label}</span><br />
                        <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>{c.pct}%</span>
                    </div>
                ))}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 11, margin: '4px 0 0' }}>Total: {total.toLocaleString()} samples</p>
        </div>
    );
}

function ScatterDot(props) {
    const { cx, cy, payload } = props;
    const isAnomaly = payload?.anomaly === 1;
    return (
        <circle
            cx={cx} cy={cy}
            r={isAnomaly ? 5 : 3.5}
            fill={isAnomaly ? '#EF4444' : '#0EA5E9'}
            fillOpacity={isAnomaly ? 0.85 : 0.45}
            stroke={isAnomaly ? '#FCA5A5' : 'none'}
            strokeWidth={isAnomaly ? 1 : 0}
        />
    );
}

export default function Analytics() {
    const { results, countryRisk, routeRisk, importerAnomalyScatter } = useApp();
    const navigate = useNavigate();
    const [metrics, setMetrics] = useState(null);

    // Only fetch metrics after user has uploaded and analyzed data
    useEffect(() => {
        if (results.length > 0) {
            axios.get('/api/metrics').then(r => setMetrics(r.data)).catch(() => { });
        }
    }, [results]);

    const scoreHistogram = useMemo(() => {
        if (!results.length) return [];
        const bins = Array.from({ length: 10 }, (_, i) => ({ range: `${i * 10}-${(i + 1) * 10}%`, count: 0 }));
        results.forEach(r => {
            const idx = Math.min(Math.floor((r.Risk_Score || 0) * 10), 9);
            bins[idx].count++;
        });
        return bins;
    }, [results]);

    const routeData = useMemo(() => {
        if (routeRisk && routeRisk.length > 0) return routeRisk.slice(0, 10);
        if (!results.length) return [];
        const map = {};
        results.filter(r => r.Risk_Level === 'Critical').forEach(r => {
            const route = `${r.Origin_Country || '?'} -> ${r.Destination_Country || '?'}`;
            map[route] = (map[route] || 0) + 1;
        });
        return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([route, count]) => ({ route, count }));
    }, [results, routeRisk]);

    const hasData = results.length > 0;
    const hasMetrics = metrics && metrics.confusion_matrix;

    if (!hasData) {
        return (
            <div className="page-bg" style={{ padding: 28, maxWidth: 1300, margin: '0 auto' }}>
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
                            <p style={{ color: 'var(--text-primary)', fontSize: 18, fontWeight: 700, margin: '0 0 6px' }}>No Analytics Data Yet</p>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, margin: 0, maxWidth: 400 }}>
                                Upload a CSV dataset and run analysis to see model performance,
                                risk distributions, confusion matrix, and prediction charts.
                            </p>
                        </div>
                        <button className="btn-primary" onClick={() => navigate('/upload')} style={{ marginTop: 8 }}>
                            <Upload size={15} /> Upload & Analyze
                        </button>
                    </div>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="page-bg" style={{ padding: 28, maxWidth: 1300, margin: '0 auto' }}>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 style={{ color: 'var(--text-primary)', fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>Advanced Analytics</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: '0 0 4px' }}>
                    {`${results.length} containers analyzed`}
                    {metrics && ` — Accuracy ${(metrics.accuracy * 100).toFixed(1)}%`}
                </p>
            </motion.div>

            {/* ═══ MODEL PERFORMANCE ═══ */}
            {hasData && hasMetrics && (
                <>
                    <SectionTitle icon={Target} title="XGBoost Model Performance" delay={0.05} />

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 16 }}>
                        {(metrics.overall || []).map(({ metric, value }, i) => {
                            const colors = ['#0EA5E9', '#3B82F6', '#F59E0B', '#22C55E', '#8B5CF6'];
                            return (
                                <motion.div key={metric} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}
                                    whileHover={{ y: -2, transition: { duration: 0.15 } }} className="glass" style={{ padding: '16px 14px', textAlign: 'center' }}>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>{metric}</p>
                                    <p style={{ color: colors[i], fontSize: 28, fontWeight: 900, margin: 0 }}>{(value * 100).toFixed(1)}%</p>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* ROC + PR Curves */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                        <GlassCard delay={0.1}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: 0 }}>ROC Curve</p>
                                {metrics.roc_auc !== undefined && (
                                    <span style={{ background: 'rgba(14,165,233,0.12)', border: '1px solid rgba(14,165,233,0.25)', borderRadius: 8, padding: '3px 10px', color: '#38BDF8', fontSize: 12, fontWeight: 700 }}>
                                        AUC = {metrics.roc_auc.toFixed(4)}
                                    </span>
                                )}
                            </div>
                            <ResponsiveContainer width="100%" height={240}>
                                <LineChart data={metrics.roc_curve || []} margin={{ bottom: 20, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                    <XAxis dataKey="fpr" type="number" domain={[0, 1]} tickFormatter={v => v.toFixed(1)} tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                        label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -10, fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <YAxis dataKey="tpr" type="number" domain={[0, 1]} tickFormatter={v => v.toFixed(1)} tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                        label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', offset: 10, fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <Tooltip {...TOOLTIP_STYLE} formatter={(v) => [v.toFixed(4)]} labelFormatter={v => `FPR: ${v}`} />
                                    <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke="rgba(100,116,139,0.4)" strokeDasharray="4 4" />
                                    <Line type="monotone" dataKey="tpr" stroke="#0EA5E9" strokeWidth={2} dot={false} name="True Positive Rate" />
                                </LineChart>
                            </ResponsiveContainer>
                        </GlassCard>

                        <GlassCard delay={0.15}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: 0 }}>Precision-Recall Curve</p>
                                {metrics.pr_auc !== undefined && (
                                    <span style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: 8, padding: '3px 10px', color: '#4ADE80', fontSize: 12, fontWeight: 700 }}>
                                        AUC = {metrics.pr_auc.toFixed(4)}
                                    </span>
                                )}
                            </div>
                            <ResponsiveContainer width="100%" height={240}>
                                <LineChart data={metrics.pr_curve || []} margin={{ bottom: 20, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                    <XAxis dataKey="recall" type="number" domain={[0, 1]} tickFormatter={v => v.toFixed(1)} tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                        label={{ value: 'Recall', position: 'insideBottom', offset: -10, fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <YAxis dataKey="precision" type="number" domain={[0, 1]} tickFormatter={v => v.toFixed(1)} tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                        label={{ value: 'Precision', angle: -90, position: 'insideLeft', offset: 10, fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <Tooltip {...TOOLTIP_STYLE} formatter={(v) => [v.toFixed(4)]} labelFormatter={v => `Recall: ${v}`} />
                                    <Line type="monotone" dataKey="precision" stroke="#22C55E" strokeWidth={2} dot={false} name="Precision" />
                                </LineChart>
                            </ResponsiveContainer>
                        </GlassCard>
                    </div>

                    {/* Per-class metrics + Confusion Matrix */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                        <GlassCard delay={0.2}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Per-Class Metrics (Precision / Recall / F1)</p>
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={metrics.per_class || []}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                    <XAxis dataKey="class" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                                    <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} domain={[0, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                                    <Tooltip {...TOOLTIP_STYLE} formatter={v => `${(v * 100).toFixed(1)}%`} />
                                    <Legend wrapperStyle={{ color: 'var(--text-secondary)', fontSize: 12 }} />
                                    <Bar dataKey="precision" name="Precision" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="recall" name="Recall" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="f1" name="F1 Score" fill="#22C55E" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>

                        <GlassCard delay={0.25}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 18px' }}>Confusion Matrix Heatmap</p>
                            <ConfusionMatrixHeatmap cm={metrics.confusion_matrix} />
                        </GlassCard>
                    </div>
                </>
            )}

            {/* ═══ RISK DISTRIBUTION ═══ */}
            {hasData && (
                <>
                    <SectionTitle icon={BarChart3} title="Risk Distribution Analytics" delay={0.3} />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                        {/* Risk Score Histogram */}
                        <GlassCard delay={0.35}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Risk Score Histogram</p>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={scoreHistogram}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                    <XAxis dataKey="range" tick={{ fill: 'var(--text-secondary)', fontSize: 9 }} angle={-30} textAnchor="end" height={46} />
                                    <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                                    <Tooltip {...TOOLTIP_STYLE} />
                                    <Bar dataKey="count" name="Containers" radius={[4, 4, 0, 0]}>
                                        {scoreHistogram.map((_, i) => (
                                            <Cell key={i} fill={i >= 4 ? '#EF4444' : '#0EA5E9'} fillOpacity={0.65 + i * 0.035} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>

                        {/* Top Risky Trade Routes */}
                        <GlassCard delay={0.4}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Top Risky Trade Routes</p>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={routeData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                    <XAxis type="number" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                                    <YAxis type="category" dataKey="route" tick={{ fill: 'var(--text-secondary)', fontSize: 9 }} width={140} />
                                    <Tooltip {...TOOLTIP_STYLE} />
                                    <Bar dataKey="count" name="Critical Containers" fill="#EF4444" radius={[0, 4, 4, 0]} fillOpacity={0.8} />
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>
                    </div>

                    {/* Importer Anomaly Scatter Plot */}
                    <GlassCard delay={0.45} style={{ marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                            <div>
                                <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: 0 }}>Importer Anomaly Distribution</p>
                                <p style={{ color: 'var(--text-muted)', fontSize: 12, margin: '4px 0 0' }}>Importer activity level vs risk score — red dots indicate ML-flagged anomalies</p>
                            </div>
                            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-secondary)', fontSize: 11 }}>
                                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0EA5E9', display: 'inline-block', opacity: 0.6 }} /> Normal
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-secondary)', fontSize: 11 }}>
                                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} /> Anomaly
                                </span>
                            </div>
                        </div>
                        {importerAnomalyScatter.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <ScatterChart margin={{ top: 10, right: 20, bottom: 30, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                    <XAxis dataKey="activity" name="Importer Activity" type="number" tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                        label={{ value: 'Importer Activity Count', position: 'insideBottom', offset: -14, fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <YAxis dataKey="risk_score" name="Risk Score" type="number" domain={[0, 1]}
                                        tickFormatter={v => `${(v * 100).toFixed(0)}%`} tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                        label={{ value: 'Risk Score', angle: -90, position: 'insideLeft', offset: 10, fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <ZAxis range={[20, 60]} />
                                    <Tooltip
                                        cursor={{ strokeDasharray: '3 3', stroke: 'rgba(148,163,184,0.3)' }}
                                        content={({ active, payload }) => {
                                            if (!active || !payload?.length) return null;
                                            const d = payload[0].payload;
                                            return (
                                                <div style={{ background: 'var(--tooltip-bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px' }}>
                                                    <p style={{ color: 'var(--text-primary)', fontSize: 12, fontWeight: 700, margin: '0 0 4px' }}>{d.importer}</p>
                                                    <p style={{ color: 'var(--text-secondary)', fontSize: 11, margin: '2px 0' }}>Activity: {d.activity}</p>
                                                    <p style={{ color: 'var(--text-secondary)', fontSize: 11, margin: '2px 0' }}>Risk Score: {(d.risk_score * 100).toFixed(1)}%</p>
                                                    <p style={{ color: d.anomaly === 1 ? '#FCA5A5' : '#86EFAC', fontSize: 11, margin: '2px 0' }}>
                                                        {d.anomaly === 1 ? 'ML Anomaly Detected' : 'Normal Pattern'}
                                                    </p>
                                                </div>
                                            );
                                        }}
                                    />
                                    <Scatter data={importerAnomalyScatter} shape={<ScatterDot />} />
                                </ScatterChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No scatter data available. Upload a dataset to see importer anomaly distribution.</p>
                            </div>
                        )}
                    </GlassCard>

                    {/* Anomaly Detection Explanation */}
                    <GlassCard delay={0.48} style={{ marginBottom: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                            <Info size={16} color="#0EA5E9" />
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: 0 }}>How Anomaly Detection Works</p>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            {[
                                {
                                    icon: Scale, color: '#F59E0B', title: 'Weight Mismatch',
                                    desc: 'Flags containers where the declared weight deviates from measured weight by more than 8%. Large mismatches may indicate smuggling or misclassification of goods.'
                                },
                                {
                                    icon: DollarSign, color: '#A855F7', title: 'Value Anomaly',
                                    desc: 'Identifies shipments with an unusually high value-to-weight ratio (above the 95th percentile). This often signals undervaluation fraud or high-value concealed items.'
                                },
                                {
                                    icon: UserX, color: '#EF4444', title: 'Importer Risk',
                                    desc: 'Detects importers with very low shipment activity (below 5th percentile). These could be shell companies or first-time importers used for one-off fraudulent shipments.'
                                },
                                {
                                    icon: Brain, color: '#0EA5E9', title: 'ML Isolation Forest',
                                    desc: 'Unsupervised algorithm that builds random decision trees to isolate outliers. Points that are isolated quickly (short path length) are classified as anomalies. Uses 5% contamination rate.'
                                },
                                {
                                    icon: Clock, color: '#F97316', title: 'Extended Dwell Time',
                                    desc: 'Flags containers held at port for more than 72 hours. Excessive dwell time can indicate inspection holds, abandoned cargo, or customs compliance issues.'
                                },
                                {
                                    icon: TrendingUp, color: '#22C55E', title: 'XGBoost Risk Score',
                                    desc: 'Supervised gradient boosting model trained on historical clearance outcomes. Outputs a probability score (0-100%) — containers above 40% threshold are classified as Critical risk.'
                                },
                            ].map(({ icon: Icon, color, title, desc }) => (
                                <div key={title} style={{
                                    padding: '14px 16px', borderRadius: 10,
                                    background: `${color}08`, border: `1px solid ${color}18`,
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                        <Icon size={15} color={color} />
                                        <p style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 700, margin: 0 }}>{title}</p>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6, margin: 0 }}>{desc}</p>
                                </div>
                            ))}
                        </div>
                    </GlassCard>

                    {/* Origin Country risk */}
                    {countryRisk && countryRisk.length > 0 && (
                        <GlassCard delay={0.5}>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: '0 0 16px' }}>Critical Containers by Origin Country</p>
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={countryRisk.slice(0, 10)}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                    <XAxis dataKey="country" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                                    <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                                    <Tooltip {...TOOLTIP_STYLE} />
                                    <Bar dataKey="count" name="Critical Containers" fill="#F59E0B" radius={[4, 4, 0, 0]} fillOpacity={0.85} />
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>
                    )}
                </>
            )}
        </div>
    );
}
