"use client";

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { InventoryItem, Location, ItemType } from '../lib/types';
import { formatCurrency } from '../lib/utils';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  Edit, 
  Trash2, 
  AlertTriangle,
  MapPin,
  Package
} from 'lucide-react';
import InventoryForm from './InventoryForm';

const InventoryList = () => {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState<Location | 'All'>('All');
  const [typeFilter, setTypeFilter] = useState<ItemType | 'All'>('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | undefined>(undefined);

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = locationFilter === 'All' || item.location === locationFilter;
    const matchesType = typeFilter === 'All' || item.type === typeFilter;
    return matchesSearch && matchesLocation && matchesType;
  });

  const handleAdd = () => {
    setEditingItem(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      deleteInventoryItem(id);
    }
  };

  const handleFormSubmit = (data: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    if (editingItem) {
      updateInventoryItem(editingItem.id, data);
    } else {
      addInventoryItem(data);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Inventory</h1>
          <p className="text-slate-400 mt-1">Manage parts and products across all locations</p>
        </div>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-lg font-medium shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all flex items-center gap-2 w-fit"
        >
          <Plus size={20} />
          Add Item
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800/50 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
        
        <div className="flex gap-4">
          <div className="relative min-w-[150px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value as Location | 'All')}
              className="w-full bg-slate-800/50 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none cursor-pointer"
            >
              <option value="All">All Locations</option>
              <option value="China">China</option>
              <option value="Mexico">Mexico</option>
              <option value="US_DC">US DC</option>
              <option value="Garage">Garage</option>
              <option value="InTransit">In Transit</option>
            </select>
          </div>

          <div className="relative min-w-[150px]">
            <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ItemType | 'All')}
              className="w-full bg-slate-800/50 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="Part">Parts</option>
              <option value="Product">Products</option>
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="p-4 text-sm font-medium text-slate-400">Item Name</th>
                <th className="p-4 text-sm font-medium text-slate-400">Location</th>
                <th className="p-4 text-sm font-medium text-slate-400">Type</th>
                <th className="p-4 text-sm font-medium text-slate-400 text-right">Quantity</th>
                <th className="p-4 text-sm font-medium text-slate-400 text-right">Value</th>
                <th className="p-4 text-sm font-medium text-slate-400 text-center">Status</th>
                <th className="p-4 text-sm font-medium text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredInventory.map((item) => {
                const isLowStock = item.quantity <= item.reorderThreshold;
                return (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4">
                      <div className="font-medium text-white">{item.name}</div>
                      {item.notes && <div className="text-xs text-slate-500 mt-1 truncate max-w-[200px]">{item.notes}</div>}
                    </td>
                    <td className="p-4">
                      <span className={`
                        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${item.location === 'China' ? 'bg-red-500/10 text-red-400' :
                          item.location === 'Mexico' ? 'bg-green-500/10 text-green-400' :
                          item.location === 'US_DC' ? 'bg-blue-500/10 text-blue-400' :
                          item.location === 'Garage' ? 'bg-orange-500/10 text-orange-400' :
                          'bg-purple-500/10 text-purple-400'}
                      `}>
                        {item.location}
                      </span>
                    </td>
                    <td className="p-4 text-slate-300">{item.type}</td>
                    <td className="p-4 text-right font-mono text-white">{item.quantity.toLocaleString()}</td>
                    <td className="p-4 text-right font-mono text-slate-400">{formatCurrency(item.quantity * item.unitCost)}</td>
                    <td className="p-4 text-center">
                      {isLowStock ? (
                        <div className="inline-flex items-center gap-1 text-amber-400 bg-amber-500/10 px-2 py-1 rounded-full text-xs">
                          <AlertTriangle size={12} />
                          <span>Low Stock</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full text-xs">
                          <span>OK</span>
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleEdit(item)}
                          className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredInventory.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    No items found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InventoryForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingItem}
        title={editingItem ? 'Edit Item' : 'Add New Item'}
      />
    </div>
  );
};

export default InventoryList;
