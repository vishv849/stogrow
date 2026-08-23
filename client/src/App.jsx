import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import FundAnalysis from './pages/FundAnalysis';
import Portfolio from './pages/Portfolio';
import Markets from './pages/Markets';
import StockDetail from './pages/StockDetail';
import Orders from './pages/Orders';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProfilePage from './pages/ProfilePage';
import AiAdvisor from './pages/AiAdvisor';
import AuthModal from './components/AuthModal';
import MarketTicker from './components/MarketTicker';
import AiAssistantWidget from './components/AiAssistantWidget';
import { User, Wallet, BarChart2, BookOpen, PieChart, Home as HomeIcon, Activity, LogIn, Sparkles } from 'lucide-react';

const NavLink = ({ to, children, icon: Icon, isAi }) => {
  const location = useLocation();
  const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 text-sm font-bold transition-all px-3 py-4 border-b-2 relative ${
        active 
          ? isAi ? 'text-purple-400 border-purple-500 glow-text-ai' : 'text-primary border-primary glow-text-primary' 
          : 'text-slate-400 border-transparent hover:text-slate-200'
      }`}
    >
      {Icon && <Icon size={15} className={isAi && !active ? 'text-purple-400' : ''} />}
      {children}
      {isAi && (
        <span className="absolute top-2 right-[-8px] text-[7px] font-black uppercase tracking-tighter bg-purple-500 text-white px-1.5 py-0.2 rounded-full border border-purple-600 animate-pulse">
          AI
        </span>
      )}
    </Link>
  );
};

function AppInner() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  const handleUserUpdate = () => {
    const user = localStorage.getItem('user');
    if (user) setCurrentUser(JSON.parse(user));
  };

  useEffect(() => {
    handleUserUpdate();
  }, []);

  const handleLoginSuccess = (user) => setCurrentUser(user);
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  // Don't show navbar on login/signup pages
  if (isAuthPage) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
        <Route path="/signup" element={<SignupPage onLoginSuccess={handleLoginSuccess} />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen text-slate-100 selection:bg-primary/20 selection:text-primary">
      {/* Fixed top navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 glass-nav shadow-lg">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-black text-primary tracking-tight flex items-center gap-1.5 hover:opacity-90">
            <span className="text-white">STO</span>
            <span className="text-primary glow-text-primary">GROW</span>
          </Link>
          
          <div className="flex items-center gap-6 h-full">
            <NavLink to="/" icon={HomeIcon}>Home</NavLink>
            <NavLink to="/dashboard" icon={PieChart}>Funds</NavLink>
            <NavLink to="/markets" icon={Activity}>Markets</NavLink>
            <NavLink to="/ai-advisor" icon={Sparkles} isAi={true}>AI Advisor</NavLink>
            <NavLink to="/orders" icon={BookOpen}>Orders</NavLink>
            <NavLink to="/portfolio" icon={BarChart2}>Portfolio</NavLink>
          </div>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/60 border border-slate-800/80 rounded-lg text-slate-200">
                  <Wallet size={15} className="text-primary" />
                  <span className="text-sm font-bold font-mono">₹{currentUser.wallet?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0'}</span>
                </div>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/60 border border-slate-800/80 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#00e5a3] to-purple-600 flex items-center justify-center">
                    <span className="text-xs font-black text-white">
                      {currentUser.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <span className="text-sm text-slate-200 font-medium">{currentUser.name?.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer">
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 text-sm text-slate-300 hover:text-primary font-bold transition-colors flex items-center gap-1.5">
                  <LogIn size={15} /> Sign In
                </Link>
                <Link to="/signup" className="px-5 py-2 text-sm bg-primary hover:bg-secondary rounded-lg text-white font-bold transition-all shadow-md shadow-primary/10 hover:-translate-y-0.5">
                  Sign Up Free
                </Link>
              </div>
            )}
          </div>
        </div>
        {/* Live ticker below navbar */}
        <MarketTicker />
      </nav>

      {/* Content offset for navbar + ticker */}
      <div className="pt-24 pb-12 max-w-7xl mx-auto px-6">
        <Routes>
          <Route path="/" element={<Home currentUser={currentUser} onOpenAuth={() => setIsAuthModalOpen(true)} />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/portfolio" element={<Portfolio onUserUpdate={handleUserUpdate} />} />
          <Route path="/analysis/:id" element={<FundAnalysis />} />
          <Route path="/markets" element={<Markets />} />
          <Route path="/markets/:symbol" element={<StockDetail currentUser={currentUser} onOpenAuth={() => setIsAuthModalOpen(true)} />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/ai-advisor" element={<AiAdvisor />} />
          <Route path="/profile" element={<ProfilePage currentUser={currentUser} onLogout={handleLogout} />} />
        </Routes>
      </div>

      {/* Floating AI Assistant Widget */}
      <AiAssistantWidget onUserUpdate={handleUserUpdate} />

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
