"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { InventoryItem, SalesForecast, User, InventoryLog, CostCalculation } from '../lib/types';
import { MOCK_INVENTORY, MOCK_FORECASTS, MOCK_USERS, MOCK_LOGS } from '../lib/mockData';

interface AppContextType {
  currentUser: User;
  inventory: InventoryItem[];
  forecasts: SalesForecast[];
  logs: InventoryLog[];
  calculations: CostCalculation[];
  
  // Actions
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => void;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>, note?: string) => void;
  deleteInventoryItem: (id: string) => void;
  
  addForecast: (forecast: Omit<SalesForecast, 'id' | 'status'>) => void;
  updateForecast: (id: string, updates: Partial<SalesForecast>) => void;
  deleteForecast: (id: string) => void;
  
  addCalculation: (calc: Omit<CostCalculation, 'id' | 'timestamp'>) => void;
  
  switchUser: (userId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  // Initialize state with mock data
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [forecasts, setForecasts] = useState<SalesForecast[]>(MOCK_FORECASTS);
  const [logs, setLogs] = useState<InventoryLog[]>(MOCK_LOGS);
  const [calculations, setCalculations] = useState<CostCalculation[]>([]);

  // Inventory Actions
  const addInventoryItem = (itemData: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    const newItem: InventoryItem = {
      ...itemData,
      id: Math.random().toString(36).substr(2, 9),
      lastUpdated: new Date().toISOString(),
    };
    
    setInventory(prev => [...prev, newItem]);
    
    // Log creation
    const newLog: InventoryLog = {
      id: Math.random().toString(36).substr(2, 9),
      itemId: newItem.id,
      itemName: newItem.name,
      userId: currentUser.id,
      userName: currentUser.name,
      action: 'Create',
      newQuantity: newItem.quantity,
      timestamp: new Date().toISOString(),
      note: 'Initial creation'
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const updateInventoryItem = (id: string, updates: Partial<InventoryItem>, note?: string) => {
    const item = inventory.find(i => i.id === id);
    if (!item) return;

    const updatedItem = { ...item, ...updates, lastUpdated: new Date().toISOString() };
    
    setInventory(prev => prev.map(i => i.id === id ? updatedItem : i));

    // Log update if quantity changed
    if (updates.quantity !== undefined && updates.quantity !== item.quantity) {
      const newLog: InventoryLog = {
        id: Math.random().toString(36).substr(2, 9),
        itemId: item.id,
        itemName: item.name,
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'Update',
        previousQuantity: item.quantity,
        newQuantity: updates.quantity,
        timestamp: new Date().toISOString(),
        note: note || 'Quantity update'
      };
      setLogs(prev => [newLog, ...prev]);
    }
  };

  const deleteInventoryItem = (id: string) => {
    const item = inventory.find(i => i.id === id);
    if (!item) return;

    setInventory(prev => prev.filter(i => i.id !== id));
    
    const newLog: InventoryLog = {
      id: Math.random().toString(36).substr(2, 9),
      itemId: item.id,
      itemName: item.name,
      userId: currentUser.id,
      userName: currentUser.name,
      action: 'Delete',
      previousQuantity: item.quantity,
      timestamp: new Date().toISOString(),
      note: 'Item deleted'
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Forecast Actions
  const addForecast = (forecastData: Omit<SalesForecast, 'id' | 'status'>) => {
    const newForecast: SalesForecast = {
      ...forecastData,
      id: Math.random().toString(36).substr(2, 9),
      status: 'Active'
    };
    setForecasts(prev => [...prev, newForecast]);
  };

  const updateForecast = (id: string, updates: Partial<SalesForecast>) => {
    setForecasts(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const deleteForecast = (id: string) => {
    setForecasts(prev => prev.filter(f => f.id !== id));
  };

  // Calculation Actions
  const addCalculation = (calcData: Omit<CostCalculation, 'id' | 'timestamp'>) => {
    const newCalc: CostCalculation = {
      ...calcData,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString()
    };
    setCalculations(prev => [newCalc, ...prev]);
  };

  // User Actions
  const switchUser = (userId: string) => {
    const user = MOCK_USERS.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      inventory,
      forecasts,
      logs,
      calculations,
      addInventoryItem,
      updateInventoryItem,
      deleteInventoryItem,
      addForecast,
      updateForecast,
      deleteForecast,
      addCalculation,
      switchUser
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
