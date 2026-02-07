import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, PieChart, Layers, TrendingUp } from 'lucide-react';

const Home = () => {
    return (
        <div className="min-h-screen relative overflow-hidden">
            <div className="absolute inset-0 z-0">
                <div className="absolute top-20 left-20 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl animate-pulse-slow"></div>
                <div className="absolute bottom-20 right-20 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-3xl animate-pulse-slow delay-1000"></div>
            </div>

            <main className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-4">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <span className="inline-block px-4 py-2 rounded-full border border-primary/30 text-primary bg-primary/5 text-sm font-semibold mb-6">
                        Advanced Multi-Asset Analysis
                    </span>
                    <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight leading-none bg-gradient-to-br from-white via-gray-200 to-gray-500 bg-clip-text text-transparent">
                        STOGROW
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-10 font-light">
                        Master your portfolio with data-driven insights. Analyze multi-allocation funds across Equity, Debt, and Gold in real-time.
                    </p>

                    <div className="flex flex-col md:flex-row gap-6 justify-center">
                        <Link to="/dashboard" className="group relative px-8 py-4 bg-primary text-background font-bold text-lg rounded-full overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(102,252,241,0.5)]">
                            <span className="relative z-10 flex items-center gap-2">
                                Launch Dashboard <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </span>
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                        </Link>
                        <button className="px-8 py-4 border border-white/10 bg-white/5 backdrop-blur-sm text-white font-medium text-lg rounded-full hover:bg-white/10 transition-colors">
                            Learn More
                        </button>
                    </div>
                </motion.div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-6xl w-full text-left">
                    <FeatureCard
                        icon={<PieChart className="text-primary" size={32} />}
                        title="Diverse Allocation"
                        desc="Visualize split between asset classes to optimize risk."
                    />
                    <FeatureCard
                        icon={<TrendingUp className="text-secondary" size={32} />}
                        title="Growth Projection"
                        desc="Forecast future wealth with our advanced CAGR engine."
                    />
                    <FeatureCard
                        icon={<Layers className="text-accent" size={32} />}
                        title="Deep Analysis"
                        desc="Inspect top holdings and sector-wise distribution."
                    />
                </div>
            </main>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="glass-card p-8 border border-white/5 bg-surface/20"
    >
        <div className="mb-4 bg-white/5 w-14 h-14 rounded-2xl flex items-center justify-center">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400 leading-relaxed">{desc}</p>
    </motion.div>
);

export default Home;
