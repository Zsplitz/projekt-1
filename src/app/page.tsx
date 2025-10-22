"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CasinoLobby() {
  const [totalCashed, setTotalCashed] = useState<number>(0);

  useEffect(() => {
    const stored = localStorage.getItem("transactions");
    if (stored) {
      const parsed = JSON.parse(stored);
      const sum = parsed.reduce((a: number, b: number) => a + b, 0);
      setTotalCashed(sum);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 via-slate-900 to-black text-white p-6">
      <motion.h1
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-5xl font-extrabold mb-8 text-center drop-shadow-lg"
      >
        🎲 Welcome to Zakkes Casino 🎲
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7 }}
        className="flex flex-col gap-6 w-full max-w-md"
      >
        {/* Slot Machine Button */}
        <Link href="/slots">
          <button className="w-full py-4 text-xl font-bold rounded-2xl bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-900 shadow-lg hover:scale-105 transition-transform">
            🎰 Play Slot Machine
          </button>
        </Link>

        {/* Roulette Button - Fixed link */}
        <Link href="/roulette" passHref>
          <button className="w-full py-4 text-xl font-bold rounded-2xl bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg hover:scale-105 transition-transform">
            🎡 Play Roulette
          </button>
        </Link>

        {/* Bank Account Button */}
        <Link href="/bank-account">
          <button className="w-full py-4 text-xl font-bold rounded-2xl bg-gradient-to-r from-green-400 to-emerald-500 text-slate-900 shadow-lg hover:scale-105 transition-transform">
            🏦 View Bank Account
          </button>
        </Link>

      </motion.div>
    </div>
  );
}