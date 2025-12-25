"use client";

import React, { useState, useEffect } from 'react';
import { SalesForecast, InventoryItem } from '../lib/types';
import { X, Save } from 'lucide-react';

interface ForecastFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<SalesForecast, 'id' | 'status'>) => void;
  initialData?: SalesForecast;
  products: InventoryItem[];
  title: string;
}

const ForecastForm = ({ isOpen, onClose, onSubmit, initialData, products, title }: ForecastFormProps) => {
  const [formData, setFormData] = useState<Partial<SalesForecast>>({
    productId: '',
    productName: '',
    period: new Date().toISOString().slice(0, 7), // YYYY-MM
    targetUnits: 0
  });

  // Filter only items of type 'Product'
  const productOptions = products.filter(item => item.type === 'Product');
  // Get unique product names to avoid duplicates if same product exists in multiple locations
  const uniqueProducts = Array.from(new Set(productOptions.map(p => p.name)))
    .map(name => productOptions.find(p => p.name === name)!);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        productId: uniqueProducts[0]?.id || '',
        productName: uniqueProducts[0]?.name || '',
        period: new Date().toISOString().slice(0, 7),
        targetUnits: 0
      });
    }
  }, [initialData, isOpen, products]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData as Omit<SalesForecast, 'id' | 'status'>);
    onClose();
  };

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const selectedProduct = products.find(p => p.id === selectedId);
    if (selectedProduct) {
      setFormData({
        ...formData,
        productId: selectedId,
        productName: selectedProduct.name
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Product</label>
              <select
                required
                value={formData.productId}
                onChange={handleProductChange}
                className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="" disabled>Select a product</option>
                {uniqueProducts.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Period (Month)</label>
              <input
                type="month"
                required
                value={formData.period}
                onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Target Units</label>
              <input
                type="number"
                required
                min="1"
                value={formData.targetUnits}
                onChange={(e) => setFormData({ ...formData, targetUnits: parseInt(e.target.value) || 0 })}
                className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-lg font-medium shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all flex items-center gap-2"
            >
              <Save size={18} />
              Save Forecast
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForecastForm;
