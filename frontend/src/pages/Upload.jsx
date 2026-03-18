import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
    CloudUpload, FileSpreadsheet, CheckCircle2, Download,
    AlertCircle, ArrowRight, Loader2, Shield, Cpu, BarChart3, Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/GlassCard';

const STAGES = [
    { icon: FileSpreadsheet, label: 'Reading file data...', color: '#3B82F6' },
    { icon: Cpu, label: 'Running feature engineering...', color: '#F59E0B' },
    { icon: Shield, label: 'Running XGBoost risk model...', color: '#EF4444' },
    { icon: Zap, label: 'Anomaly detection pass...', color: '#A855F7' },
    { icon: BarChart3, label: 'Generating risk scores...', color: '#22C55E' },
];

const FIELDS = [
    { key: 'Container_ID', label: 'Container ID', type: 'text', placeholder: 'e.g. C1001' },
    { key: 'Origin_Country', label: 'Origin Country', type: 'text', placeholder: 'e.g. China' },
    { key: 'Destination_Country', label: 'Destination Country', type: 'text', placeholder: 'e.g. India' },
    { key: 'Destination_Port', label: 'Destination Port', type: 'text', placeholder: 'e.g. Mumbai' },
    { key: 'Shipping_Line', label: 'Shipping Line', type: 'text', placeholder: 'e.g. Maersk' },
    { key: 'Trade_Regime', label: 'Trade Regime', type: 'select', options: ['Import', 'Export', 'Transit'] },
    { key: 'Declared_Value', label: 'Declared Value ($)', type: 'number', placeholder: 'e.g. 50000' },
    { key: 'Declared_Weight', label: 'Declared Weight (kg)', type: 'number', placeholder: 'e.g. 3000' },
    { key: 'Measured_Weight', label: 'Measured Weight (kg)', type: 'number', placeholder: 'e.g. 4500' },
    { key: 'Dwell_Time_Hours', label: 'Dwell Time (hours)', type: 'number', placeholder: 'e.g. 20' },
    { key: 'Importer_ID', label: 'Importer ID', type: 'text', placeholder: 'e.g. IMP001' },
];

export default function Upload() {
    const navigate = useNavigate();
    const { setResults, setSummary, setCountryRisk, setRouteRisk, setImporterRisk, setImporterAnomalyScatter, setUploadedFileName, isAnalyzing, setIsAnalyzing } = useApp();
    const [mode, setMode] = useState('csv'); // csv or manual
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);
    const [stageIndex, setStageIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [form, setForm] = useState({ Trade_Regime: 'Import' });
    const [singleResult, setSingleResult] = useState(null);

    const onDrop = useCallback(accepted => {
        setError(''); setDone(false); setSingleResult(null);
        if (accepted.length > 0) setFile(accepted[0]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.xls'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] },
        multiple: false, disabled: isAnalyzing,
    });

    useEffect(() => {
        if (!isAnalyzing) { setStageIndex(0); setProgress(0); return; }
        let s = 0;
        const iv = setInterval(() => {
            s = Math.min(s + 1, STAGES.length - 1);
            setStageIndex(s);
            setProgress(Math.round(((s + 1) / STAGES.length) * 90));
        }, 900);
        return () => clearInterval(iv);
    }, [isAnalyzing]);

    const handleCSVAnalyze = async () => {
        if (!file) { setError('Please select a file first.'); return; }
        setError(''); setIsAnalyzing(true); setDone(false);
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await axios.post('/api/predict', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setResults(res.data.results || []);
            setSummary(res.data.summary || null);
            setCountryRisk(res.data.country_risk || []);
            setRouteRisk(res.data.route_risk || []);
            setImporterRisk(res.data.importer_risk || []);
            setImporterAnomalyScatter(res.data.importer_anomaly_scatter || []);
            setUploadedFileName(file.name);
            setProgress(100);
            setTimeout(() => { setDone(true); setIsAnalyzing(false); }, 400);
        } catch (err) {
            setError(err.response?.data?.error || 'Analysis failed. Check your file format.');
            setIsAnalyzing(false);
        }
    };

    const handleSinglePredict = async () => {
        setError(''); setSingleResult(null);
        const payload = { ...form };
        Object.keys(payload).forEach(k => {
            if (['Declared_Value', 'Declared_Weight', 'Measured_Weight', 'Dwell_Time_Hours'].includes(k)) {
                payload[k] = parseFloat(payload[k]) || 0;
            }
        });
        if (!payload.Container_ID) payload.Container_ID = `SIM_${Date.now()}`;
        try {
            const res = await axios.post('/api/predict-single', payload);
            setSingleResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Prediction failed.');
        }
    };

    const stage = STAGES[stageIndex];
    const StageIcon = stage?.icon;

    return (
        <div className="page-bg" style={{ padding: 28, maxWidth: 900, margin: '0 auto' }}>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 style={{ color: 'var(--text-primary)', fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>Container Risk Analysis</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '0 0 24px' }}>Upload a dataset or enter container details manually</p>
            </motion.div>

            {/* Mode toggle */}
            <GlassCard delay={0} style={{ marginBottom: 20, padding: 4, display: 'flex', gap: 4 }}>
                {[{ id: 'csv', label: 'CSV Upload', icon: CloudUpload }, { id: 'manual', label: 'Manual Entry', icon: Cpu }].map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => { setMode(id); setError(''); setDone(false); setSingleResult(null); }}
                        style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                            padding: '10px 16px', borderRadius: 12, border: 'none', cursor: 'pointer',
                            background: mode === id ? 'rgba(14,165,233,0.12)' : 'transparent',
                            color: mode === id ? '#0EA5E9' : 'var(--text-muted)',
                            fontWeight: 600, fontSize: 13, transition: 'all 150ms ease',
                        }}
                    >
                        <Icon size={16} /> {label}
                    </button>
                ))}
            </GlassCard>

            {mode === 'csv' ? (
                <>
                    {/* Sample download */}
                    <GlassCard delay={0.05} style={{ marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 700, margin: 0 }}>Download a sample file</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>See the required data format before uploading</p>
                        </div>
                        <a href="/api/sample" download style={{ textDecoration: 'none' }}>
                            <button className="btn-ghost" style={{ gap: 6 }}><Download size={13} /> Example File</button>
                        </a>
                    </GlassCard>

                    {/* Dropzone */}
                    <GlassCard delay={0.1} style={{ padding: 0, marginBottom: 20, overflow: 'hidden' }}>
                        <div {...getRootProps()} className={`dropzone ${isDragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`} style={{ borderRadius: 16, border: 'none', margin: 2 }}>
                            <input {...getInputProps()} />
                            <AnimatePresence mode="wait">
                                {file ? (
                                    <motion.div key="file" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                                        <FileSpreadsheet size={32} color="#22C55E" style={{ margin: '0 auto 12px' }} />
                                        <p style={{ color: '#4ADE80', fontWeight: 700, fontSize: 15 }}>{file.name}</p>
                                        <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>{(file.size / 1024).toFixed(1)} KB - Click or drag to replace</p>
                                    </motion.div>
                                ) : (
                                    <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                        <CloudUpload size={32} color={isDragActive ? '#0EA5E9' : 'var(--text-muted)'} style={{ margin: '0 auto 12px' }} />
                                        <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 16 }}>{isDragActive ? 'Drop your file here' : 'Drag and drop your file here'}</p>
                                        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 6 }}>or click to browse - Supports CSV, XLS, XLSX</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </GlassCard>

                    {/* Loading */}
                    <AnimatePresence>
                        {isAnalyzing && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                <GlassCard delay={0} style={{ marginBottom: 20 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                                        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${stage?.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {StageIcon && <StageIcon size={18} color={stage?.color} />}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 600, margin: 0 }}>{stage?.label}</p>
                                        </div>
                                        <Loader2 size={18} color="var(--text-muted)" className="animate-spin" />
                                    </div>
                                    <div className="progress-track">
                                        <motion.div className="progress-fill-accent" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.6 }} />
                                    </div>
                                    <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 6, textAlign: 'right' }}>{progress}%</p>
                                </GlassCard>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Analyze button */}
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button className="btn-primary" onClick={handleCSVAnalyze} disabled={isAnalyzing || !file} style={{ flex: 1, justifyContent: 'center', padding: '14px 24px' }}>
                            {isAnalyzing ? <><Loader2 size={18} className="animate-spin" /> Analyzing...</> : <><CloudUpload size={18} /> Analyze Containers</>}
                        </button>
                        {done && (
                            <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="btn-ghost" onClick={() => navigate('/results')} style={{ paddingLeft: 20, paddingRight: 20, gap: 6, fontWeight: 700 }}>
                                View Results <ArrowRight size={15} />
                            </motion.button>
                        )}
                    </div>
                </>
            ) : (
                /* Manual single container form */
                <>
                    <GlassCard delay={0.05}>
                        <p style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 700, marginBottom: 16, margin: '0 0 16px' }}>Enter Container Details</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            {FIELDS.map(f => (
                                <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    <label style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}>{f.label}</label>
                                    {f.type === 'select' ? (
                                        <select className="input-dark" value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} style={{ height: 38 }}>
                                            {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                                        </select>
                                    ) : (
                                        <input className="input-dark" type={f.type} placeholder={f.placeholder} value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} style={{ height: 38 }} />
                                    )}
                                </div>
                            ))}
                        </div>
                        <button className="btn-primary" onClick={handleSinglePredict} style={{ width: '100%', justifyContent: 'center', marginTop: 20, padding: '14px 24px' }}>
                            <Cpu size={18} /> Predict Risk
                        </button>
                    </GlassCard>

                    {/* Single result */}
                    <AnimatePresence>
                        {singleResult && (
                            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 16 }}>
                                <GlassCard delay={0} style={{
                                    background: singleResult.Risk_Level === 'Critical' ? 'rgba(239,68,68,0.06)' : 'rgba(34,197,94,0.06)',
                                    border: `1px solid ${singleResult.Risk_Level === 'Critical' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.18)'}`,
                                }}>
                                    <div style={{ textAlign: 'center' }}>
                                        {singleResult.Risk_Level === 'Critical'
                                            ? <AlertCircle size={40} color="#EF4444" style={{ margin: '0 auto 12px' }} />
                                            : <CheckCircle2 size={40} color="#22C55E" style={{ margin: '0 auto 12px' }} />}
                                        <p style={{ color: singleResult.Risk_Level === 'Critical' ? '#EF4444' : '#22C55E', fontSize: 40, fontWeight: 900, margin: 0 }}>
                                            {singleResult.Risk_Score !== undefined ? `${(singleResult.Risk_Score * 100).toFixed(1)}%` : '--'}
                                        </p>
                                        <div style={{ marginTop: 8 }}>
                                            <span className={singleResult.Risk_Level === 'Critical' ? 'badge-critical' : 'badge-low'}>
                                                <span className="badge-dot" style={{ background: singleResult.Risk_Level === 'Critical' ? '#EF4444' : '#22C55E' }} />
                                                {singleResult.Risk_Level} Risk
                                            </span>
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 12 }}>{singleResult.Explanation}</p>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}

            {/* Error */}
            <AnimatePresence>
                {error && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ marginTop: 12 }}>
                        <GlassCard delay={0} style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', gap: 10 }}>
                            <AlertCircle size={16} color="#EF4444" style={{ flexShrink: 0, marginTop: 1 }} />
                            <p style={{ color: '#FCA5A5', fontSize: 13, margin: 0 }}>{error}</p>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Success */}
            <AnimatePresence>
                {done && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: 12 }}>
                        <GlassCard delay={0} style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.18)', display: 'flex', gap: 10 }}>
                            <CheckCircle2 size={18} color="#22C55E" />
                            <div>
                                <p style={{ color: '#4ADE80', fontSize: 13, fontWeight: 700, margin: 0 }}>Analysis Complete</p>
                                <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 2 }}>Risk predictions are ready to view.</p>
                            </div>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
