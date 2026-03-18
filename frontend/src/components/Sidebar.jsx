import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, AlertTriangle, BarChart3, Cpu, Settings, Ship, Anchor, AlertOctagon, Shield } from 'lucide-react';
import { AnimatedContainer } from './AnimatedContainer';

const NAV = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/upload', icon: Package, label: 'Analysis' },
    { to: '/results', icon: BarChart3, label: 'Results' },
    { to: '/alerts', icon: AlertTriangle, label: 'Risk Alerts' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/simulate', icon: Cpu, label: 'Simulate Risk' },
];

export default function Sidebar() {
    return (
        <aside style={{
            position: 'fixed', left: 0, top: 0, height: '100vh', width: 240,
            background: '#0b1120',
            borderRight: '1px solid rgba(6,182,212,0.15)',
            display: 'flex', flexDirection: 'column',
            zIndex: 50,
            overflowY: 'auto',
            overflowX: 'hidden',
        }}>

            {/* Logo */}
            <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(6,182,212,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ position: 'relative' }}>
                        <div style={{
                            padding: 8, background: 'rgba(6,182,212,0.15)', borderRadius: 10,
                            border: '1px solid rgba(6,182,212,0.3)',
                        }}>
                            <Ship size={20} color="#22d3ee" />
                        </div>
                        <div className="animate-float" style={{ position: 'absolute', bottom: -4, right: -4, animationDelay: '500ms' }}>
                            <div style={{ width: 12, height: 8, background: '#06b6d4', borderRadius: 2, boxShadow: '0 0 6px rgba(6,182,212,0.6)' }} />
                        </div>
                    </div>
                    <div>
                        <p style={{ color: '#f1f5f9', fontWeight: 800, fontSize: 13, lineHeight: 1.2 }}>SmartContainer</p>
                        <p style={{ color: '#475569', fontSize: 10, fontWeight: 500 }}>Risk Engine v1.0</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav style={{ flex: 1, padding: '12px 10px' }}>
                <p style={{ color: '#1e3a4a', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '8px 8px 6px' }}>Navigation</p>
                {NAV.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        style={{ marginBottom: 2, textDecoration: 'none' }}
                        className={({ isActive }) =>
                            `sidebar-nav-item ${isActive ? 'sidebar-nav-active' : ''}`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <Icon size={15} />
                                <span style={{ flex: 1 }}>{label}</span>
                                {isActive && (
                                    <div style={{
                                        width: 7, height: 7, borderRadius: '50%', background: '#22d3ee',
                                        boxShadow: '0 0 6px rgba(34,211,238,0.8)',
                                        animation: 'pulse-dot 2s ease-in-out infinite',
                                    }} />
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Container Yard Port Scene */}
            <div style={{ margin: '0 10px 10px', padding: 12, background: 'rgba(6,182,212,0.04)', borderRadius: 12, border: '1px solid rgba(6,182,212,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 4, marginBottom: 8 }}>
                    <AnimatedContainer variant="cyan" size="sm" animate="float" delay={0} />
                    <AnimatedContainer variant="red" size="sm" animate="float" delay={200} />
                    <AnimatedContainer variant="green" size="sm" animate="float" delay={400} />
                </div>
                <p style={{ color: '#1e3a4a', fontSize: 9, fontWeight: 600, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Container Yard Active</p>
            </div>

            {/* Risk Legend */}
            <div style={{ padding: '10px 14px', borderTop: '1px solid rgba(6,182,212,0.08)' }}>
                <p style={{ color: '#1e3a4a', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Risk Legend</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AlertOctagon size={12} color="#f87171" />
                        <span style={{ color: '#94a3b8', fontSize: 11 }}>Critical Risk</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Shield size={12} color="#34d399" />
                        <span style={{ color: '#94a3b8', fontSize: 11 }}>Low Risk</span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div style={{ padding: '10px 14px 14px', borderTop: '1px solid rgba(6,182,212,0.08)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Anchor size={13} color="#334155" />
                <span style={{ color: '#334155', fontSize: 10 }}>Port Authority System</span>
            </div>
        </aside>
    );
}
