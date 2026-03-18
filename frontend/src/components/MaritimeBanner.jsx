/**
 * MaritimeBanner — reusable top banner with floating containers for every page.
 * Usage: <MaritimeBanner title="Upload Data" subtitle="..." icon={Upload} color="cyan" variant={['cyan','red','green']} />
 */
import { motion } from 'framer-motion';
import { AnimatedContainer, MiniContainer } from './AnimatedContainer';

const ACCENT = {
    cyan: { glow: 'rgba(6,182,212,0.12)', border: 'rgba(6,182,212,0.2)', text: '#22d3ee', badge: 'rgba(6,182,212,0.1)', iconBg: 'rgba(6,182,212,0.15)', line: '#06b6d4' },
    red: { glow: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)', text: '#f87171', badge: 'rgba(239,68,68,0.1)', iconBg: 'rgba(239,68,68,0.13)', line: '#ef4444' },
    green: { glow: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)', text: '#34d399', badge: 'rgba(16,185,129,0.08)', iconBg: 'rgba(16,185,129,0.13)', line: '#10b981' },
    amber: { glow: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', text: '#fbbf24', badge: 'rgba(245,158,11,0.08)', iconBg: 'rgba(245,158,11,0.13)', line: '#f59e0b' },
    purple: { glow: 'rgba(168,85,247,0.1)', border: 'rgba(168,85,247,0.2)', text: '#c084fc', badge: 'rgba(168,85,247,0.08)', iconBg: 'rgba(168,85,247,0.13)', line: '#a855f7' },
};

// 3-5 small animated containers to add visual interest
const CONTAINER_PRESETS = {
    upload: [{ v: 'cyan', delay: 0 }, { v: 'green', delay: 200 }, { v: 'yellow', delay: 400 }],
    results: [{ v: 'red', delay: 0 }, { v: 'cyan', delay: 200 }, { v: 'green', delay: 400 }],
    alerts: [{ v: 'red', delay: 0 }, { v: 'red', delay: 200 }, { v: 'yellow', delay: 400 }],
    analytics: [{ v: 'cyan', delay: 0 }, { v: 'blue', delay: 200 }, { v: 'green', delay: 400 }],
    simulate: [{ v: 'purple' || 'blue', delay: 0 }, { v: 'cyan', delay: 200 }, { v: 'green', delay: 400 }],
    dashboard: [{ v: 'cyan', delay: 0 }, { v: 'red', delay: 200 }, { v: 'green', delay: 400 }],
};

export default function MaritimeBanner({
    title,
    subtitle,
    icon: Icon,
    color = 'cyan',
    preset = 'dashboard',
    badge,
    stats = [],
}) {
    const c = ACCENT[color] || ACCENT.cyan;
    const containers = CONTAINER_PRESETS[preset] || CONTAINER_PRESETS.dashboard;

    return (
        <div style={{
            position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(135deg, #0b1623 0%, #0d1a2e 60%, #091b18 100%)',
            border: `1px solid ${c.border}`,
            borderRadius: 20, marginBottom: 28, marginTop: 4,
        }}>
            {/* Maritime grid */}
            <div className="maritime-grid" style={{ position: 'absolute', inset: 0, opacity: 0.8 }} />

            {/* Glow orb */}
            <div style={{
                position: 'absolute', top: -40, right: -40, width: 280, height: 280,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${c.glow} 0%, transparent 70%)`,
            }} />

            {/* Animated container stack — right side */}
            <div style={{ position: 'absolute', right: 24, bottom: 0, opacity: 0.7 }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
                    {containers.map(({ v, delay }, i) => (
                        <AnimatedContainer key={i} variant={v} size="md" animate="float" delay={delay} />
                    ))}
                </div>
            </div>

            {/* Wave */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 24, background: `linear-gradient(to top, ${c.glow}, transparent)` }} />

            {/* Bottom accent bar */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: c.line, opacity: 0.5 }} />

            {/* Content */}
            <div style={{ position: 'relative', zIndex: 5, padding: '28px 32px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: stats.length ? 20 : 0 }}>
                    {/* Icon */}
                    {Icon && (
                        <motion.div
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.35 }}
                            style={{
                                width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                                background: c.iconBg, border: `1px solid ${c.border}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}
                        >
                            <Icon size={22} color={c.text} />
                        </motion.div>
                    )}

                    <div style={{ flex: 1 }}>
                        {badge && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: 6,
                                    background: c.badge, border: `1px solid ${c.border}`,
                                    borderRadius: 999, padding: '3px 10px', marginBottom: 8,
                                }}
                            >
                                <span style={{ width: 5, height: 5, borderRadius: '50%', background: c.text, animation: 'pulse-dot 2s ease-in-out infinite' }} />
                                <span style={{ color: c.text, fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{badge}</span>
                            </motion.div>
                        )}
                        <motion.h2
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, delay: 0.05 }}
                            style={{ color: '#f1f5f9', fontSize: 22, fontWeight: 900, margin: 0, lineHeight: 1.2 }}
                        >
                            {title}
                        </motion.h2>
                        {subtitle && (
                            <motion.p
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, delay: 0.1 }}
                                style={{ color: '#475569', fontSize: 13, margin: '6px 0 0' }}
                            >
                                {subtitle}
                            </motion.p>
                        )}
                    </div>
                </div>

                {/* Optional stat pills */}
                {stats.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.2 }}
                        style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
                    >
                        {stats.map(({ label, value, color: sc }) => (
                            <div key={label} style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '7px 12px',
                                border: '1px solid rgba(255,255,255,0.06)',
                            }}>
                                <MiniContainer color={sc || 'cyan'} />
                                <div>
                                    <p style={{ color: '#475569', fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
                                    <p style={{ color: '#f1f5f9', fontWeight: 800, fontSize: 14 }}>{value}</p>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    );
}
