import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import FundAnalysis from './pages/FundAnalysis';

function App() {
  return (
    <Router>
      <div className="bg-background min-h-screen text-white font-sans selection:bg-primary selection:text-background">

        {/* Simple Navbar for Navigation */}
        <nav className="glass-nav px-8 py-4 flex justify-between items-center z-50">
          <a href="/" className="text-2xl font-bold tracking-tight text-white hover:text-primary transition-colors">
            STOGROW
          </a>
          <div className="flex gap-6 text-sm font-medium text-gray-400">
            <a href="/dashboard" className="hover:text-white transition-colors">Dashboard</a>
            <a href="#" className="hover:text-white transition-colors">Portfolio</a>
            <a href="#" className="hover:text-white transition-colors">Insights</a>
          </div>
          <button className="px-4 py-2 text-sm bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-colors border border-white/5">
            Sign In
          </button>
        </nav>

        <div className="pt-20"> {/* Add padding top for fixed navbar */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analysis/:id" element={<FundAnalysis />} />
          </Routes>
        </div>

        {/* Footer */}
        <footer className="border-t border-white/5 py-8 mt-20 text-center text-gray-600 text-sm">
          <p>© 2024 Stogrow Analytics. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
