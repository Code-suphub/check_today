import { FavoriteDevice, CalculationResult } from '../types';

const FAVORITES_KEY = 'power_calculator_favorites';
const RESULTS_KEY = 'power_calculator_results';

export function getFavoriteDevices(): FavoriteDevice[] {
  try {
    const data = localStorage.getItem(FAVORITES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveFavoriteDevice(favorite: FavoriteDevice): void {
  const favorites = getFavoriteDevices();
  const existing = favorites.findIndex(f => f.id === favorite.id);
  
  if (existing >= 0) {
    favorites[existing] = favorite;
  } else {
    favorites.push(favorite);
  }
  
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function removeFavoriteDevice(id: string): void {
  const favorites = getFavoriteDevices().filter(f => f.id !== id);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function getCalculationResults(): CalculationResult[] {
  try {
    const data = localStorage.getItem(RESULTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCalculationResult(result: CalculationResult): void {
  const results = getCalculationResults();
  results.unshift(result); // 最新的在前面
  
  // 只保留最近100条记录
  if (results.length > 100) {
    results.splice(100);
  }
  
  localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
}

export function removeCalculationResult(id: string): void {
  const results = getCalculationResults().filter(r => r.id !== id);
  localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
}

export function clearAllFavorites(): void {
  localStorage.removeItem(FAVORITES_KEY);
}

export function clearAllResults(): void {
  localStorage.removeItem(RESULTS_KEY);
}