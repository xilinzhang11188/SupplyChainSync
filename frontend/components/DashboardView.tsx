"use client";

import React from 'react';
import { useApp } from '../context/AppContext';
import { calculateTotalValue, getLowStockItems, getStockAdequacy, formatCurrency } from '../lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { AlertTriangle, DollarSign, Package, TrendingUp, Activity } from 'lucide-react';

const DashboardView = () => {
  const { inventory, forecasts, logs } = useApp();

  const totalValue = calculateTotalValue(inventory);
  const lowStockItems = getLowStockItems(inventory);
  const adequacy = getStockAdequacy(inventory, forecasts);
  const alertsCount = lowStockItems.length + adequacy.filter(a => a.isShort).length;

  // Prepare chart data: Inventory Value by Location
  const locationData = inventory.reduce((acc, item) => {
    const existing = acc.find(d => d.name === item.location);
    const value = item.quantity * item.unitCost;
    if (existing) {
      existing.value += value;
    } else {
      acc.push({ name: item.location, value });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Real-time supply chain overview</p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-slate-800/50 rounded-lg border border-white/10 text-sm text-slate-300">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:bg-white/5 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <DollarSign size={64} />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
              <DollarSign size={24} />
            </div>
            <span className="text-slate-400 font-medium">Total Inventory Value</span>
          </div>
          <h3 className="text-3xl font-bold text-white">{formatCurrency(totalValue)}</h3>
          <p className="text-sm text-blue-400 mt-2 flex items-center gap-1">
            <TrendingUp size={14} />
            <span>+2.5% from last month</span>
          </p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:bg-white/5 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <AlertTriangle size={64} />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-500/20 rounded-xl text-red-400">
              <AlertTriangle size={24} />
            </div>
            <span className="text-slate-400 font-medium">Active Alerts</span>
          </div>
          <h3 className="text-3xl font-bold text-white">{alertsCount}</h3>
          <p className="text-sm text-red-400 mt-2">
            {lowStockItems.length} low stock, {adequacy.filter(a => a.isShort).length} forecast risks
          </p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:bg-white/5 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Package size={64} />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400">
              <Package size={24} />
            </div>
            <span className="text-slate-400 font-medium">Total Items</span>
          </div>
          <h3 className="text-3xl font-bold text-white">{inventory.length}</h3>
          <p className="text-sm text-purple-400 mt-2">
            Across 5 locations
          </p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:bg-white/5 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity size={64} />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-500/20 rounded-xl text-green-400">
              <Activity size={24} />
            </div>
            <span className="text-slate-400 font-medium">Recent Activity</span>
          </div>
          <h3 className="text-3xl font-bold text-white">{logs.length}</h3>
          <p className="text-sm text-green-400 mt-2">
            Actions in last 30 days
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6">Inventory Value by Location</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  tick={{ fill: '#94a3b8' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  tick={{ fill: '#94a3b8' }} 
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {locationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6">Recent Activity</h3>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center shrink-0
                  ${log.action === 'Create' ? 'bg-green-500/20 text-green-400' : 
                    log.action === 'Update' ? 'bg-blue-500/20 text-blue-400' : 
                    'bg-red-500/20 text-red-400'}
                `}>
                  {log.action === 'Create' ? '+' : log.action === 'Update' ? '✎' : '×'}
                </div>
                <div>
                  <p className="text-sm text-white font-medium">
                    <span className="text-slate-400">{log.userName}</span> {log.action.toLowerCase()}d {log.itemName}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(log.timestamp).toLocaleDateString()} • {new Date(log.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <p className="text-slate-500 text-center py-4">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
