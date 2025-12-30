"use client";

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { InventoryItem, Location, ItemType } from '../lib/types';
import { formatCurrency } from '../lib/utils';
import {
  Search,
  Filter,
  Plus,
  Minus,
  MoreVertical,
  Edit,
  Trash2,
  AlertTriangle,
  MapPin,
  Package,
  History,
  X
} from 'lucide-react';
import InventoryForm from './InventoryForm';

const InventoryList = () => {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem, logs, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState<Location | 'All'>('All');
  const [typeFilter, setTypeFilter] = useState<ItemType | 'All'>('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | undefined>(undefined);
  const [quantityDialogOpen, setQuantityDialogOpen] = useState(false);
  const [quantityDialogType, setQuantityDialogType] = useState<'in' | 'out'>('in');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [quantityInput, setQuantityInput] = useState('');
  const [sourceDestination, setSourceDestination] = useState<string>('');
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [historyItem, setHistoryItem] = useState<InventoryItem | null>(null);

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

  const handleEdit = (item: InventoryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleOrderIn = (item: InventoryItem) => {
    setSelectedItem(item);
    setQuantityDialogType('in');
    setQuantityInput('');
    setSourceDestination('');
    setQuantityDialogOpen(true);
  };

  const handleOrderOut = (item: InventoryItem) => {
    setSelectedItem(item);
    setQuantityDialogType('out');
    setQuantityInput('');
    setSourceDestination('');
    setQuantityDialogOpen(true);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this item?')) {
      deleteInventoryItem(id);
    }
  };

  const handleRowClick = (item: InventoryItem) => {
    setHistoryItem(item);
    setHistoryDialogOpen(true);
  };

  const getItemLogs = (itemId: string) => {
    return logs.filter(log => log.itemId === itemId).sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  };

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

  const handleQuantitySubmit = () => {
    if (!selectedItem || !quantityInput || !sourceDestination) {
      alert('Please fill in all fields');
      return;
    }
    
    const quantity = parseInt(quantityInput);
    if (isNaN(quantity) || quantity <= 0) {
      alert('Please enter a valid positive number');
      return;
    }

    if (quantityDialogType === 'out' && quantity > selectedItem.quantity) {
      alert('Cannot order out more than available quantity');
      return;
    }

    // Handle inter-location transfers
    const isLocationTransfer = sourceDestination !== 'Vendor' && sourceDestination !== 'Client';
    
    if (isLocationTransfer) {
      // Find items at the source/destination location with the same name
      const otherLocationItems = inventory.filter(
        item => item.name === selectedItem.name && item.location === sourceDestination
      );

      if (quantityDialogType === 'in') {
        // Ordering in from another location - deduct from source
        if (otherLocationItems.length > 0) {
          const sourceItem = otherLocationItems[0];
          if (sourceItem.quantity < quantity) {
            alert(`Insufficient quantity at ${sourceDestination}. Available: ${sourceItem.quantity}`);
            return;
          }
          updateInventoryItem(sourceItem.id, {
            quantity: sourceItem.quantity - quantity
          }, `Transferred ${quantity} units to ${selectedItem.location}`);
        } else {
          alert(`No matching item found at ${sourceDestination}`);
          return;
        }
      } else {
        // Ordering out to another location - add to destination
        if (otherLocationItems.length > 0) {
          const destItem = otherLocationItems[0];
          updateInventoryItem(destItem.id, {
            quantity: destItem.quantity + quantity
          }, `Received ${quantity} units from ${selectedItem.location}`);
        } else {
          // Create new item at destination location if it doesn't exist
          addInventoryItem({
            name: selectedItem.name,
            location: sourceDestination as Location,
            type: selectedItem.type,
            quantity: quantity,
            reorderThreshold: selectedItem.reorderThreshold,
            unitCost: selectedItem.unitCost,
            notes: `Transferred from ${selectedItem.location}`
          });
        }
      }
    }

    // Update the current item's quantity
    const newQuantity = quantityDialogType === 'in'
      ? selectedItem.quantity + quantity
      : selectedItem.quantity - quantity;

    const note = quantityDialogType === 'in'
      ? `Ordered in ${quantity} units from ${sourceDestination}`
      : `Ordered out ${quantity} units to ${sourceDestination}`;

    updateInventoryItem(selectedItem.id, { quantity: newQuantity }, note);
    
    setQuantityDialogOpen(false);
    setQuantityInput('');
    setSourceDestination('');
    setSelectedItem(null);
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
          <h1 className="text-3xl font-bold text-slate-900">Inventory</h1>
          <p className="text-slate-600 mt-1">Manage parts and products across all locations</p>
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
      <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-4 flex flex-col md:flex-row gap-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg py-2 pl-10 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div className="flex gap-4">
          <div className="relative min-w-[150px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value as Location | 'All')}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 pl-10 pr-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              <option value="All">All Locations</option>
              <option value="China">China</option>
              <option value="Mexico">Mexico</option>
              <option value="US_DC">US DC</option>
              <option value="US_Factory">US Factory</option>
              <option value="Private_Storage">Private Storage</option>
              <option value="InTransit">In Transit</option>
            </select>
          </div>

          <div className="relative min-w-[150px]">
            <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ItemType | 'All')}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 pl-10 pr-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="Part">Parts</option>
              <option value="Product">Products</option>
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-300 bg-white">
                <th className="p-4 text-sm font-medium text-slate-700">Item Name</th>
                <th className="p-4 text-sm font-medium text-slate-700">Location</th>
                <th className="p-4 text-sm font-medium text-slate-700">Type</th>
                <th className="p-4 text-sm font-medium text-slate-700 text-right">Quantity</th>
                <th className="p-4 text-sm font-medium text-slate-700 text-right">Unit Cost</th>
                <th className="p-4 text-sm font-medium text-slate-700 text-right">Total Value</th>
                <th className="p-4 text-sm font-medium text-slate-700 text-center">Status</th>
                <th className="p-4 text-sm font-medium text-slate-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredInventory.map((item) => {
                const isLowStock = item.quantity <= item.reorderThreshold;
                return (
                  <tr
                    key={item.id}
                    onClick={() => handleRowClick(item)}
                    className="hover:bg-slate-100 transition-colors group cursor-pointer"
                  >
                    <td className="p-4">
                      <div className="font-medium text-slate-900">{item.name}</div>
                      {item.notes && <div className="text-xs text-slate-500 mt-1 truncate max-w-[200px]">{item.notes}</div>}
                    </td>
                    <td className="p-4">
                      <span className={`
                        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${item.location === 'China' ? 'bg-red-500/10 text-red-400' :
                          item.location === 'Mexico' ? 'bg-green-500/10 text-green-400' :
                          item.location === 'US_DC' ? 'bg-blue-500/10 text-blue-400' :
                          item.location === 'US_Factory' ? 'bg-indigo-500/10 text-indigo-400' :
                          item.location === 'Private_Storage' ? 'bg-orange-500/10 text-orange-400' :
                          'bg-purple-500/10 text-purple-400'}
                      `}>
                        {item.location}
                      </span>
                    </td>
                    <td className="p-4 text-slate-700">{item.type}</td>
                    <td className="p-4 text-right font-mono text-slate-900">{item.quantity.toLocaleString()}</td>
                    <td className="p-4 text-right font-mono text-slate-600">{formatCurrency(item.unitCost)}</td>
                    <td className="p-4 text-right font-mono text-slate-600">{formatCurrency(item.quantity * item.unitCost)}</td>
                    <td className="p-4 text-center">
                      {isLowStock ? (
                        <div className="inline-flex items-center gap-1 text-red-500 bg-red-500/10 px-2 py-1 rounded-full text-xs font-medium">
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
                        {currentUser?.role === 'Admin' && (
                          <button
                            onClick={(e) => handleEdit(item, e)}
                            className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                            title="Edit Item"
                          >
                            <Edit size={16} />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOrderIn(item);
                          }}
                          className="p-2 text-slate-400 hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-colors"
                          title="Order In"
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOrderOut(item);
                          }}
                          className="p-2 text-slate-400 hover:text-orange-400 hover:bg-orange-500/10 rounded-lg transition-colors"
                          title="Order Out"
                        >
                          <Minus size={16} />
                        </button>
                        {currentUser?.role === 'Admin' && (
                          <button
                            onClick={(e) => handleDelete(item.id, e)}
                            className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredInventory.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-600">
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

      {/* Quantity Dialog */}
      {quantityDialogOpen && selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              {quantityDialogType === 'in' ? 'Order In' : 'Order Out'}
            </h3>
            <p className="text-slate-600 mb-4">
              {selectedItem.name} - Current: {selectedItem.quantity.toLocaleString()} at {selectedItem.location}
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {quantityDialogType === 'in' ? 'Source' : 'Destination'}
                </label>
                <select
                  value={sourceDestination}
                  onChange={(e) => setSourceDestination(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select {quantityDialogType === 'in' ? 'source' : 'destination'}</option>
                  {quantityDialogType === 'in' ? (
                    <>
                      <option value="Vendor">Vendor</option>
                      {(['China', 'Mexico', 'US_DC', 'US_Factory', 'Private_Storage', 'InTransit'] as Location[])
                        .filter(loc => loc !== selectedItem.location)
                        .map(loc => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))
                      }
                    </>
                  ) : (
                    <>
                      <option value="Client">Client</option>
                      {(['China', 'Mexico', 'US_DC', 'US_Factory', 'Private_Storage', 'InTransit'] as Location[])
                        .filter(loc => loc !== selectedItem.location)
                        .map(loc => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))
                      }
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Quantity to {quantityDialogType === 'in' ? 'add' : 'remove'}
                </label>
                <input
                  type="number"
                  min="1"
                  max={quantityDialogType === 'out' ? selectedItem.quantity : undefined}
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && sourceDestination) {
                      handleQuantitySubmit();
                    }
                  }}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter quantity"
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setQuantityDialogOpen(false);
                    setQuantityInput('');
                    setSourceDestination('');
                    setSelectedItem(null);
                  }}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleQuantitySubmit}
                  className={`px-4 py-2 text-white rounded-lg font-medium transition-colors ${
                    quantityDialogType === 'in'
                      ? 'bg-green-500 hover:bg-green-600'
                      : 'bg-orange-500 hover:bg-orange-600'
                  }`}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Dialog */}
      {historyDialogOpen && historyItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-6 max-w-3xl w-full mx-4 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[80vh] flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <History size={24} />
                  Edit History
                </h3>
                <p className="text-slate-600 mt-1">
                  {historyItem.name} - {historyItem.location}
                </p>
              </div>
              <button
                onClick={() => {
                  setHistoryDialogOpen(false);
                  setHistoryItem(null);
                }}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {getItemLogs(historyItem.id).length > 0 ? (
                <div className="space-y-3">
                  {getItemLogs(historyItem.id).map((log) => (
                    <div
                      key={log.id}
                      className="bg-slate-50 border border-slate-200 rounded-lg p-4 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            log.action === 'Create' ? 'bg-green-500/10 text-green-600' :
                            log.action === 'Update' ? 'bg-blue-500/10 text-blue-600' :
                            'bg-red-500/10 text-red-600'
                          }`}>
                            {log.action}
                          </span>
                          <span className="text-sm text-slate-600">{formatDate(log.timestamp)}</span>
                        </div>
                        <span className="text-sm font-medium text-slate-700">{log.userName}</span>
                      </div>

                      {log.action === 'Update' && (
                        <div className="flex items-center gap-4 mb-2">
                          <div className="text-sm">
                            <span className="text-slate-500">Quantity: </span>
                            <span className="font-mono text-slate-700">{log.previousQuantity?.toLocaleString()}</span>
                            <span className="text-slate-400 mx-2">→</span>
                            <span className="font-mono text-slate-900 font-medium">{log.newQuantity?.toLocaleString()}</span>
                          </div>
                          {log.previousQuantity !== undefined && log.newQuantity !== undefined && (
                            <span className={`text-sm font-medium ${
                              log.newQuantity > log.previousQuantity ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {log.newQuantity > log.previousQuantity ? '+' : ''}
                              {(log.newQuantity - log.previousQuantity).toLocaleString()}
                            </span>
                          )}
                        </div>
                      )}

                      {log.action === 'Create' && log.newQuantity !== undefined && (
                        <div className="text-sm mb-2">
                          <span className="text-slate-500">Initial Quantity: </span>
                          <span className="font-mono text-slate-900 font-medium">{log.newQuantity.toLocaleString()}</span>
                        </div>
                      )}

                      {log.note && (
                        <div className="text-sm text-slate-600 bg-white rounded px-3 py-2 border border-slate-200">
                          {log.note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <History size={48} className="mx-auto mb-3 opacity-30" />
                  <p>No edit history available for this item</p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200">
              <button
                onClick={() => {
                  setHistoryDialogOpen(false);
                  setHistoryItem(null);
                }}
                className="w-full px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryList;
