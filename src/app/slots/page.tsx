"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

type SymbolKey = "🍒" | "🔔" | "🍋" | "⭐" | "7";

const SYMBOLS: SymbolKey[] = ["🍒", "🔔", "🍋", "⭐", "7"];
const PAYOUTS: Record<SymbolKey, number> = {
    "🍒": 2,
    "🔔": 5,
    "🍋": 3,
    "⭐": 8,
    "7": 30,
};

export default function SlotMachine() {
    const [reels, setReels] = useState<SymbolKey[][]>(() =>
        Array.from({ length: 3 }, () =>
            Array.from({ length: 3 }, () => randomSymbol())
        )
    );
    const [isSpinning, setIsSpinning] = useState(false);
    const [balance, setBalance] = useState<number>(0);
    const [bet, setBet] = useState<number>(10);
    const [message, setMessage] = useState<string>("Good luck!");
    const [cashOutAmount, setCashOutAmount] = useState<number>(0);
    const [depositAmount, setDepositAmount] = useState<number>(0);
    const [isMounted, setIsMounted] = useState(false);

    const spinCountRef = useRef(0);

    // Load balance from localStorage
    useEffect(() => {
        const stored = localStorage.getItem("slotBalance");
        if (stored) setBalance(Number(stored));
        setIsMounted(true);
    }, []);

    // Save slot balance when it changes
    useEffect(() => {
        if (isMounted) {
            localStorage.setItem("slotBalance", balance.toString());
        }
    }, [balance, isMounted]);

    useEffect(() => {
        if (bet > balance) setBet(Math.max(1, balance));
        if (bet < 1) setBet(1);
    }, [balance]);

    function randomSymbol(): SymbolKey {
        return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    }

    function spin() {
        if (isSpinning || bet <= 0 || bet > balance) return;
        setIsSpinning(true);
        setMessage("Spinning...");
        setBalance((prev) => prev - bet);

        const newReels: SymbolKey[][] = [[], [], []];
        const delays = [900, 1400, 1900];
        spinCountRef.current += 1;
        const spinId = spinCountRef.current;

        const intervals: number[] = [];
        for (let r = 0; r < 3; r++) {
            let ticks = 0;
            intervals[r] = window.setInterval(() => {
                ticks++;
                setReels((prev) => {
                    const copy = prev.map((arr) => arr.slice());
                    copy[r].unshift(randomSymbol());
                    copy[r].pop();
                    return copy;
                });
                if (ticks * 80 > delays[r]) {
                    clearInterval(intervals[r]);
                    newReels[r] = Array.from({ length: 3 }, () => randomSymbol());
                    if (r === 2) {
                        setTimeout(() => {
                            if (spinId === spinCountRef.current) {
                                setReels(newReels);
                                resolveSpin(newReels);
                                setIsSpinning(false);
                            }
                        }, 120);
                    }
                }
            }, 80);
        }
    }

    function resolveSpin(resultReels: SymbolKey[][]) {
        const payline = resultReels.map((reel) => reel[1]);
        const allSame = payline.every((s) => s === payline[0]);

        if (allSame) {
            const symbol = payline[0];
            const multiplier = PAYOUTS[symbol];
            const win = bet * multiplier;
            setBalance((prev) => prev + win);
            setMessage(`Jackpot! ${symbol} x3 — You win ${win} credits.`);
            return;
        }

        if (
            payline[0] === payline[1] ||
            payline[1] === payline[2] ||
            payline[0] === payline[2]
        ) {
            const win = Math.floor(bet * 0.5);
            setBalance((prev) => prev + win);
            setMessage(`Nice! Two of a kind — You win ${win}.`);
            return;
        }

        setMessage("No win this time — try again!");
    }

    function quickMaxBet() {
        setBet(balance);
    }

    function resetGame() {
        setBalance(0);
        setBet(10);
        setMessage("Reset — Good luck!");
        setReels(
            Array.from({ length: 3 }, () =>
                Array.from({ length: 3 }, () => randomSymbol())
            )
        );
    }

    function changeBet(delta: number) {
        setBet((prev) => {
            let next = prev + delta;
            if (next < 1) next = 1;
            if (next > balance) next = balance;
            return Math.round(next);
        });
    }

    // ✅ Deposit: take money from bank, put in slots
    function handleDeposit() {
        if (depositAmount <= 0) return;

        setBalance((prev) => {
            const newBalance = prev + depositAmount;

            const storedBank = localStorage.getItem("bankBalance");
            const bank = storedBank ? Number(storedBank) : 0;
            localStorage.setItem("bankBalance", (bank - depositAmount).toString());

            return newBalance;
        });

        setDepositAmount(0);
        setMessage(`Deposited ${depositAmount} into slots`);
    }

    // ✅ Cash out: take money from slots, put in bank
    function handleCashOut() {
        if (cashOutAmount <= 0 || cashOutAmount > balance) return;

        setBalance((prev) => {
            const newBalance = prev - cashOutAmount;

            const storedBank = localStorage.getItem("bankBalance");
            const bank = storedBank ? Number(storedBank) : 0;
            localStorage.setItem("bankBalance", (bank + cashOutAmount).toString());

            return newBalance;
        });

        setCashOutAmount(0);
        setMessage(`Cashed out ${cashOutAmount} to bank`);
    }

    function ReelColumn({ symbols }: { symbols: SymbolKey[] }) {
        return (
            <div className="w-20 md:w-28 h-36 md:h-44 overflow-hidden rounded-2xl bg-gradient-to-b from-pink-500/30 to-purple-700/30 backdrop-blur-md border border-pink-400/40 shadow-lg flex flex-col items-center justify-center">
                {symbols.map((s, i) => (
                    <motion.div
                        key={i}
                        initial={{ y: -6, opacity: 0.8 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 20 }}
                        className="flex items-center justify-center text-2xl md:text-3xl font-bold h-8 md:h-12 w-full"
                    >
                        {s}
                    </motion.div>
                ))}
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-fuchsia-900 to-indigo-900 text-white flex items-center justify-center p-6">
            <div className="w-full max-w-2xl flex flex-col items-center gap-6">
                {/* Header */}
                <header className="w-full flex items-center justify-between">
                    <h1 className="text-3xl font-extrabold drop-shadow">🎰 Slot Machine</h1>
                    <div className="text-right">
                        <p className="text-sm text-slate-300">Balance</p>
                        <p className="text-3xl font-extrabold text-yellow-400">
                            {isMounted ? balance : 0}
                        </p>
                    </div>
                </header>

                {/* Reels */}
                <div className="flex gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 shadow-lg">
                    {reels.map((r, i) => (
                        <ReelColumn key={i} symbols={r} />
                    ))}
                </div>

                {/* Bet & Spin */}
                <div className="w-full p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => changeBet(-5)}
                                disabled={isSpinning}
                                className="px-3 py-1 bg-pink-400 rounded"
                            >
                                -5
                            </button>
                            <button
                                onClick={() => changeBet(-1)}
                                disabled={isSpinning}
                                className="px-3 py-1 bg-pink-400 rounded"
                            >
                                -1
                            </button>
                            <span className="px-4 py-2 bg-slate-800 rounded-lg">Bet: {bet}</span>
                            <button
                                onClick={() => changeBet(1)}
                                disabled={isSpinning}
                                className="px-3 py-1 bg-pink-400 rounded"
                            >
                                +1
                            </button>
                            <button
                                onClick={() => changeBet(5)}
                                disabled={isSpinning}
                                className="px-3 py-1 bg-pink-400 rounded"
                            >
                                +5
                            </button>
                            <button
                                onClick={quickMaxBet}
                                disabled={isSpinning}
                                className="px-3 py-1 bg-purple-600 rounded"
                            >
                                Quick Max
                            </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={spin}
                                disabled={isSpinning || bet > balance}
                                className="px-6 py-2 bg-yellow-400 text-slate-900 font-bold rounded-xl shadow"
                            >
                                {isSpinning ? "Spinning..." : "SPIN"}
                            </button>
                            <button
                                onClick={resetGame}
                                className="px-4 py-2 bg-slate-700 rounded-xl"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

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
                <div className="w-full p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-md">
                    <h2 className="font-semibold mb-2">💳 Deposit</h2>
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


                {/* Message */}
                <div className="w-full p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-center">
                    <p className="font-mono text-lg">{reels.map((r) => r[1]).join(" | ")}</p>
                    <p className="text-slate-300 mt-1">{message}</p>
                </div>
            </div>
        </div>
    );
}
