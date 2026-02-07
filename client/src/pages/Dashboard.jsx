import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FundCard from '../components/FundCard';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const [funds, setFunds] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFunds = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/funds`);
                setFunds(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchFunds();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="p-8 pb-20 max-w-7xl mx-auto">
            <header className="mb-12 text-center md:text-left">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-5xl font-extrabold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent mb-2"
                >
                    Multi-Allocation Funds
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="text-lg text-gray-400 font-light"
                >
                    Analyze and compare diversified asset strategies for optimal growth.
                </motion.p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {funds.map((fund, index) => (
                    <motion.div
                        key={fund._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.4 }}
                    >
                        <FundCard fund={fund} />
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
