import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { AnimatePresence, motion } from 'framer-motion';
import TopNavbar from './components/TopNavbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Results from './pages/Results';
import Alerts from './pages/Alerts';
import Analytics from './pages/Analytics';
import SimulateRisk from './pages/SimulateRisk';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.25, ease: 'easeInOut' },
};

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<motion.div {...pageTransition}><Home /></motion.div>} />
        <Route path="/dashboard" element={<motion.div {...pageTransition}><Dashboard /></motion.div>} />
        <Route path="/upload" element={<motion.div {...pageTransition}><Upload /></motion.div>} />
        <Route path="/results" element={<motion.div {...pageTransition}><Results /></motion.div>} />
        <Route path="/alerts" element={<motion.div {...pageTransition}><Alerts /></motion.div>} />
        <Route path="/analytics" element={<motion.div {...pageTransition}><Analytics /></motion.div>} />
        <Route path="/simulate" element={<motion.div {...pageTransition}><SimulateRisk /></motion.div>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>
          <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background 300ms ease' }}>
            <TopNavbar />
            <main style={{ paddingTop: 60 }}>
              <AnimatedRoutes />
            </main>
          </div>
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}
