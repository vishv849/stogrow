import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, X, MessageSquare, Wallet, CheckCircle, AlertCircle, TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react';
import api from '../api';

const SUGGESTIONS = [
    { label: '💼 Check Portfolio P&L', text: 'Show my portfolio P&L and holdings summary' },
    { label: '📈 Analyze RELIANCE', text: 'Analyze RELIANCE stock and show recommendation' },
    { label: '🏛️ What are G-Secs?', text: 'Explain Government Securities (G-Secs) and bonds' },
    { label: '⚡ Buy 2 shares of TCS', text: 'Buy 2 shares of TCS' }
];

export default function AiAssistantWidget({ onUserUpdate }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            sender: 'ai',
            text: `👋 Hello! I am **Stogrow Copilot**, your AI quant assistant.

How can I help you grow your portfolio today? You can ask me to:
- Analyze any stock (e.g. *"Analyze HDFCBANK"*)
- Review holdings (e.g. *"Review my portfolio"*)
- Place trades (e.g. *"Buy 5 shares of RELIANCE"* or *"Sell 1 share of TCS"*)`
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [executingTrade, setExecutingTrade] = useState(null); // stores order ID being executed
    const [tradeStatus, setTradeStatus] = useState(null); // 'success' or 'error'
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            setTimeout(scrollToBottom, 100);
        }
    }, [messages, isOpen, loading]);

    const handleSendMessage = async (textToSend) => {
        const text = textToSend || input;
        if (!text.trim()) return;

        if (!textToSend) setInput('');
        
        // Append user message
        const newMsg = { sender: 'user', text };
        setMessages(prev => [...prev, newMsg]);
        setLoading(true);

        try {
            // Get last 6 messages as history
            const history = messages.map(m => ({
                sender: m.sender,
                text: m.text
            }));

            const res = await api.post('/api/ai/chat', {
                message: text,
                chatHistory: history
            });

            // Res model contains { text, action }
            setMessages(prev => [...prev, {
                sender: 'ai',
                text: res.data.text,
                action: res.data.action
            }]);
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, {
                sender: 'ai',
                text: '⚠️ Sorry, I encountered a connection problem. Please verify the server status and try again.'
            }]);
        } finally {
            setLoading(false);
        }
    };

    // Execute order placed via AI chat action
    const handleExecuteTrade = async (action, messageIndex) => {
        const { stockSymbol, transactionType, quantity } = action;
        setExecutingTrade(messageIndex);
        setTradeStatus(null);

        try {
            const res = await api.post('/api/orders/place', {
                stockSymbol: stockSymbol.toUpperCase(),
                transactionType,
                orderType: 'market',
                productType: 'CNC',
                quantity
            });

            if (res.data && res.data.order) {
                setTradeStatus('success');
                // Update local storage user details if returned
                if (res.data.walletBalance !== undefined) {
                    const user = JSON.parse(localStorage.getItem('user') || '{}');
                    if (user.wallet) {
                        user.wallet.balance = res.data.walletBalance;
                        localStorage.setItem('user', JSON.stringify(user));
                        if (onUserUpdate) onUserUpdate();
                    }
                }
                
                // Append system confirmation message to chat
                setMessages(prev => {
                    const next = [...prev];
                    // Clean the action so the user cannot click execute again
                    if (next[messageIndex]) {
                        delete next[messageIndex].action;
                    }
                    next.push({
                        sender: 'ai',
                        text: `✅ **Trade Executed successfully!**
Your market order to **${transactionType.toUpperCase()} ${quantity} shares of ${stockSymbol.toUpperCase()}** has been filled at **₹${res.data.order.executedPrice}**.
Brokerage charged: ₹${res.data.order.brokerage}.
Your new wallet balance is **₹${res.data.walletBalance?.toLocaleString('en-IN')}**.`
                    });
                    return next;
                });
            }
        } catch (err) {
            console.error('AI Trade execution failed:', err);
            setTradeStatus('error');
            const errMsg = err.response?.data?.message || 'Order failed due to insufficient funds or market closures.';
            setMessages(prev => [
                ...prev,
                {
                    sender: 'ai',
                    text: `❌ **Trade execution failed**: ${errMsg}`
                }
            ]);
        } finally {
            setExecutingTrade(null);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {/* Collapse Trigger Button */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`w-14 h-14 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-colors border ${isOpen ? 'bg-slate-900 border-slate-700 text-white' : 'bg-primary border-primary/20 text-white shadow-primary/20'}`}
            >
                {isOpen ? <X size={24} /> : <MessageSquare size={24} className="animate-pulse" />}
            </motion.button>

            {/* Chat Pane */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="glass border border-white/10 rounded-2xl shadow-2xl flex flex-col h-[520px] w-[370px] absolute bottom-16 right-0 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="px-4 py-3 bg-slate-950/60 border-b border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center">
                                    <Sparkles size={16} className="text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white leading-none">Stogrow Copilot</h3>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Quant AI Advisor</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors">
                                <X size={16} />
                            </button>
                        </div>

                        {/* Messages Body */}
                        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5 scroll-smooth">
                            {messages.map((m, idx) => {
                                const isAi = m.sender === 'ai';
                                return (
                                    <div key={idx} className={`flex flex-col ${isAi ? 'items-start' : 'items-end'} w-full`}>
                                        <div className={`text-xs px-3.5 py-2.5 rounded-2xl max-w-[85%] whitespace-pre-line leading-relaxed ${isAi ? 'bg-slate-900/60 border border-slate-800/40 text-slate-200 rounded-tl-none' : 'bg-primary/95 text-white font-medium rounded-tr-none shadow-sm shadow-primary/10'}`}>
                                            {/* Process Markdown bold references manually or keep simple */}
                                            {m.text}
                                        </div>

                                        {/* Action Card Renderer */}
                                        {isAi && m.action && m.action.type === 'place_order' && (
                                            <div className="mt-2 w-[85%] bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5 shadow-md">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Trade Confirmation</span>
                                                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${m.action.transactionType === 'buy' ? 'bg-[#00e5a3]/10 text-primary border border-primary/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                                        {m.action.transactionType}
                                                    </span>
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-white font-mono">{m.action.stockSymbol}</h4>
                                                    <p className="text-xs text-slate-400 mt-0.5">Quantity: <span className="font-bold text-white font-mono">{m.action.quantity}</span></p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleExecuteTrade(m.action, idx)}
                                                        disabled={executingTrade !== null}
                                                        className={`flex-1 text-xs py-2 rounded-lg font-bold transition-all text-center flex justify-center items-center gap-1 ${executingTrade === idx ? 'bg-slate-800 text-slate-400' : 'bg-primary hover:bg-[#00b88c] text-white shadow-sm shadow-primary/10 cursor-pointer'}`}
                                                    >
                                                        {executingTrade === idx ? (
                                                            <>
                                                                <span className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                                                                Processing...
                                                            </>
                                                        ) : (
                                                            <>Confirm Trade</>
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setMessages(prev => {
                                                                const next = [...prev];
                                                                if (next[idx]) delete next[idx].action;
                                                                next.push({ sender: 'ai', text: '🚫 Trade ticket cancelled.' });
                                                                return next;
                                                            });
                                                        }}
                                                        disabled={executingTrade !== null}
                                                        className="px-3 text-xs py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-lg font-semibold transition-colors cursor-pointer"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            {loading && (
                                <div className="flex items-start self-start max-w-[80%]">
                                    <div className="bg-slate-900/60 border border-slate-800/40 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1.5 items-center">
                                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Suggestions */}
                        {messages.length === 1 && (
                            <div className="px-4 py-2 border-t border-white/5 flex flex-col gap-1.5 bg-slate-950/20">
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Quick Prompts</p>
                                <div className="flex flex-col gap-1">
                                    {SUGGESTIONS.map(s => (
                                        <button
                                            key={s.label}
                                            onClick={() => handleSendMessage(s.text)}
                                            className="text-left text-xs text-slate-300 hover:text-white bg-slate-900/40 hover:bg-slate-900 border border-slate-800/40 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer truncate"
                                        >
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Input Footer */}
                        <form
                            onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                            className="p-3 bg-slate-950/80 border-t border-white/5 flex gap-2"
                        >
                            <input
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder="Ask Stogrow Copilot..."
                                className="flex-1 bg-slate-900 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-primary/50 transition-colors"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${!input.trim() || loading ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-primary border-primary text-white cursor-pointer shadow-sm shadow-primary/10 hover:bg-[#00b88c]'}`}
                            >
                                <Send size={14} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
