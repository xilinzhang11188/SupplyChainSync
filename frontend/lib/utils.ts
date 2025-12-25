import { InventoryItem, SalesForecast } from './types';
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const calculateTotalValue = (inventory: InventoryItem[]) => {
  return inventory.reduce((total, item) => total + (item.quantity * item.unitCost), 0);
};

export const getLowStockItems = (inventory: InventoryItem[]) => {
  return inventory.filter(item => item.quantity <= item.reorderThreshold);
};

export const getStockAdequacy = (inventory: InventoryItem[], forecasts: SalesForecast[]) => {
  // Simple logic: check if total stock of a product across all locations meets the forecast
  // In reality, this might be location specific, but for MVP we'll sum up product stock
  
  const adequacy = forecasts.map(forecast => {
    const productStock = inventory
      .filter(item => item.name === forecast.productName && item.type === 'Product')
      .reduce((sum, item) => sum + item.quantity, 0);
      
    const isShort = productStock < forecast.targetUnits;
    const gap = forecast.targetUnits - productStock;
    
    return {
      forecastId: forecast.id,
      productName: forecast.productName,
      target: forecast.targetUnits,
      actual: productStock,
      isShort,
      gap: isShort ? gap : 0
    };
  });
  
  return adequacy;
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
