"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";


export default function Roulette() {
    const [bet, setBet] = useState<number>(10);
    const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
    const [result, setResult] = useState<number | null>(null);
    const [balance, setBalance] = useState<number>(0);
    const [message, setMessage] = useState<string>("");
    const [isSpinning, setIsSpinning] = useState<boolean>(false);
    const [transactions, setTransactions] = useState<number[]>([]);
    const [cashOutAmount, setCashOutAmount] = useState<number>(0);
    const [depositAmount, setDepositAmount] = useState<number>(0);

    // Load balance + transactions
    useEffect(() => {
        const storedTransactions = localStorage.getItem("transactions");


        if (storedTransactions) setTransactions(JSON.parse(storedTransactions));
    }, []);



    useEffect(() => {
        fetch("/api/score", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ balance: balance }),
        });
        localStorage.setItem("transactions", JSON.stringify(transactions));
    }, [balance, transactions]);

    const numbers = Array.from({ length: 37 }, (_, i) => i); // 0–36

    const placeBet = (number: number) => {
        if (isSpinning) return;
        setSelectedNumber(number);
    };

    const spinWheel = () => {
        if (isSpinning || selectedNumber === null || balance < bet) return;

        setIsSpinning(true);
        setMessage("Spinning...");
        setResult(null);

        setBalance((prev) => prev - bet);

        setTimeout(() => {
            const winningNumber = Math.floor(Math.random() * 37);
            setResult(winningNumber);

            let payout = 0;
            if (winningNumber === selectedNumber) {
                payout = bet * 36;
                setMessage(`You won ${payout}!`);
                setBalance((prev) => prev + payout);
                setTransactions((prev) => [...prev, payout]);
            } else {
                setMessage("You lost!");
                setTransactions((prev) => [...prev, -bet]);
            }

            setIsSpinning(false);
        }, 2000);
    };

    function handleCashOut() {
        if (cashOutAmount <= 0 || cashOutAmount > balance) return;
        setBalance(balance - cashOutAmount);
        setTransactions((prev) => [...prev, cashOutAmount]); // positive = cash out
        setCashOutAmount(0);
        setMessage(`Cashed out ${cashOutAmount}`);
    }

    function handleDeposit() {
        if (depositAmount <= 0) return;
        setBalance(balance + depositAmount);
        setTransactions((prev) => [...prev, -depositAmount]); // negative = deposit
        setDepositAmount(0);
        setMessage(`Deposited ${depositAmount} into roulette`);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-8">
            <header className="flex items-center justify-between mb-10">
                <h1 className="text-3xl font-extrabold tracking-tight">🎡 Roulette</h1>
                <Link href="/">
                    <button className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 transition font-bold shadow-lg">
                        🏠 Back to Lobby
                    </button>
                </Link>
            </header>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Game controls */}
                <div className="w-full md:w-1/3 space-y-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 bg-white/10 backdrop-blur-md rounded-2xl shadow-lg border border-white/20"
                    >
                        <h2 className="text-xl font-bold mb-4">Place Your Bet</h2>

                        <div className="mb-4">
                            <label className="block mb-2">Bet Amount: {bet}</label>
                            <input
                                type="range"
                                min="10"
                                max="100"
                                step="10"
                                value={bet}
                                onChange={(e) => setBet(parseInt(e.target.value))}
                                className="w-full"
                                disabled={isSpinning}
                            />
                            <div className="flex justify-between text-sm mt-1">
                                <span>10</span>
                                <span>100</span>
                            </div>
                        </div>

                        <div className="mb-4">
                            <p className="mb-2">
                                Selected Number:{" "}
                                {selectedNumber !== null ? selectedNumber : "None"}
                            </p>
                        </div>

                        <button
                            onClick={spinWheel}
                            disabled={isSpinning || selectedNumber === null || balance < bet}
                            className={`w-full py-3 rounded-xl font-bold shadow-lg transition ${isSpinning || selectedNumber === null || balance < bet
                                ? "bg-gray-500 cursor-not-allowed"
                                : "bg-red-600 hover:bg-red-700"
                                }`}
                        >
                            {isSpinning ? "Spinning..." : "Spin Wheel"}
                        </button>
                    </motion.div>

                    {/* Cash Out */}
                    <div className="w-full p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-md">
                        <h2 className="font-semibold mb-2">💵 Cash Out</h2>
                        <input
                            type="number"
                            min={1}
                            max={balance}
                            value={cashOutAmount}
                            onChange={(e) => {
                                let val = e.target.value.replace(/\D/g, "");
                                let num = Number(val);
                                if (num > balance) num = balance;
                                setCashOutAmount(num);
                            }}
                            onKeyDown={(e) => {
                                if (["e", "E", "+", "-", "."].includes(e.key)) e.preventDefault();
                            }}
                            className="px-3 py-2 rounded bg-slate-800 text-white w-32"
                            placeholder="Enter amount"
                        />
                        <button
                            onClick={handleCashOut}
                            className="ml-2 px-4 py-2 rounded bg-green-500 text-slate-900 font-bold"
                        >
                            Cash Out
                        </button>
                        <Link href="/bank-account" className="ml-3">
                            <button className="px-4 py-2 rounded bg-blue-500 font-bold">
                                Go to Bank Account
                            </button>
                        </Link>
                    </div>


                    {/* Deposit */}
                    <div className="p-6 bg-white/10 backdrop-blur-md rounded-2xl shadow-lg border border-white/20">
                        <h2 className="text-xl font-bold mb-2">💳 Deposit</h2>
                        <input
                            type="number"
                            min={1}
                            value={depositAmount}
                            onChange={(e) => {
                                let val = e.target.value.replace(/\D/g, "");
                                let num = Number(val);
                                if (num < 0) num = 0;
                                setDepositAmount(num);
                            }}
                            onKeyDown={(e) => {
                                if (["e", "E", "+", "-", "."].includes(e.key)) e.preventDefault();
                            }}
                            className="px-3 py-2 rounded bg-slate-800 text-white w-32"
                            placeholder="Enter amount"
                        />
                        <button
                            onClick={handleDeposit}
                            className="ml-2 px-4 py-2 rounded bg-yellow-400 text-slate-900 font-bold"
                        >
                            Deposit
                        </button>
                    </div>

                </div>
                {/* Roulette wheel and numbers */}
                <div className="w-full md:w-2/3">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mb-8 p-6 bg-white/10 backdrop-blur-md rounded-2xl shadow-lg border border-white/20"
                    >
                        <h2 className="text-xl font-bold mb-4">Roulette Wheel</h2>
                        <div className="relative h-64 w-64 mx-auto mb-8">
                            <div
                                className={`absolute inset-0 rounded-full border-4 ${isSpinning ? "animate-spin" : ""
                                    } border-red-600 flex items-center justify-center`}
                            >
                                {result !== null && (
                                    <div className="text-2xl font-bold bg-red-600 rounded-full h-12 w-12 flex items-center justify-center">
                                        {result}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-13 gap-1">
                            {numbers.map((number) => (
                                <button
                                    key={number}
                                    onClick={() => placeBet(number)}
                                    disabled={isSpinning}
                                    className={`p-2 rounded text-center font-bold transition ${selectedNumber === number
                                        ? "bg-yellow-500 text-black"
                                        : number === 0
                                            ? "bg-green-600 hover:bg-green-500"
                                            : number % 2 === 0
                                                ? "bg-red-600 hover:bg-red-500"
                                                : "bg-black hover:bg-gray-800"
                                        } ${isSpinning ? "opacity-50" : ""}`}
                                >
                                    {number}
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Balance under table */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="p-6 bg-white/10 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 text-center"
                    >
                        <h2 className="text-xl font-bold mb-2">Balance</h2>
                        <p className="text-3xl font-extrabold text-green-400">{balance}</p>
                    </motion.div>
                </div>

            </div>
        </div>
    );
}
