"use client";

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../lib/utils';
import { Calculator, DollarSign, AlertTriangle, Clock, Save, ArrowRight } from 'lucide-react';

const CostCalculator = () => {
  const { inventory, addCalculation } = useApp();
  
  const [selectedItemId, setSelectedItemId] = useState('');
  const [unitsShort, setUnitsShort] = useState(0);
  const [salesPrice, setSalesPrice] = useState(0);
  const [expediteCost, setExpediteCost] = useState(0);
  const [clvRisk, setClvRisk] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const revenueAtRisk = unitsShort * salesPrice;
  const totalCost = revenueAtRisk + expediteCost + clvRisk;

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setShowResult(true);
  };

  const handleSave = () => {
    const item = inventory.find(i => i.id === selectedItemId);
    if (!item) return;

    addCalculation({
      itemId: item.id,
      itemName: item.name,
      unitsShort,
      salesPrice,
      expediteCost,
      clvRisk,
      totalCost
    });
    
    alert('Calculation saved to history!');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Cost of Delay Calculator</h1>
          <p className="text-slate-400 mt-1">Quantify the financial impact of stockouts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Calculator className="text-blue-400" size={24} />
            Scenario Parameters
          </h2>
          
          <form onSubmit={handleCalculate} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Inventory Item (Optional)</label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">Select an item...</option>
                {inventory.map(item => (
                  <option key={item.id} value={item.id}>{item.name} ({item.location})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Units Short</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={unitsShort}
                  onChange={(e) => setUnitsShort(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Sales Price ($)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={salesPrice}
                  onChange={(e) => setSalesPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Expedite Penalty ($)</label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min="0"
                  value={expediteCost}
                  onChange={(e) => setExpediteCost(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                <p className="text-xs text-slate-500 mt-1">Cost difference between Air Freight and Sea Freight</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">CLV Risk ($)</label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min="0"
                  value={clvRisk}
                  onChange={(e) => setClvRisk(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                <p className="text-xs text-slate-500 mt-1">Potential lost lifetime value if customer churns</p>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl font-bold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all flex items-center justify-center gap-2"
            >
              Calculate Impact
              <ArrowRight size={20} />
            </button>
          </form>
        </div>

        {/* Results Display */}
        <div className={`
          bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col justify-between transition-all duration-500
          ${showResult ? 'opacity-100 translate-x-0' : 'opacity-50 translate-x-4 grayscale'}
        `}>
          <div>
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <DollarSign className="text-green-400" size={24} />
              Financial Impact Analysis
            </h2>

            <div className="space-y-4">
              <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/20 rounded-lg text-orange-400">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Revenue at Risk</p>
                    <p className="text-xs text-slate-500">{unitsShort} units × {formatCurrency(salesPrice)}</p>
                  </div>
                </div>
                <p className="text-xl font-mono text-white">{formatCurrency(revenueAtRisk)}</p>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Expedite Penalty</p>
                    <p className="text-xs text-slate-500">Shipping cost premium</p>
                  </div>
                </div>
                <p className="text-xl font-mono text-white">{formatCurrency(expediteCost)}</p>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">CLV Risk</p>
                    <p className="text-xs text-slate-500">Customer relationship impact</p>
                  </div>
                </div>
                <p className="text-xl font-mono text-white">{formatCurrency(clvRisk)}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-white/10">
            <div className="flex justify-between items-end mb-6">
              <p className="text-slate-400 font-medium">Total Cost of Delay</p>
              <p className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-orange-400">
                {formatCurrency(totalCost)}
              </p>
            </div>

            {showResult && (
              <button
                onClick={handleSave}
                className="w-full py-3 border border-white/10 hover:bg-white/5 text-slate-300 hover:text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2"
              >
                <Save size={20} />
                Save Calculation to History
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostCalculator;
