import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Shield, Activity, Scale, DollarSign, UserX, Brain, Clock, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';

/* Parse explanation string into anomaly tags */
function parseAnomalyTags(explanation) {
    if (!explanation) return [];
    const tags = [];
    const lower = explanation.toLowerCase();
    if (lower.includes('weight mismatch')) tags.push({ label: 'Weight Mismatch', icon: Scale, color: '#F59E0B' });
    if (lower.includes('value-to-weight') || lower.includes('value to weight')) tags.push({ label: 'Value Anomaly', icon: DollarSign, color: '#A855F7' });
    if (lower.includes('low importer') || lower.includes('importer activity')) tags.push({ label: 'Importer Risk', icon: UserX, color: '#EF4444' });
    if (lower.includes('isolation forest') || lower.includes('ml anomaly')) tags.push({ label: 'ML Anomaly', icon: Brain, color: '#0EA5E9' });
    if (lower.includes('dwell time')) tags.push({ label: 'Long Dwell', icon: Clock, color: '#F97316' });
    return tags;
}

export default function Alerts() {
    const { results } = useApp();

    const criticals = useMemo(
        () => results.filter(r => r.Risk_Level === 'Critical').sort((a, b) => (b.Risk_Score || 0) - (a.Risk_Score || 0)),
        [results]
    );

    const anomalyStats = useMemo(() => {
        if (!criticals.length) return null;
        const total = criticals.length;
        const mlAnomalies = criticals.filter(r => r.ML_Anomaly === 1).length;
        const weightIssues = criticals.filter(r => (r.Explanation || '').toLowerCase().includes('weight')).length;
        const valueIssues = criticals.filter(r => (r.Explanation || '').toLowerCase().includes('value')).length;
        const importerIssues = criticals.filter(r => (r.Explanation || '').toLowerCase().includes('importer')).length;
        const dwellIssues = criticals.filter(r => (r.Explanation || '').toLowerCase().includes('dwell')).length;
        return { total, mlAnomalies, weightIssues, valueIssues, importerIssues, dwellIssues };
    }, [criticals]);

    if (!results.length) {
        return (
            <div className="page-bg" style={{ padding: 28, maxWidth: 1100, margin: '0 auto' }}>
                <GlassCard style={{ textAlign: 'center', padding: '60px 32px' }}>
                    <Shield size={48} color="#0EA5E9" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                    <p style={{ color: 'var(--text-secondary)', fontSize: 15, fontWeight: 600 }}>No risk alerts yet</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Upload and analyze a dataset first.</p>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="page-bg" style={{ padding: 28, maxWidth: 1100, margin: '0 auto' }}>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 style={{ color: 'var(--text-primary)', fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>Risk Alerts</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '0 0 24px' }}>{criticals.length} critical-risk containers flagged for review</p>
            </motion.div>

            {/* Anomaly Breakdown Summary */}
            {anomalyStats && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                    <GlassCard delay={0} style={{ marginBottom: 20, padding: '18px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                            <Info size={15} color="#0EA5E9" />
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: 0 }}>Anomaly Type Breakdown</p>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
                            {[
                                { label: 'Weight Mismatch', value: anomalyStats.weightIssues, icon: Scale, color: '#F59E0B' },
                                { label: 'Value Anomaly', value: anomalyStats.valueIssues, icon: DollarSign, color: '#A855F7' },
                                { label: 'Importer Risk', value: anomalyStats.importerIssues, icon: UserX, color: '#EF4444' },
                                { label: 'ML Outlier', value: anomalyStats.mlAnomalies, icon: Brain, color: '#0EA5E9' },
                                { label: 'Long Dwell', value: anomalyStats.dwellIssues, icon: Clock, color: '#F97316' },
                            ].map(({ label, value, icon: Icon, color }) => (
                                <div key={label} style={{
                                    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                                    borderRadius: 10, background: `${color}10`, border: `1px solid ${color}25`,
                                }}>
                                    <Icon size={16} color={color} />
                                    <div>
                                        <p style={{ color: color, fontSize: 18, fontWeight: 800, margin: 0 }}>{value}</p>
                                        <p style={{ color: 'var(--text-muted)', fontSize: 10, fontWeight: 600, margin: 0 }}>{label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: 11, margin: '12px 0 0', lineHeight: 1.6 }}>
                            Containers may have multiple anomalies. <strong style={{ color: 'var(--text-secondary)' }}>Weight Mismatch</strong> = declared vs measured weight deviation &gt; 8%.
                            <strong style={{ color: 'var(--text-secondary)' }}> Value Anomaly</strong> = value-to-weight ratio exceeds 95th percentile.
                            <strong style={{ color: 'var(--text-secondary)' }}> Importer Risk</strong> = importer has fewer shipments than the 5th percentile.
                            <strong style={{ color: 'var(--text-secondary)' }}> ML Outlier</strong> = Isolation Forest detected an abnormal multivariate pattern.
                            <strong style={{ color: 'var(--text-secondary)' }}> Long Dwell</strong> = container held &gt; 72 hours at port.
                        </p>
                    </GlassCard>
                </motion.div>
            )}

            <div style={{ display: 'grid', gap: 8 }}>
                {criticals.map((item, i) => {
                    const tags = parseAnomalyTags(item.Explanation);
                    return (
                    <motion.div
                        key={item.Container_ID || i}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: Math.min(i * 0.03, 0.5) }}
                        whileHover={{ x: 4, transition: { duration: 0.15 } }}
                        style={{
                            padding: '14px 18px', borderRadius: 12,
                            borderLeft: '3px solid #EF4444',
                            background: 'rgba(239,68,68,0.04)',
                            display: 'flex', alignItems: 'flex-start', gap: 14,
                            transition: 'background 150ms ease',
                            cursor: 'pointer',
                        }}
                    >
                        <AlertTriangle size={18} color="#EF4444" style={{ flexShrink: 0, marginTop: 2 }} />
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                                <span style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 700, fontFamily: 'monospace' }}>{item.Container_ID}</span>
                                <span className="badge-critical" style={{ fontSize: 9, padding: '1px 6px' }}>
                                    {((item.Risk_Score || 0) * 100).toFixed(1)}%
                                </span>
                                {item.ML_Anomaly === 1 && (
                                    <span style={{
                                        fontSize: 9, padding: '1px 7px', borderRadius: 6,
                                        background: 'rgba(14,165,233,0.12)', border: '1px solid rgba(14,165,233,0.3)',
                                        color: '#38BDF8', fontWeight: 700,
                                    }}>ML ANOMALY</span>
                                )}
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 12, margin: '0 0 6px', lineHeight: 1.5 }}>{item.Explanation}</p>
                            {tags.length > 0 && (
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                    {tags.map(({ label, icon: TagIcon, color }) => (
                                        <span key={label} style={{
                                            display: 'inline-flex', alignItems: 'center', gap: 4,
                                            fontSize: 10, padding: '2px 8px', borderRadius: 6,
                                            background: `${color}12`, border: `1px solid ${color}30`,
                                            color: color, fontWeight: 600,
                                        }}>
                                            <TagIcon size={10} /> {label}
                                        </span>
                                    ))}
                                </div>
                            )}
                            {item.Origin_Country && (
                                <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 6 }}>
                                    {item.Origin_Country} → {item.Destination_Country}
                                </p>
                            )}
                        </div>
                        <Activity size={14} color="var(--text-muted)" />
                    </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
