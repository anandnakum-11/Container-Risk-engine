import { NavLink, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Home, LayoutDashboard, Upload, ClipboardList,
    AlertTriangle, BarChart3, Cpu, Menu, X, Container, Sun, Moon,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const NAV = [
    { to: '/',          label: 'Home',        icon: Home },
    { to: '/dashboard', label: 'Dashboard',   icon: LayoutDashboard },
    { to: '/upload',    label: 'Analysis',    icon: Upload },
    { to: '/results',   label: 'Results',     icon: ClipboardList },
    { to: '/alerts',    label: 'Risk Alerts', icon: AlertTriangle },
    { to: '/analytics', label: 'Analytics',   icon: BarChart3 },
    { to: '/simulate',  label: 'Simulate',    icon: Cpu },
];

export default function TopNavbar() {
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [modelReady, setModelReady] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        const check = () => axios.get('/api/status').then(r => setModelReady(r.data.trained)).catch(() => {});
        check();
        const id = setInterval(check, 15000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', fn);
        return () => window.removeEventListener('scroll', fn);
    }, []);

    return (
        <>
            <header style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
                background: scrolled ? 'var(--nav-bg-scroll)' : 'var(--nav-bg)',
                borderBottom: `1px solid ${scrolled ? 'rgba(56,189,248,0.16)' : 'rgba(56,189,248,0.08)'}`,
                backdropFilter: 'blur(24px) saturate(180%)',
                transition: 'all 300ms ease',
                boxShadow: scrolled ? '0 4px 32px rgba(0,0,0,0.15)' : 'none',
            }}>
                <div style={{
                    maxWidth: 1380, margin: '0 auto',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0 24px', height: 58,
                }}>
                    {/* Logo */}
                    <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
                        <motion.div
                            whileHover={{ rotate: [0, -6, 6, 0], transition: { duration: 0.4 } }}
                            style={{
                                width: 34, height: 34, borderRadius: 9,
                                background: 'linear-gradient(135deg, #0EA5E9, #4F46E5)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                boxShadow: '0 0 18px rgba(14,165,233,0.45)',
                                flexShrink: 0,
                            }}
                        >
                            <Container size={18} color="white" />
                        </motion.div>
                        <div>
                            <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 800, lineHeight: 1.2, margin: 0, letterSpacing: '-0.01em' }}>SmartContainer</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>Risk Engine</p>
                        </div>
                    </NavLink>

                    {/* Desktop nav */}
                    <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {NAV.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to} to={to}
                                className={({ isActive }) => `top-nav-item${isActive ? ' top-nav-active' : ''}`}
                            >
                                <Icon size={13} /> {label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Right side */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        {/* Theme toggle */}
                        <motion.button
                            whileHover={{ scale: 1.1, rotate: 15 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            style={{
                                background: 'rgba(14,165,233,0.08)',
                                border: '1px solid var(--border)',
                                borderRadius: 10, padding: 7, cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--accent-bright)',
                                transition: 'all 200ms ease',
                            }}
                        >
                            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                        </motion.button>
                        <motion.div
                            animate={{ opacity: [0.8, 1, 0.8] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                background: modelReady ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                                border: `1px solid ${modelReady ? 'rgba(16,185,129,0.28)' : 'rgba(239,68,68,0.22)'}`,
                                borderRadius: 999, padding: '4px 12px',
                                fontSize: 10, fontWeight: 700, letterSpacing: '0.06em',
                                color: modelReady ? '#34D399' : '#FCA5A5',
                                transition: 'all 400ms ease',
                            }}
                        >
                            {modelReady
                                ? <span className="live-dot" style={{ width: 6, height: 6 }} />
                                : <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444', display: 'inline-block', animation: 'pulse-dot 1.5s ease infinite' }} />
                            }
                            {modelReady ? 'MODEL LIVE' : 'OFFLINE'}
                        </motion.div>
                        <button
                            className="mobile-menu-btn"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 8 }}
                        >
                            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: '100%' }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: '100%' }}
                        transition={{ type: 'spring', stiffness: 280, damping: 30 }}
                        style={{
                            position: 'fixed', top: 58, right: 0, bottom: 0, zIndex: 150,
                            width: 260, background: 'var(--nav-bg-scroll)',
                            borderLeft: '1px solid var(--border)',
                            backdropFilter: 'blur(24px)', padding: 16, overflowY: 'auto',
                        }}
                    >
                        {NAV.map(({ to, label, icon: Icon }, i) => (
                            <motion.div
                                key={to}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.04 }}
                            >
                                <NavLink
                                    to={to}
                                    className={({ isActive }) => `mobile-nav-item${isActive ? ' top-nav-active' : ''}`}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    <Icon size={16} /> {label}
                                </NavLink>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
