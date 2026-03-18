import { motion } from 'framer-motion';
import { X, AlertTriangle, CheckCircle, Globe, Scale, DollarSign, Info, Clock, MapPin } from 'lucide-react';

export default function DetailPanel({ container, onClose }) {
    if (!container) return null;
    const isCritical = container.Risk_Level === 'Critical';
    const C = isCritical ? { accent: '#ef4444', accentBg: 'rgba(239,68,68,0.1)', accentBorder: 'rgba(239,68,68,0.2)', glow: '0 0 40px rgba(239,68,68,0.1)' }
        : { accent: '#22c55e', accentBg: 'rgba(34,197,94,0.08)', accentBorder: 'rgba(34,197,94,0.18)', glow: '0 0 40px rgba(34,197,94,0.08)' };

    // Weight mismatch calculation
    const declared = parseFloat(container.Declared_Weight) || 0;
    const measured = parseFloat(container.Measured_Weight) || 0;
    const maxW = Math.max(declared, measured, 1);

    // Timeline items
    const timeline = [
        { label: 'Origin', value: container.Origin_Country || '—', color: '#3b82f6' },
        { label: 'Shipping', value: 'International Freight', color: '#f59e0b' },
        { label: 'Destination', value: container.Destination_Country || '—', color: '#22c55e' },
    ];

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
                onClick={onClose}
            />
            <motion.div
                initial={{ x: '100%', opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: '100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                style={{
                    position: 'relative', width: 480, height: '100%',
                    background: '#0d1526', borderLeft: `1px solid ${C.accentBorder}`,
                    display: 'flex', flexDirection: 'column', boxShadow: C.glow,
                    overflowY: 'auto',
                }}
            >
                {/* Header */}
                <div style={{
                    padding: '20px 24px', background: C.accentBg,
                    borderBottom: `1px solid ${C.accentBorder}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    position: 'sticky', top: 0, zIndex: 1, backdropFilter: 'blur(12px)',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: C.accentBg, border: `1px solid ${C.accentBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {isCritical ? <AlertTriangle size={18} color={C.accent} /> : <CheckCircle size={18} color={C.accent} />}
                        </div>
                        <div>
                            <p style={{ color: '#94a3b8', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Container Detail</p>
                            <p style={{ color: '#f1f5f9', fontWeight: 800, fontSize: 16, fontFamily: 'monospace' }}>{container.Container_ID}</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{
                        width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8',
                    }}>
                        <X size={14} />
                    </button>
                </div>

                {/* Risk Score Banner */}
                <div style={{ padding: '20px 24px', background: C.accentBg, borderBottom: `1px solid ${C.accentBorder}` }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                        <div>
                            <p style={{ color: '#64748b', fontSize: 11, marginBottom: 4 }}>Risk Score</p>
                            <p style={{ color: C.accent, fontSize: 48, fontWeight: 900, lineHeight: 1 }}>
                                {container.Risk_Score !== undefined ? `${(container.Risk_Score * 100).toFixed(1)}%` : '—'}
                            </p>
                        </div>
                        <span style={isCritical ? { display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)', padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700 } :
                            { display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(34,197,94,0.12)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)', padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                            ● {container.Risk_Level}
                        </span>
                    </div>
                    {/* Score bar */}
                    <div className="progress-track" style={{ marginTop: 14 }}>
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (container.Risk_Score || 0) * 100)}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                            className={isCritical ? 'progress-fill-red' : 'progress-fill-green'}
                        />
                    </div>
                </div>

                {/* Content */}
                <div style={{ padding: '20px 24px', flex: 1 }}>

                    {/* Journey Timeline */}
                    <p style={{ color: '#94A3B8', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>Shipment Journey</p>
                    <div style={{ position: 'relative', paddingLeft: 28, marginBottom: 24 }}>
                        <div style={{ position: 'absolute', left: 12, top: 12, bottom: 12, width: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }} />
                        {timeline.map((t, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: i < timeline.length - 1 ? 20 : 0 }}>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.color, boxShadow: `0 0 8px ${t.color}`, flexShrink: 0, marginTop: 4, position: 'relative', zIndex: 1, marginLeft: -5 }} />
                                <div>
                                    <p style={{ color: '#94A3B8', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t.label}</p>
                                    <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 700, marginTop: 2 }}>{t.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Shipment Details */}
                    <p style={{ color: '#94A3B8', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Shipment Details</p>
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)', marginBottom: 20, overflow: 'hidden' }}>
                        {[
                            { icon: DollarSign, label: 'Declared Value', value: container.Declared_Value ? `$${Number(container.Declared_Value).toLocaleString()}` : '—' },
                            { icon: Scale, label: 'Declared Weight', value: container.Declared_Weight ? `${Number(container.Declared_Weight).toLocaleString()} kg` : '—' },
                            { icon: Scale, label: 'Measured Weight', value: container.Measured_Weight ? `${Number(container.Measured_Weight).toLocaleString()} kg` : '—' },
                        ].map(({ icon: Icon, label, value }, i, arr) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <Icon size={13} color="#475569" />
                                </div>
                                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <p style={{ color: '#64748b', fontSize: 12 }}>{label}</p>
                                    <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 700 }}>{value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Weight Mismatch Visual */}
                    {declared > 0 && measured > 0 && (
                        <div style={{ marginBottom: 20 }}>
                            <p style={{ color: '#94A3B8', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Weight Mismatch Visual</p>
                            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)', padding: '14px 16px' }}>
                                {[{ label: 'Declared', value: declared, color: '#3b82f6' }, { label: 'Measured', value: measured, color: measured > declared * 1.1 ? '#ef4444' : '#22c55e' }].map(row => (
                                    <div key={row.label} style={{ marginBottom: 10 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                                            <span style={{ color: '#64748b', fontSize: 11 }}>{row.label} Weight</span>
                                            <span style={{ color: row.color, fontSize: 11, fontWeight: 700 }}>{row.value.toLocaleString()} kg</span>
                                        </div>
                                        <div className="progress-track">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${(row.value / maxW) * 100}%` }}
                                                transition={{ duration: 0.7, ease: 'easeOut', delay: 0.3 }}
                                                style={{ height: '100%', borderRadius: 4, background: `linear-gradient(90deg, ${row.color}, ${row.color}aa)` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Explainability */}
                    <p style={{ color: '#94A3B8', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Info size={11} style={{ color: C.accent }} /> Why Flagged
                    </p>
                    <div style={{ background: C.accentBg, border: `1px solid ${C.accentBorder}`, borderRadius: 12, padding: '14px 16px' }}>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {(container.Explanation || 'Normal characteristics').split('. ').filter(Boolean).map((pt, i) => (
                                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: i < container.Explanation?.split('. ').length - 1 ? 10 : 0 }}>
                                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: C.accent, flexShrink: 0, marginTop: 6 }} />
                                    <span style={{ color: C.accent === '#ef4444' ? '#fca5a5' : '#86efac', fontSize: 13, lineHeight: 1.5 }}>{pt}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
