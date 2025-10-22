"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function ShopAndBank() {
    const [bankBalance, setBankBalance] = useState<number>(0);
    const [transactions, setTransactions] = useState<number[]>([]);
    const [isMounted, setIsMounted] = useState(false);

    // Load balance and transactions
    useEffect(() => {
        const storedBalance = localStorage.getItem("bankBalance");
        if (storedBalance) setBankBalance(Number(storedBalance));

        const storedTx = localStorage.getItem("transactions");
        if (storedTx) setTransactions(JSON.parse(storedTx));

        setIsMounted(true);
    }, []);

    // Save balance and transactions
    useEffect(() => {
        if (isMounted) {
            localStorage.setItem("bankBalance", bankBalance.toString());
            localStorage.setItem("transactions", JSON.stringify(transactions));
        }
    }, [bankBalance, transactions, isMounted]);

    // Shop items
    const shopItems = [
        { id: 1, name: "💵 Small Pack", price: 100 },
        { id: 2, name: "💰 Medium Pack", price: 500 },
        { id: 3, name: "💎 Big Pack", price: 1000 },
        { id: 4, name: "👑 VIP Pack", price: 5000 },
    ];

    function buyItem(amount: number) {
        setBankBalance((prev) => prev + amount);
        setTransactions((prev) => [...prev, amount]);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 text-white p-8 space-y-12">
            {/* Header */}
            <header className="flex items-center justify-between">
                <h1 className="text-3xl font-extrabold tracking-tight">🛒 Shop & 🏦 Bank</h1>
                <Link href="/">
                    <button className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 transition font-bold shadow-lg">
                        🎰 Back to Lobby
                    </button>
                </Link>
            </header>

            {/* Bank Balance */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-white/10 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 text-center"
            >
                <h2 className="text-xl font-bold mb-2">Bank Account Balance</h2>
                <p className="text-4xl font-extrabold text-yellow-400">
                    {isMounted ? bankBalance : 0}
                </p>
            </motion.div>

            {/* Shop Items */}
            <div>
                <h2 className="text-2xl font-bold mb-6">🛍️ Shop</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {shopItems.map((item) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: item.id * 0.1 }}
                            className="p-6 bg-white/10 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 flex flex-col items-center justify-between"
                        >
                            <h3 className="text-xl font-bold mb-4">{item.name}</h3>
                            <p className="text-2xl font-extrabold text-green-400 mb-4">
                                +{item.price}
                            </p>
                            <button
                                onClick={() => buyItem(item.price)}
                                className="px-4 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-slate-900 font-bold shadow-lg"
                            >
                                Buy
                            </button>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Transactions */}
            <div>
                <h2 className="text-2xl font-bold mb-6">📜 Transactions</h2>
                {transactions.length === 0 ? (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-slate-400"
                    >
                        No transactions yet.
                    </motion.p>
                ) : (
                    <ul className="space-y-4">
                        {transactions.map((amount, i) => (
                            <motion.li
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 shadow-md flex justify-between items-center"
                            >
                                <span className="text-slate-300">Transaction #{i + 1}</span>
                                <span className="font-bold text-green-400">+{amount}</span>
                            </motion.li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
