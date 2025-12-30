"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { InventoryItem, SalesForecast, User, InventoryLog, CostCalculation } from '../lib/types';
import { MOCK_INVENTORY, MOCK_FORECASTS, MOCK_USERS, MOCK_LOGS } from '../lib/mockData';

// Get API URL from environment variable, fallback to localhost for development
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface AppContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  inventory: InventoryItem[];
  forecasts: SalesForecast[];
  logs: InventoryLog[];
  calculations: CostCalculation[];
  
  // Auth Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  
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
  // Initialize state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [forecasts, setForecasts] = useState<SalesForecast[]>(MOCK_FORECASTS);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [calculations, setCalculations] = useState<CostCalculation[]>([]);

  // Fetch inventory from backend
  const fetchInventory = async () => {
    const token = localStorage.getItem('scmsync_token');
    if (!token) {
      console.log('No token found, skipping inventory fetch');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/inventory`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setInventory(data);
      } else if (response.status === 401) {
        // Token expired, clear auth and redirect to login
        console.log('Token expired, logging out');
        logout();
      }
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
    }
  };

  // Fetch logs from backend
  const fetchLogs = async () => {
    const token = localStorage.getItem('scmsync_token');
    if (!token) {
      console.log('No token found, skipping logs fetch');
      return;
    }

    try {
      // Fetch all inventory items to get their logs
      const inventoryResponse = await fetch(`${API_URL}/api/inventory`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (inventoryResponse.ok) {
        const items = await inventoryResponse.json();
        
        // Fetch logs for each item
        const allLogs: InventoryLog[] = [];
        for (const item of items) {
          try {
            const logsResponse = await fetch(`${API_URL}/api/inventory/${item.id}/logs`, {
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });
            
            if (logsResponse.ok) {
              const itemLogs = await logsResponse.json();
              allLogs.push(...itemLogs);
            }
          } catch (error) {
            console.error(`Failed to fetch logs for item ${item.id}:`, error);
          }
        }
        
        setLogs(allLogs);
        console.log(`Fetched ${allLogs.length} logs from backend`);
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    }
  };

  // Check for stored auth on mount
  useEffect(() => {
    // Only access localStorage in the browser
    if (typeof window === 'undefined') return;
    
    const storedUser = localStorage.getItem('scmsync_user');
    const storedToken = localStorage.getItem('scmsync_token');
    
    console.log('Checking stored auth:', { hasUser: !!storedUser, hasToken: !!storedToken });
    
    if (storedUser && storedToken) {
      try {
        const user = JSON.parse(storedUser);
        setCurrentUser(user);
        setIsAuthenticated(true);
        console.log('Restored user session:', user.email);
        // Fetch inventory after setting auth state
        setTimeout(() => fetchInventory(), 100);
      } catch (error) {
        console.error('Failed to restore session:', error);
        logout();
      }
    }
  }, []);

  // Fetch inventory and logs when user logs in
  useEffect(() => {
    if (isAuthenticated) {
      fetchInventory();
      fetchLogs();
    }
  }, [isAuthenticated]);

  // Refetch inventory and logs when current user changes (e.g., when switching users)
  useEffect(() => {
    if (currentUser && isAuthenticated) {
      fetchInventory();
      fetchLogs();
    }
  }, [currentUser?.id]);

  // Auth Actions
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Call backend login API
      const formData = new URLSearchParams();
      formData.append('username', email); // OAuth2 uses 'username' field
      formData.append('password', password);

      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        const token = data.access_token;
        
        // Store token
        localStorage.setItem('scmsync_token', token);
        
        // Fetch user info
        const userResponse = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (userResponse.ok) {
          const user = await userResponse.json();
          setCurrentUser(user);
          setIsAuthenticated(true);
          localStorage.setItem('scmsync_user', JSON.stringify(user));
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    console.log('Logging out user');
    setCurrentUser(null);
    setIsAuthenticated(false);
    setInventory([]); // Clear inventory on logout
    localStorage.removeItem('scmsync_user');
    localStorage.removeItem('scmsync_token');
  };

  // Inventory Actions
  const addInventoryItem = async (itemData: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    if (!currentUser) return;
    
    const token = localStorage.getItem('scmsync_token');
    if (!token) return;

    try {
      // Convert camelCase to snake_case for backend
      const backendData = {
        name: itemData.name,
        location: itemData.location,
        type: itemData.type,
        quantity: itemData.quantity,
        reorder_threshold: itemData.reorderThreshold,
        unit_cost: itemData.unitCost,
        notes: itemData.notes || null,
      };

      const response = await fetch(`${API_URL}/api/inventory`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendData),
      });

      if (response.ok) {
        // Refetch inventory and logs to get updated data
        await fetchInventory();
        await fetchLogs();
      } else {
        const error = await response.json();
        console.error('Failed to add inventory item:', error);
      }
    } catch (error) {
      console.error('Failed to add inventory item:', error);
    }
  };

  const updateInventoryItem = async (id: string, updates: Partial<InventoryItem>, note?: string) => {
    if (!currentUser) return;
    
    const token = localStorage.getItem('scmsync_token');
    if (!token) return;

    try {
      // Convert camelCase to snake_case for backend
      const backendUpdates: any = {};
      if (updates.name !== undefined) backendUpdates.name = updates.name;
      if (updates.location !== undefined) backendUpdates.location = updates.location;
      if (updates.type !== undefined) backendUpdates.type = updates.type;
      if (updates.quantity !== undefined) backendUpdates.quantity = updates.quantity;
      if (updates.reorderThreshold !== undefined) backendUpdates.reorder_threshold = updates.reorderThreshold;
      if (updates.unitCost !== undefined) backendUpdates.unit_cost = updates.unitCost;
      if (updates.notes !== undefined) backendUpdates.notes = updates.notes;

      const response = await fetch(`${API_URL}/api/inventory/${id}?note=${encodeURIComponent(note || '')}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendUpdates),
      });

      if (response.ok) {
        // Refetch inventory and logs to get updated data
        await fetchInventory();
        await fetchLogs();
      } else {
        const error = await response.json();
        console.error('Failed to update inventory item:', error);
      }
    } catch (error) {
      console.error('Failed to update inventory item:', error);
    }
  };

  const deleteInventoryItem = async (id: string) => {
    if (!currentUser) return;
    
    const token = localStorage.getItem('scmsync_token');
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/inventory/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Refetch inventory and logs to get updated data
        await fetchInventory();
        await fetchLogs();
      }
    } catch (error) {
      console.error('Failed to delete inventory item:', error);
    }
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
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('scmsync_user', JSON.stringify(user));
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      isAuthenticated,
      inventory,
      forecasts,
      logs,
      calculations,
      login,
      logout,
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
