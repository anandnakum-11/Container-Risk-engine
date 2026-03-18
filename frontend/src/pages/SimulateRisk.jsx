import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Cpu, AlertTriangle, CheckCircle, Loader2, Info } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const FIELDS = [
    { key: 'origin_country', label: 'Origin Country', type: 'text', placeholder: 'e.g. China', example: 'China' },
    { key: 'destination_country', label: 'Destination Country', type: 'text', placeholder: 'e.g. USA', example: 'USA' },
    { key: 'destination_port', label: 'Destination Port', type: 'text', placeholder: 'e.g. Los Angeles', example: 'Los Angeles' },
    { key: 'shipping_line', label: 'Shipping Line', type: 'text', placeholder: 'e.g. COSCO', example: 'COSCO' },
    { key: 'trade_regime', label: 'Trade Regime', type: 'select', options: ['Import', 'Export', 'Transit'] },
    { key: 'declared_value', label: 'Declared Value ($)', type: 'number', placeholder: 'e.g. 50000', example: 50000 },
    { key: 'declared_weight', label: 'Declared Weight (kg)', type: 'number', placeholder: 'e.g. 1200', example: 1200 },
    { key: 'measured_weight', label: 'Measured Weight (kg)', type: 'number', placeholder: 'e.g. 1500', example: 1500 },
    { key: 'dwell_time_hours', label: 'Dwell Time (hours)', type: 'number', placeholder: 'e.g. 48', example: 48 },
    { key: 'importer_id', label: 'Importer ID', type: 'text', placeholder: 'e.g. IMP_001', example: 'IMP_001' },
];

const DEMO_VALUES = {
    origin_country: 'China', destination_country: 'USA', destination_port: 'Los Angeles',
    shipping_line: 'COSCO', trade_regime: 'Import',
    declared_value: 50000, declared_weight: 1200, measured_weight: 1500,
    dwell_time_hours: 48, importer_id: 'IMP_001',
};

export default function SimulateRisk() {
    const [form, setForm] = useState({ trade_regime: 'Import' });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
    const loadDemo = () => { setForm(DEMO_VALUES); setResult(null); setError(''); };

    const handlePredict = async () => {
        setLoading(true); setError(''); setResult(null);
        const payload = {
            Container_ID: `SIM_${Date.now()}`,
            Origin_Country: form.origin_country || 'Unknown',
            Destination_Country: form.destination_country || 'Unknown',
            Destination_Port: form.destination_port || 'Unknown',
            Shipping_Line: form.shipping_line || 'Unknown',
            Trade_Regime: form.trade_regime || 'Import',
            Declared_Value: parseFloat(form.declared_value) || 0,
            Declared_Weight: parseFloat(form.declared_weight) || 0,
            Measured_Weight: parseFloat(form.measured_weight) || 0,
            Dwell_Time_Hours: parseFloat(form.dwell_time_hours) || 0,
            Importer_ID: form.importer_id || 'IMP_UNKNOWN',
        };
        try {
            const res = await axios.post('/api/predict-single', payload);
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Prediction failed. Make sure backend is running.');
        } finally { setLoading(false); }
    };

    const isCritical = result?.Risk_Level === 'Critical';

    return (
        <div className="page-bg" style={{ padding: 28, maxWidth: 1100, margin: '0 auto' }}>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 style={{ color: 'var(--text-primary)', fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>Container Risk Simulator</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '0 0 24px' }}>Enter shipment details to get an instant AI risk prediction for a single container</p>
            </motion.div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {/* Form */}
                <GlassCard delay={0}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                        <div>
                            <p style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 800, marginBottom: 4, margin: 0 }}>Risk Simulator</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: 12, margin: '4px 0 0' }}>Enter container details to predict risk score</p>
                        </div>
                        <button className="btn-ghost" onClick={loadDemo} style={{ fontSize: 11 }}>Load Demo</button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        {FIELDS.map(f => (
                            <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}>{f.label}</label>
                                {f.type === 'select' ? (
                                    <select className="input-dark" value={form[f.key] || ''} onChange={e => handleChange(f.key, e.target.value)} style={{ height: 38, cursor: 'pointer' }}>
                                        {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                                    </select>
                                ) : (
                                    <input className="input-dark" type={f.type} placeholder={f.placeholder} value={form[f.key] || ''} onChange={e => handleChange(f.key, e.target.value)} style={{ height: 38 }} />
                                )}
                            </div>
                        ))}
                    </div>

                    <button className="btn-primary" onClick={handlePredict} disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 20, padding: '14px 24px' }}>
                        {loading ? <><Loader2 size={18} className="animate-spin" /> Predicting...</> : <><Cpu size={18} /> Predict Risk</>}
                    </button>
                </GlassCard>

                {/* Result panel */}
                <div>
                    <AnimatePresence mode="wait">
                        {!result && !error && !loading && (
                            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                <GlassCard delay={0.1} style={{ textAlign: 'center', padding: '60px 32px' }}>
                                    <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                                        <Cpu size={28} color="#0EA5E9" />
                                    </div>
                                    <p style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, marginBottom: 8, margin: '0 0 8px' }}>Ready to Predict</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: 12, margin: 0 }}>Fill in the container details or click "Load Demo" to use example values, then click Predict Risk.</p>
                                </GlassCard>
                            </motion.div>
                        )}

                        {loading && (
                            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                <GlassCard delay={0} style={{ textAlign: 'center', padding: '60px 32px' }}>
                                    <Loader2 size={36} color="#0EA5E9" className="animate-spin" style={{ margin: '0 auto 16px' }} />
                                    <p style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 700, margin: 0 }}>Running AI analysis...</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>XGBoost model scoring container</p>
                                </GlassCard>
                            </motion.div>
                        )}

                        {error && (
                            <motion.div key="error" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                                <GlassCard delay={0} style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                    <div style={{ display: 'flex', gap: 10 }}>
                                        <AlertTriangle size={18} color="#EF4444" style={{ flexShrink: 0 }} />
                                        <p style={{ color: '#FCA5A5', fontSize: 13, margin: 0 }}>{error}</p>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        )}

                        {result && (
                            <motion.div key="result" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                                <GlassCard delay={0} style={{
                                    background: isCritical ? 'rgba(239,68,68,0.06)' : 'rgba(34,197,94,0.05)',
                                    border: `1px solid ${isCritical ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.18)'}`,
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                                        <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, margin: 0 }}>Prediction Result</p>
                                        <span className={isCritical ? 'badge-critical' : 'badge-low'}>
                                            <span className="badge-dot" style={{ background: isCritical ? '#EF4444' : '#22C55E' }} />
                                            {isCritical ? 'Critical Risk' : 'Low Risk'}
                                        </span>
                                    </div>

                                    <div style={{ textAlign: 'center', marginBottom: 24 }}>
                                        {isCritical
                                            ? <AlertTriangle size={40} color="#EF4444" style={{ margin: '0 auto 12px' }} />
                                            : <CheckCircle size={40} color="#22C55E" style={{ margin: '0 auto 12px' }} />}
                                        <p style={{ color: isCritical ? '#EF4444' : '#22C55E', fontSize: 52, fontWeight: 900, lineHeight: 1, margin: 0 }}>
                                            {result.Risk_Score !== undefined ? `${(result.Risk_Score * 100).toFixed(1)}%` : '--'}
                                        </p>
                                        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 6 }}>Risk Score</p>
                                    </div>

                                    <div className="progress-track" style={{ marginBottom: 20 }}>
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (result.Risk_Score || 0) * 100)}%` }} transition={{ duration: 1, ease: 'easeOut' }} className={isCritical ? 'progress-fill-red' : 'progress-fill-green'} />
                                    </div>

                                    <div style={{
                                        background: isCritical ? 'rgba(239,68,68,0.06)' : 'rgba(34,197,94,0.05)',
                                        border: `1px solid ${isCritical ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.12)'}`,
                                        borderRadius: 12, padding: '14px 16px',
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                                            <Info size={12} color={isCritical ? '#EF4444' : '#22C55E'} />
                                            <p style={{ color: 'var(--text-secondary)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>Why?</p>
                                        </div>
                                        <p style={{ color: isCritical ? '#FCA5A5' : '#86EFAC', fontSize: 13, lineHeight: 1.6, margin: 0 }}>
                                            {result.Explanation}
                                        </p>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
