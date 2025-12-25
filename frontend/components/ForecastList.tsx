"use client";

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SalesForecast } from '../lib/types';
import { getStockAdequacy } from '../lib/utils';
import { 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import ForecastForm from './ForecastForm';

const ForecastList = () => {
  const { forecasts, inventory, addForecast, updateForecast, deleteForecast } = useApp();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingForecast, setEditingForecast] = useState<SalesForecast | undefined>(undefined);

  const adequacyData = getStockAdequacy(inventory, forecasts);

  const handleAdd = () => {
    setEditingForecast(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (forecast: SalesForecast) => {
    setEditingForecast(forecast);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this forecast?')) {
      deleteForecast(id);
    }
  };

  const handleFormSubmit = (data: Omit<SalesForecast, 'id' | 'status'>) => {
    if (editingForecast) {
      updateForecast(editingForecast.id, data);
    } else {
      addForecast(data);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Sales Forecasts</h1>
          <p className="text-slate-400 mt-1">Plan ahead and prevent stockouts</p>
        </div>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-lg font-medium shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all flex items-center gap-2 w-fit"
        >
          <Plus size={20} />
          New Forecast
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {adequacyData.map((item) => {
          const forecast = forecasts.find(f => f.id === item.forecastId);
          if (!forecast) return null;

          return (
            <div 
              key={item.forecastId}
              className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:bg-white/5 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">{item.productName}</h3>
                  <p className="text-slate-400 text-sm flex items-center gap-2 mt-1">
                    <TrendingUp size={14} />
                    Period: {forecast.period}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEdit(forecast)}
                    className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(forecast.id)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-800/50 rounded-xl p-3 border border-white/5">
                  <p className="text-xs text-slate-400 mb-1">Target</p>
                  <p className="text-2xl font-mono text-white">{item.target}</p>
                </div>
                <div className="bg-slate-800/50 rounded-xl p-3 border border-white/5">
                  <p className="text-xs text-slate-400 mb-1">Current Stock</p>
                  <p className="text-2xl font-mono text-white">{item.actual}</p>
                </div>
              </div>

              <div className={`
                p-4 rounded-xl border flex items-center gap-3
                ${item.isShort 
                  ? 'bg-red-500/10 border-red-500/20 text-red-200' 
                  : 'bg-green-500/10 border-green-500/20 text-green-200'}
              `}>
                {item.isShort ? (
                  <>
                    <XCircle className="text-red-400 shrink-0" size={24} />
                    <div>
                      <p className="font-bold text-red-400">Insufficient Stock</p>
                      <p className="text-sm opacity-80">Short by {item.gap} units. Action required.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="text-green-400 shrink-0" size={24} />
                    <div>
                      <p className="font-bold text-green-400">Stock Adequate</p>
                      <p className="text-sm opacity-80">Current inventory meets projected demand.</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {adequacyData.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-500 bg-slate-900/30 rounded-2xl border border-white/5 border-dashed">
            <TrendingUp size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No active forecasts</p>
            <p className="text-sm mt-2">Create a forecast to track stock adequacy against sales targets.</p>
          </div>
        )}
      </div>

      <ForecastForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingForecast}
        products={inventory}
        title={editingForecast ? 'Edit Forecast' : 'New Forecast'}
      />
    </div>
  );
};

export default ForecastList;
