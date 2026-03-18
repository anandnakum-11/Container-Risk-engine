/* 
 * AnimatedContainer — 3D shipping container visual, ported from reference design
 */

const VARIANT_COLORS = {
    red: { main: '#ef4444', dark: '#b91c1c', light: '#f87171' },
    blue: { main: '#3b82f6', dark: '#1d4ed8', light: '#60a5fa' },
    green: { main: '#10b981', dark: '#065f46', light: '#34d399' },
    yellow: { main: '#f59e0b', dark: '#b45309', light: '#fcd34d' },
    cyan: { main: '#06b6d4', dark: '#155e75', light: '#22d3ee' },
    purple: { main: '#a855f7', dark: '#7e22ce', light: '#c084fc' },
    amber: { main: '#f59e0b', dark: '#92400e', light: '#fbbf24' },
};

const SIZE_MAP = {
    sm: { w: 64, h: 40, depth: 8, lines: 4 },
    md: { w: 96, h: 56, depth: 12, lines: 6 },
    lg: { w: 128, h: 80, depth: 16, lines: 8 },
};

const ANIMATE_CLASS = {
    float: 'animate-float',
    bounce: 'animate-bounce',
    slide: 'animate-slide-in',
    stack: 'animate-stack',
    none: '',
};

export function AnimatedContainer({
    variant = 'cyan',
    size = 'md',
    animate = 'none',
    delay = 0,
    showDoors = true,
    doorsOpen = false,
    className = '',
}) {
    const c = VARIANT_COLORS[variant] || VARIANT_COLORS.cyan;
    const s = SIZE_MAP[size];
    const animCls = ANIMATE_CLASS[animate] || '';

    return (
        <div
            className={`relative group transition-transform duration-300 ${animCls} ${className}`}
            style={{ animationDelay: `${delay}ms` }}
        >
            {/* Top face */}
            <div style={{
                position: 'absolute', top: -s.depth + 2, left: 4,
                width: s.w, height: s.depth,
                background: c.light, borderRadius: '2px 2px 0 0',
                transform: 'skewX(-10deg)',
            }} />

            {/* Side face */}
            <div style={{
                position: 'absolute', right: -(s.depth / 2 + 2), top: 0,
                width: s.depth / 2 + 2, height: s.h,
                background: c.dark, borderRadius: '0 2px 2px 0',
                transform: 'skewY(-10deg)',
            }} />

            {/* Main body */}
            <div style={{
                width: s.w, height: s.h, background: c.main,
                borderRadius: 4, position: 'relative', overflow: 'hidden',
                boxShadow: `0 4px 16px ${c.main}40`,
            }}>
                {/* Corrugation lines */}
                <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
                    {Array.from({ length: s.lines }).map((_, i) => (
                        <div key={i} style={{
                            flex: 1,
                            borderRight: i < s.lines - 1 ? '1px solid rgba(0,0,0,0.15)' : 'none',
                        }} />
                    ))}
                </div>

                {/* Doors */}
                {showDoors && (
                    <div style={{ position: 'absolute', inset: '4px 4px 4px 4px', display: 'flex', gap: 2 }}>
                        <div style={{
                            flex: 1, border: `2px solid ${c.dark}`, borderRadius: 2,
                            position: 'relative',
                            transform: doorsOpen ? 'rotateY(-60deg)' : 'rotateY(0)',
                            transformOrigin: 'left center',
                            transition: 'transform 500ms ease',
                        }}>
                            <div style={{ position: 'absolute', right: 2, top: '50%', transform: 'translateY(-50%)', width: 2, height: 8, background: 'rgba(0,0,0,0.3)', borderRadius: 2 }} />
                        </div>
                        <div style={{
                            flex: 1, border: `2px solid ${c.dark}`, borderRadius: 2,
                            position: 'relative',
                            transform: doorsOpen ? 'rotateY(60deg)' : 'rotateY(0)',
                            transformOrigin: 'right center',
                            transition: 'transform 500ms ease',
                        }}>
                            <div style={{ position: 'absolute', left: 2, top: '50%', transform: 'translateY(-50%)', width: 2, height: 8, background: 'rgba(0,0,0,0.3)', borderRadius: 2 }} />
                        </div>
                    </div>
                )}

                {/* Vent slots */}
                <div style={{ position: 'absolute', left: 4, top: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {[0, 1, 2].map(i => (
                        <div key={i} style={{ width: 4, height: 2, background: 'rgba(0,0,0,0.2)', borderRadius: 999 }} />
                    ))}
                </div>

                {/* Container code */}
                <div style={{ position: 'absolute', bottom: 2, left: 4, fontSize: 4, fontFamily: 'monospace', color: 'rgba(255,255,255,0.6)', fontWeight: 700, letterSpacing: 1 }}>
                    MSKU
                </div>
            </div>
        </div>
    );
}

/* Mini container icon for stats/badges */
export function MiniContainer({ color = 'cyan', style = {}, className = '' }) {
    const COLORS = {
        cyan: '#06b6d4', red: '#ef4444', green: '#10b981', yellow: '#f59e0b', neutral: '#64748b',
    };
    const bg = COLORS[color] || COLORS.cyan;

    return (
        <div className={className} style={{ position: 'relative', ...style }}>
            <div style={{ width: 40, height: 24, borderRadius: 3, background: bg, position: 'relative', overflow: 'hidden', boxShadow: `0 2px 8px ${bg}60` }}>
                <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
                    {[0, 1, 2, 3].map(i => (
                        <div key={i} style={{ flex: 1, borderRight: i < 3 ? '1px solid rgba(0,0,0,0.2)' : 'none' }} />
                    ))}
                </div>
                <div style={{ position: 'absolute', top: 2, bottom: 2, right: 4, width: 2, background: 'rgba(0,0,0,0.3)', borderRadius: 999 }} />
            </div>
            {/* 3D top */}
            <div style={{ position: 'absolute', top: -4, left: 2, width: 40, height: 5, background: bg, borderRadius: '2px 2px 0 0', opacity: 0.7, transform: 'skewX(-10deg)' }} />
            {/* 3D side */}
            <div style={{ position: 'absolute', top: 0, right: -4, width: 5, height: 24, background: bg, borderRadius: '0 2px 2px 0', opacity: 0.5, transform: 'skewY(-10deg)' }} />
        </div>
    );
}

/* Scanning overlay on top of a container */
export function ContainerScanAnimation() {
    return (
        <div style={{ position: 'relative' }}>
            <AnimatedContainer variant="cyan" size="lg" />
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 4 }}>
                <div className="animate-scan" style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                    background: 'linear-gradient(90deg, transparent, #06b6d4, transparent)',
                }} />
            </div>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(6,182,212,0.1)', borderRadius: 4 }} className="animate-pulse" />
        </div>
    );
}

/* Container loader — crane + bouncing dots */
export function ContainerLoader({ text = 'Processing...' }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '32px 0' }}>
            <div style={{ position: 'relative', width: 192, height: 128 }}>
                {/* Crane arm */}
                <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 3, height: 32, background: 'rgba(148,163,184,0.5)' }} />
                <div style={{ position: 'absolute', top: 32, left: '50%', transform: 'translateX(-50%)', width: 96, height: 3, background: 'rgba(148,163,184,0.5)' }} />

                {/* Container being lifted */}
                <div className="animate-crane-lift" style={{ position: 'absolute', top: 64, left: '50%', transform: 'translateX(-50%)' }}>
                    <AnimatedContainer variant="cyan" size="md" />
                </div>
            </div>

            {/* Ground containers */}
            <div style={{ display: 'flex', gap: 8, opacity: 0.5 }}>
                <AnimatedContainer variant="red" size="sm" />
                <AnimatedContainer variant="green" size="sm" />
                <AnimatedContainer variant="yellow" size="sm" />
            </div>

            {/* Dots + text */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {[0, 150, 300].map((d, i) => (
                    <div key={i} className="animate-bounce" style={{
                        width: 8, height: 8, borderRadius: '50%', background: '#06b6d4',
                        animationDelay: `${d}ms`,
                    }} />
                ))}
                <span style={{ color: '#94a3b8', fontWeight: 600 }}>{text}</span>
            </div>
        </div>
    );
}
