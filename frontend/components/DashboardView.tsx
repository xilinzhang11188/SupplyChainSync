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
  const { inventory, forecasts, logs, currentUser } = useApp();

  const totalValue = calculateTotalValue(inventory);
  const lowStockItems = getLowStockItems(inventory);
  const adequacy = getStockAdequacy(inventory, forecasts);
  const alertsCount = lowStockItems.length + adequacy.filter(a => a.isShort).length;

  // Determine if user is location-specific
  const isLocationEditor = currentUser?.role === 'LocationEditor' && currentUser?.assigned_location;
  const locationLabel = isLocationEditor ? ` (${currentUser.assigned_location})` : '';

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
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-1">Real-time supply chain overview</p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-slate-200 rounded-lg border border-slate-300 text-sm text-slate-700">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 relative overflow-hidden group hover:shadow-lg transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <DollarSign size={64} className="text-slate-400" />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
              <DollarSign size={24} />
            </div>
            <span className="text-slate-600 font-medium">
              {isLocationEditor ? 'Location' : 'Total'} Inventory Value{locationLabel}
            </span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{formatCurrency(totalValue)}</h3>
          <p className="text-sm text-blue-600 mt-2 flex items-center gap-1">
            <TrendingUp size={14} />
            <span>+2.5% from last month</span>
          </p>
        </div>

        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 relative overflow-hidden group hover:shadow-lg transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <AlertTriangle size={64} className="text-slate-400" />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-100 rounded-xl text-red-600">
              <AlertTriangle size={24} />
            </div>
            <span className="text-slate-600 font-medium">Active Alerts</span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{alertsCount}</h3>
          <p className="text-sm text-red-600 mt-2">
            {lowStockItems.length} low stock, {adequacy.filter(a => a.isShort).length} forecast risks
          </p>
        </div>

        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 relative overflow-hidden group hover:shadow-lg transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Package size={64} className="text-slate-400" />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-purple-100 rounded-xl text-purple-600">
              <Package size={24} />
            </div>
            <span className="text-slate-600 font-medium">
              {isLocationEditor ? 'Location' : 'Total'} Items{locationLabel}
            </span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{inventory.length}</h3>
          <p className="text-sm text-purple-600 mt-2">
            {isLocationEditor ? `At ${currentUser.assigned_location}` : 'Across all locations'}
          </p>
        </div>

        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 relative overflow-hidden group hover:shadow-lg transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Activity size={64} className="text-slate-400" />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-100 rounded-xl text-green-600">
              <Activity size={24} />
            </div>
            <span className="text-slate-600 font-medium">Recent Activity</span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{logs.length}</h3>
          <p className="text-sm text-green-600 mt-2">
            Actions in last 30 days
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Inventory Value by Location</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" strokeWidth={1.5} vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  tick={{ fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  tick={{ fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#1e293b' }}
                  itemStyle={{ color: '#1e293b' }}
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
        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Activity</h3>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center shrink-0
                  ${log.action === 'Create' ? 'bg-green-100 text-green-600' :
                    log.action === 'Update' ? 'bg-blue-100 text-blue-600' :
                    'bg-red-100 text-red-600'}
                `}>
                  {log.action === 'Create' ? '+' : log.action === 'Update' ? '✎' : '×'}
                </div>
                <div>
                  <p className="text-sm text-slate-900 font-medium">
                    <span className="text-slate-600">{log.userName}</span> {log.action.toLowerCase()}d {log.itemName}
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
