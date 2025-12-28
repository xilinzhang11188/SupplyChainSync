"use client";

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Upload, Download, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

const BulkOperations = () => {
  const { inventory, addInventoryItem } = useApp();
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    setUploadStatus('idle');
    setMessage('');

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      // Basic validation and import
      let importedCount = 0;
      jsonData.forEach((row: any) => {
        if (row.Name && row.Location && row.Type && row.Quantity) {
          addInventoryItem({
            name: row.Name,
            location: row.Location,
            type: row.Type,
            quantity: Number(row.Quantity),
            reorderThreshold: Number(row.ReorderThreshold) || 0,
            unitCost: Number(row.UnitCost) || 0,
            notes: row.Notes || ''
          });
          importedCount++;
        }
      });

      setUploadStatus('success');
      setMessage(`Successfully imported ${importedCount} items.`);
    } catch (error) {
      setUploadStatus('error');
      setMessage('Failed to parse file. Please ensure it matches the template.');
      console.error(error);
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        Name: 'Example Item',
        Location: 'China',
        Type: 'Part',
        Quantity: 100,
        ReorderThreshold: 20,
        UnitCost: 10.50,
        Notes: 'Optional notes'
      }
    ];
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "SupplySync_Template.xlsx");
  };

  const exportInventory = () => {
    const data = inventory.map(item => ({
      Name: item.name,
      Location: item.location,
      Type: item.type,
      Quantity: item.quantity,
      ReorderThreshold: item.reorderThreshold,
      UnitCost: item.unitCost,
      TotalValue: item.quantity * item.unitCost,
      Notes: item.notes,
      LastUpdated: new Date(item.lastUpdated).toLocaleString()
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventory");
    XLSX.writeFile(wb, `SupplySync_Inventory_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Bulk Operations</h1>
        <p className="text-slate-600 mt-1">Import and export inventory data via Excel</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Import Section */}
        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
              <Upload size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Import Inventory</h2>
              <p className="text-sm text-slate-600">Upload .xlsx or .csv files</p>
            </div>
          </div>

          <div 
            className={`
              border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300
              ${dragActive 
                ? 'border-blue-500 bg-blue-100'
                : 'border-slate-300 hover:border-slate-400 hover:bg-slate-100'}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <FileSpreadsheet className="mx-auto text-slate-400 mb-4" size={48} />
            <p className="text-lg font-medium text-slate-900 mb-2">Drag and drop your file here</p>
            <p className="text-sm text-slate-600 mb-6">or click to browse from your computer</p>
            
            <input
              type="file"
              id="file-upload"
              className="hidden"
              accept=".xlsx, .xls, .csv"
              onChange={handleChange}
            />
            <label
              htmlFor="file-upload"
              className="inline-block px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Select File
            </label>
          </div>

          {uploadStatus === 'success' && (
            <div className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 text-green-400">
              <CheckCircle2 size={20} />
              <p>{message}</p>
            </div>
          )}

          {uploadStatus === 'error' && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
              <AlertCircle size={20} />
              <p>{message}</p>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-300">
            <p className="text-sm text-slate-600 mb-4">Need the correct format?</p>
            <button 
              onClick={downloadTemplate}
              className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Download size={16} />
              Download Excel Template
            </button>
          </div>
        </div>

        {/* Export Section */}
        <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-8 flex flex-col shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400">
              <Download size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Export Data</h2>
              <p className="text-sm text-slate-600">Download current inventory state</p>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center items-center text-center p-8 bg-white rounded-2xl border border-slate-200">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-purple-500/20">
              <FileSpreadsheet className="text-white" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Full Inventory Report</h3>
            <p className="text-slate-600 mb-8 max-w-xs">
              Export all {inventory.length} items across all locations including quantities, values, and notes.
            </p>
            <button
              onClick={exportInventory}
              className="w-full max-w-xs py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl font-bold shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all flex items-center justify-center gap-2"
            >
              <Download size={20} />
              Export to Excel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkOperations;
