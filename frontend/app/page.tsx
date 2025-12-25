"use client";

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function Page() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 30);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col items-center justify-center text-white p-4">
      <div className="w-full max-w-md text-center space-y-8">
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin"></div>
          <div className="absolute inset-2 border-t-4 border-cyan-400 rounded-full animate-spin reverse"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-blue-300 animate-pulse" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
            SupplySync
          </h1>
          <p className="text-lg text-blue-200/80 font-light">
            Initializing global supply chain matrix...
          </p>
        </div>

        <div className="w-full bg-slate-800/50 rounded-full h-2 overflow-hidden backdrop-blur-sm border border-white/10">
          <div 
            className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-4 text-xs text-blue-300/60">
          <div className="flex flex-col items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${progress > 30 ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-slate-600'}`} />
            <span>Inventory</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${progress > 60 ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-slate-600'}`} />
            <span>Forecasting</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${progress > 90 ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-slate-600'}`} />
            <span>Analytics</span>
          </div>
        </div>
      </div>
    </div>
  );
}
