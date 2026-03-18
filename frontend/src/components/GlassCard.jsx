import { motion } from 'framer-motion';

export default function GlassCard({ children, delay = 0, style = {}, className = '', glow = false, noPad = false }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
            className={glow ? `glow-card ${className}` : `glass ${className}`}
            style={{ padding: noPad ? 0 : 20, ...style }}
        >
            {children}
        </motion.div>
    );
}

