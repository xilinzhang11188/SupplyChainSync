"use client";

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../lib/utils';
import { ShoppingCart, Calendar, Package, DollarSign, User, MapPin } from 'lucide-react';

interface SaleRecord {
  id: string;
  itemId: string;
  itemName: string;
  location: string;
  quantity: number;
  unitCost: number;
  totalValue: number;
  userName: string;
  timestamp: string;
  note: string;
}

export default function SalesPage() {
  const { logs } = useApp();
  const [salesRecords, setSalesRecords] = useState<SaleRecord[]>([]);

  useEffect(() => {
    // Filter logs for sales (orders out to Client)
    const sales = logs
      .filter(log => log.note?.includes('to Client'))
      .map(log => {
        // Extract quantity from note (e.g., "Ordered out 100 units to Client")
        const quantityMatch = log.note?.match(/(\d+)\s+units/);
        const quantity = quantityMatch ? parseInt(quantityMatch[1]) : 0;
        
        // Handle both camelCase and snake_case from backend
        const itemName = log.itemName || (log as any).item_name || 'Unknown Item';
        const userName = log.userName || (log as any).user_name || 'Unknown User';
        
        return {
          id: log.id,
          itemId: log.itemId || (log as any).item_id,
          itemName: itemName,
          location: '', // We'll need to get this from inventory
          quantity: quantity,
          unitCost: 0, // We'll need to calculate this
          totalValue: 0, // We'll calculate this
          userName: userName,
          timestamp: log.timestamp,
          note: log.note || ''
        };
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    console.log('Sales records:', sales);
    setSalesRecords(sales);
  }, [logs]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalSales = salesRecords.reduce((sum, record) => sum + record.totalValue, 0);
  const totalUnits = salesRecords.reduce((sum, record) => sum + record.quantity, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Sales History</h1>
          <p className="text-slate-600 mt-1">Track all sales transactions to clients</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 hover:shadow-lg transition-all">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-100 rounded-xl text-green-600">
              <ShoppingCart size={24} />
            </div>
            <span className="text-slate-600 font-medium">Total Sales</span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{salesRecords.length}</h3>
          <p className="text-sm text-green-600 mt-2">Transactions</p>
        </div>

        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 hover:shadow-lg transition-all">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
              <Package size={24} />
            </div>
            <span className="text-slate-600 font-medium">Units Sold</span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{totalUnits.toLocaleString()}</h3>
          <p className="text-sm text-blue-600 mt-2">Total units</p>
        </div>

        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-6 hover:shadow-lg transition-all">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-purple-100 rounded-xl text-purple-600">
              <DollarSign size={24} />
            </div>
            <span className="text-slate-600 font-medium">Total Revenue</span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{formatCurrency(totalSales)}</h3>
          <p className="text-sm text-purple-600 mt-2">Estimated value</p>
        </div>
      </div>

      {/* Sales Table */}
      <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-300 bg-white">
                <th className="p-4 text-sm font-medium text-slate-700">Date & Time</th>
                <th className="p-4 text-sm font-medium text-slate-700">Item</th>
                <th className="p-4 text-sm font-medium text-slate-700 text-right">Quantity</th>
                <th className="p-4 text-sm font-medium text-slate-700">Sold By</th>
                <th className="p-4 text-sm font-medium text-slate-700">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {salesRecords.map((record) => (
                <tr key={record.id} className="hover:bg-slate-100 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-slate-900">
                      <Calendar size={16} className="text-slate-400" />
                      <span className="font-mono text-sm">{formatDate(record.timestamp)}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-slate-900">{record.itemName}</div>
                  </td>
                  <td className="p-4 text-right">
                    <span className="font-mono text-slate-900 font-medium">{record.quantity.toLocaleString()}</span>
                    <span className="text-slate-500 text-sm ml-1">units</span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-slate-700">
                      <User size={16} className="text-slate-400" />
                      <span>{record.userName}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-slate-600">{record.note}</span>
                  </td>
                </tr>
              ))}
              {salesRecords.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-600">
                    <ShoppingCart size={48} className="mx-auto mb-3 opacity-30" />
                    <p>No sales recorded yet</p>
                    <p className="text-sm text-slate-500 mt-1">Sales will appear here when items are ordered out to clients</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}