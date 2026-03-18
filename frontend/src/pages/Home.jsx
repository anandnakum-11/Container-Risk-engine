import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Upload, BarChart3, Cpu, ArrowRight, Globe, CheckCircle } from 'lucide-react';
import { AnimatedContainer, ContainerScanAnimation } from '../components/AnimatedContainer';

/* ── Floating particle dot ── */
function Particle({ x, y, size, dur, delay, color }) {
    return (
        <motion.div
            style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: size, height: size, borderRadius: '50%', background: color, filter: 'blur(0.5px)', pointerEvents: 'none' }}
            animate={{ y: [0, -28, 0], opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeInOut' }}
        />
    );
}

const PARTICLES = [
    { x: 8,  y: 18, size: 3, dur: 6,  delay: 0,   color: 'rgba(56,189,248,0.7)' },
    { x: 84, y: 28, size: 2, dur: 8,  delay: 1,   color: 'rgba(129,140,248,0.6)' },
    { x: 22, y: 72, size: 4, dur: 7,  delay: 2,   color: 'rgba(56,189,248,0.5)' },
    { x: 68, y: 58, size: 2, dur: 9,  delay: 0.5, color: 'rgba(52,211,153,0.6)' },
    { x: 48, y: 12, size: 3, dur: 7,  delay: 3,   color: 'rgba(129,140,248,0.5)' },
    { x: 91, y: 82, size: 2, dur: 6,  delay: 1.5, color: 'rgba(56,189,248,0.6)' },
    { x: 34, y: 48, size: 2, dur: 10, delay: 4,   color: 'rgba(52,211,153,0.5)' },
    { x: 62, y: 88, size: 3, dur: 8,  delay: 2.5, color: 'rgba(56,189,248,0.4)' },
    { x: 15, y: 55, size: 2, dur: 7,  delay: 1.2, color: 'rgba(249,115,22,0.4)' },
    { x: 76, y: 10, size: 3, dur: 9,  delay: 3.5, color: 'rgba(56,189,248,0.5)' },
];


const PIPELINE = [
    { step: '01', label: 'Ingest CSV',          desc: 'Upload any container manifest — CSV or Excel' },
    { step: '02', label: 'Feature Engineering', desc: 'Weight variance, value ratio, importer frequency' },
    { step: '03', label: 'Dual-Model Scoring',  desc: 'XGBoost risk score + IsolationForest anomaly' },
    { step: '04', label: 'Risk Classification', desc: 'Critical / Low with plain-language explanation' },
];

const FEATURES = [
    { title: 'Batch CSV Analysis',  desc: 'Upload any manifest file. Every row scored instantly — no row limit.',      icon: Upload,   color: '#38BDF8', grad: 'rgba(56,189,248,0.1)'  },
    { title: 'XGBoost + IsoForest', desc: 'Gradient boosting scores probability; anomaly isolation catches unknowns.',  icon: Cpu,      color: '#818CF8', grad: 'rgba(129,140,248,0.1)' },
    { title: 'Live Analytics',      desc: 'ROC curves, confusion matrices, risk histograms — all updated live.',      icon: BarChart3, color: '#34D399', grad: 'rgba(52,211,153,0.1)' },
    { title: 'Route Intelligence',  desc: 'Flag suspicious trade corridors and low-frequency importers automatically.',icon: Globe,    color: '#F59E0B', grad: 'rgba(245,158,11,0.1)' },
];

export default function Home() {
    const navigate = useNavigate();

    return (
        <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', transition: 'background 300ms ease' }}>

            {/* ══ HERO ══ */}
            <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>

                {/* Background orbs */}
                <div className="orb orb-a" style={{ width: 700, height: 700, background: 'radial-gradient(circle,rgba(14,165,233,0.15) 0%,transparent 70%)', top: -200, right: -80 }} />
                <div className="orb orb-b" style={{ width: 600, height: 600, background: 'radial-gradient(circle,rgba(129,140,248,0.1) 0%,transparent 70%)', bottom: -150, left: -120 }} />
                <div className="orb orb-c" style={{ width: 400, height: 400, background: 'radial-gradient(circle,rgba(16,185,129,0.07) 0%,transparent 70%)', top: '35%', left: '58%' }} />

                {/* Grid lines */}
                <div style={{
                    position: 'absolute', inset: 0, pointerEvents: 'none',
                    backgroundImage: `linear-gradient(rgba(56,189,248,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,0.025) 1px,transparent 1px)`,
                    backgroundSize: '60px 60px',
                }} />

                {/* Particles */}
                {PARTICLES.map((p, i) => <Particle key={i} {...p} />)}

                {/* Content */}
                <div style={{ maxWidth: 1240, margin: '0 auto', padding: '110px 32px 80px', width: '100%', position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 40 }}>
                    <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }} style={{ flex: 1 }}>

                        {/* Live badge */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
                            <div style={{
                                display: 'inline-flex', alignItems: 'center', gap: 8,
                                background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.28)',
                                borderRadius: 999, padding: '5px 14px',
                            }}>
                                <span className="live-dot" />
                                <span style={{ color: '#34D399', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                                    AI-Powered Port Security — Live
                                </span>
                            </div>
                        </div>

                        {/* Headline */}
                        <h1 style={{ fontSize: 'clamp(44px,6.5vw,82px)', fontWeight: 900, lineHeight: 1.04, margin: '0 0 22px', maxWidth: 720, letterSpacing: '-0.025em' }}>
                            <span style={{ color: 'var(--text-primary)', display: 'block' }}>SmartContainer</span>
                            <span className="gradient-text" style={{ display: 'block' }}>Risk Engine</span>
                        </h1>

                        {/* Sub */}
                        <motion.p
                            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.55 }}
                            style={{ color: 'var(--text-secondary)', fontSize: 17, lineHeight: 1.78, maxWidth: 560, marginBottom: 40 }}
                        >
                            Analyze thousands of shipping containers in seconds. XGBoost-powered AI flags high-risk
                            shipments before they arrive — trained on your historical data, scored live on every upload.
                        </motion.p>

                        {/* CTA */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.5 }}
                            style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 60 }}
                        >
                            <button className="btn-primary" onClick={() => navigate('/upload')}>
                                <Upload size={17} /> Analyze Dataset <ArrowRight size={15} />
                            </button>
                            <button className="btn-ghost" onClick={() => navigate('/dashboard')}>
                                <BarChart3 size={15} /> View Dashboard
                            </button>
                        </motion.div>
                    </motion.div>

                    {/* ── Container Stack Visual ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 60 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                            flex: '0 0 auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                            alignItems: 'flex-end',
                            position: 'relative',
                        }}
                        className="container-stack-hero"
                    >
                        {/* Scan overlay glow */}
                        <div style={{
                            position: 'absolute', inset: -24, borderRadius: 24, zIndex: 0, pointerEvents: 'none',
                            background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)',
                        }} />

                        {/* Row 3 — top */}
                        <div style={{ display: 'flex', gap: 8, zIndex: 1 }}>
                            <AnimatedContainer variant="cyan" size="md" animate="float" delay={0} />
                        </div>

                        {/* Row 2 */}
                        <div style={{ display: 'flex', gap: 8, zIndex: 1 }}>
                            <AnimatedContainer variant="red" size="md" animate="float" delay={150} />
                            <AnimatedContainer variant="blue" size="md" animate="float" delay={300} />
                        </div>

                        {/* Row 1 — bottom */}
                        <div style={{ display: 'flex', gap: 8, zIndex: 1 }}>
                            <AnimatedContainer variant="green" size="md" animate="float" delay={400} />
                            <AnimatedContainer variant="yellow" size="md" animate="float" delay={550} />
                            <AnimatedContainer variant="purple" size="md" animate="float" delay={700} />
                        </div>

                        {/* Scanning line */}
                        <div className="scan-active" style={{
                            position: 'absolute', inset: -8, borderRadius: 12, zIndex: 2, pointerEvents: 'none',
                        }} />
                    </motion.div>
                </div>
            </section>

            {/* ══ PIPELINE ══ */}
            <section style={{ padding: '80px 32px', background: 'rgba(4,8,18,0.6)', borderTop: '1px solid rgba(56,189,248,0.07)', borderBottom: '1px solid rgba(56,189,248,0.07)' }}>
                <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                    <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }} style={{ textAlign: 'center', marginBottom: 48 }}>
                        <p style={{ color: '#38BDF8', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 8 }}>HOW IT WORKS</p>
                        <h2 style={{ color: 'var(--text-primary)', fontSize: 30, fontWeight: 800, margin: 0, letterSpacing: '-0.01em' }}>Four-Stage Risk Pipeline</h2>
                    </motion.div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 18 }}>
                        {PIPELINE.map(({ step, label, desc }, i) => (
                            <motion.div
                                key={step}
                                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
                                whileHover={{ y: -3, transition: { type: 'spring', stiffness: 300 } }}
                                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: '24px 20px', position: 'relative', overflow: 'hidden' }}
                            >
                                <div style={{ position: 'absolute', top: 12, right: 16, color: 'rgba(56,189,248,0.1)', fontSize: 44, fontWeight: 900, lineHeight: 1 }}>{step}</div>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#38BDF8', marginBottom: 16, boxShadow: '0 0 12px rgba(56,189,248,0.7)' }} />
                                <p style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>{label}</p>
                                <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6, margin: 0 }}>{desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══ FEATURES ══ */}
            <section style={{ padding: '80px 32px 100px', maxWidth: 1200, margin: '0 auto' }}>
                <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }} style={{ textAlign: 'center', marginBottom: 48 }}>
                    <p style={{ color: '#38BDF8', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 8 }}>CAPABILITIES</p>
                    <h2 style={{ color: 'var(--text-primary)', fontSize: 30, fontWeight: 800, margin: 0, letterSpacing: '-0.01em' }}>Built for Port Operations</h2>
                </motion.div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(258px,1fr))', gap: 20 }}>
                    {FEATURES.map(({ title, desc, icon: Icon, color, grad }, i) => (
                        <motion.div
                            key={title}
                            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
                            whileHover={{ y: -7, transition: { type: 'spring', stiffness: 260 } }}
                            className="glow-card"
                            style={{ padding: 28 }}
                        >
                            <div style={{ width: 50, height: 50, borderRadius: 14, background: grad, border: `1px solid ${color}32`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
                                <Icon size={23} color={color} />
                            </div>
                            <h3 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, margin: '0 0 8px', letterSpacing: '-0.01em' }}>{title}</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.68, margin: 0 }}>{desc}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Bottom CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.3 }}
                    style={{ textAlign: 'center', marginTop: 68, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}
                >
                    <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                        {['No ML expertise needed', 'Works with any manifest CSV', 'Instant scored results'].map((t) => (
                            <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-secondary)', fontSize: 14 }}>
                                <CheckCircle size={15} color="#34D399" /> {t}
                            </span>
                        ))}
                    </div>
                    <button className="btn-primary" onClick={() => navigate('/upload')} style={{ marginTop: 4 }}>
                        Start Analyzing <ArrowRight size={16} />
                    </button>
                </motion.div>
            </section>
        </div>
    );
}
