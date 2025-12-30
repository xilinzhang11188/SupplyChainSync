"use client";

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

interface MonthlyForecast {
  productId: string;
  productName: string;
  [key: string]: string | number; // month keys like "2025-01": forecast value
}

const ForecastSpreadsheet = () => {
  const { inventory, currentUser } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [forecastData, setForecastData] = useState<MonthlyForecast[]>([]);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

  // Get products only (not parts) and deduplicate by name
  const allProducts = inventory.filter(item => item.type === 'Product');
  const products = allProducts.filter((product, index, self) =>
    index === self.findIndex((p) => p.name === product.name)
  );

  // Generate month columns starting from current month
  const generateMonthColumns = (startDate: Date, count: number = 3) => {
    const columns = [];
    const date = new Date(startDate);
    
    for (let i = 0; i < count; i++) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const monthKey = `${year}-${month}`;
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      columns.push({ key: monthKey, label: monthName });
      date.setMonth(date.getMonth() + 1);
    }
    
    return columns;
  };

  const [monthColumns, setMonthColumns] = useState(generateMonthColumns(currentDate));

  // Initialize forecast data
  useEffect(() => {
    const data: MonthlyForecast[] = products.map(product => {
      const forecast: MonthlyForecast = {
        productId: product.id,
        productName: product.name,
      };
      
      // Initialize all month columns with 0
      monthColumns.forEach(col => {
        forecast[col.key] = 0;
      });
      
      return forecast;
    });
    
    setForecastData(data);
  }, [products.length, monthColumns.length]);

  // Update month columns when current date changes
  useEffect(() => {
    setMonthColumns(generateMonthColumns(currentDate));
  }, [currentDate]);

  // Update current date to reflect actual current month
  useEffect(() => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedYear(String(now.getFullYear()));
    setSelectedMonth(String(now.getMonth() + 1).padStart(2, '0'));
  }, []);

  const handleCellEdit = (productId: string, monthKey: string, value: string) => {
    if (currentUser?.role !== 'Admin') return;
    
    const numValue = parseInt(value) || 0;
    setForecastData(prev => 
      prev.map(row => 
        row.productId === productId 
          ? { ...row, [monthKey]: numValue }
          : row
      )
    );
  };

  const goToPreviousMonths = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 3);
    setCurrentDate(newDate);
  };

  const goToNextMonths = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 3);
    setCurrentDate(newDate);
  };

  const goToSelectedMonth = () => {
    if (selectedYear && selectedMonth) {
      const newDate = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1, 1);
      setCurrentDate(newDate);
    }
  };

  const isAdmin = currentUser?.role === 'Admin';

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Sales Forecasts</h1>
          <p className="text-slate-600 mt-1">Monthly forecast planning by product</p>
        </div>
        
        {/* Month/Year Selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white rounded-lg border-2 border-slate-300 p-2">
            <Calendar size={18} className="text-slate-600" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent border-none outline-none text-sm font-medium text-slate-900 cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => {
                const month = String(i + 1).padStart(2, '0');
                const monthName = new Date(2000, i, 1).toLocaleDateString('en-US', { month: 'long' });
                return (
                  <option key={month} value={month}>{monthName}</option>
                );
              })}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent border-none outline-none text-sm font-medium text-slate-900 cursor-pointer"
            >
              {Array.from({ length: 5 }, (_, i) => {
                const year = new Date().getFullYear() + i;
                return (
                  <option key={year} value={year}>{year}</option>
                );
              })}
            </select>
            <button
              onClick={goToSelectedMonth}
              className="ml-2 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-md transition-colors"
            >
              Go
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between bg-slate-100 rounded-lg p-3 border-2 border-slate-300">
        <button
          onClick={goToPreviousMonths}
          className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-300 transition-colors"
        >
          <ChevronLeft size={18} />
          Previous 3 Months
        </button>
        
        <div className="text-sm font-medium text-slate-700">
          Showing: {monthColumns[0]?.label} - {monthColumns[monthColumns.length - 1]?.label}
        </div>
        
        <button
          onClick={goToNextMonths}
          className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-300 transition-colors"
        >
          Next 3 Months
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Spreadsheet Table */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
                <th className="px-6 py-4 text-left font-semibold sticky left-0 bg-blue-600 z-10 min-w-[200px]">
                  Product Name
                </th>
                {monthColumns.map(col => (
                  <th key={col.key} className="px-6 py-4 text-center font-semibold min-w-[150px]">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {forecastData.length === 0 ? (
                <tr>
                  <td colSpan={monthColumns.length + 1} className="px-6 py-12 text-center text-slate-600">
                    <p className="text-lg font-medium">No products available</p>
                    <p className="text-sm mt-2">Add products to your inventory to create forecasts.</p>
                  </td>
                </tr>
              ) : (
                forecastData.map((row, rowIndex) => (
                  <tr 
                    key={row.productId}
                    className={`border-b border-slate-200 hover:bg-slate-50 transition-colors ${
                      rowIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                    }`}
                  >
                    <td className="px-6 py-4 font-medium text-slate-900 sticky left-0 bg-inherit z-10">
                      {row.productName}
                    </td>
                    {monthColumns.map(col => (
                      <td key={col.key} className="px-6 py-4">
                        <input
                          type="number"
                          min="0"
                          value={row[col.key] || 0}
                          onChange={(e) => handleCellEdit(row.productId, col.key, e.target.value)}
                          disabled={!isAdmin}
                          className={`
                            w-full px-3 py-2 text-center rounded-lg border-2 font-mono
                            ${isAdmin 
                              ? 'border-slate-300 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white' 
                              : 'border-slate-200 bg-slate-100 cursor-not-allowed'
                            }
                            outline-none transition-all
                          `}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!isAdmin && (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <div className="text-amber-600 mt-0.5">ℹ️</div>
          <div className="text-sm text-amber-800">
            <p className="font-medium">View-only mode</p>
            <p className="mt-1">Only Admin users can edit forecast values. Contact your administrator to update forecasts.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForecastSpreadsheet;