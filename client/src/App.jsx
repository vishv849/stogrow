import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import FundAnalysis from './pages/FundAnalysis';
import Portfolio from './pages/Portfolio';
import Markets from './pages/Markets';
import StockDetail from './pages/StockDetail';
import Orders from './pages/Orders';
import AuthModal from './components/AuthModal';
import MarketTicker from './components/MarketTicker';
import { User, Wallet, BarChart2, BookOpen, PieChart, Home as HomeIcon, Activity } from 'lucide-react';

const NavLink = ({ to, children, icon: Icon }) => {
  const location = useLocation();
  const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${active ? 'text-white bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
    >
      {Icon && <Icon size={15} />}
      {children}
    </Link>
  );
};

function AppInner() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) setCurrentUser(JSON.parse(user));
  }, []);

  const handleLoginSuccess = (user) => setCurrentUser(user);
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-surface text-white">
      {/* Fixed top navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-surface/40 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
          <Link to="/" className="text-xl font-black bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">
            STOGROW
          </Link>
          <div className="flex items-center gap-1">
            <NavLink to="/" icon={HomeIcon}>Home</NavLink>
            <NavLink to="/dashboard" icon={PieChart}>Funds</NavLink>
            <NavLink to="/markets" icon={Activity}>Markets</NavLink>
            <NavLink to="/orders" icon={BookOpen}>Orders</NavLink>
            <NavLink to="/portfolio" icon={BarChart2}>Portfolio</NavLink>
          </div>
          <div className="flex items-center gap-3">
            {currentUser ? (
              <>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                  <Wallet size={14} className="text-emerald-400" />
                  <span className="text-sm font-bold text-emerald-400">₹{currentUser.wallet?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0'}</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
                  <User size={14} className="text-gray-400" />
                  <span className="text-sm">{currentUser.name}</span>
                </div>
                <button onClick={handleLogout} className="px-3 py-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 rounded-full text-red-400 border border-red-500/20 transition-colors">
                  Logout
                </button>
              </>
            ) : (
              <button onClick={() => setIsAuthModalOpen(true)} className="px-4 py-2 text-sm bg-emerald-500 hover:bg-emerald-400 rounded-full text-white font-semibold transition-colors shadow-lg shadow-emerald-500/20">
                Sign In
              </button>
            )}
          </div>
        </div>
        {/* Live ticker below navbar */}
        <MarketTicker />
      </nav>

      {/* Content offset for navbar + ticker (~76px nav + ~34px ticker = ~110px) */}
      <div className="pt-28">
        <Routes>
          <Route path="/" element={<Home currentUser={currentUser} onOpenAuth={() => setIsAuthModalOpen(true)} />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/analysis/:id" element={<FundAnalysis />} />
          <Route path="/markets" element={<Markets />} />
          <Route path="/markets/:symbol" element={<StockDetail />} />
          <Route path="/orders" element={<Orders />} />
        </Routes>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppInner />
    </Router>
  );
}

export default App;
