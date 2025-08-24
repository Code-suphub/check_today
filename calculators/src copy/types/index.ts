export interface Device {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  icon: string;
  required: FormField[];
  optional: FormField[];
  formula: string;
  description?: string;
}

export interface FormField {
  key: string;
  label: string;
  unit: string;
  type: 'number' | 'slider' | 'switch' | 'select';
  min?: number;
  max?: number;
  default?: number | boolean | string;
  options?: { value: string; label: string; }[];
}

export interface CalculationResult {
  id: string;
  deviceName: string;
  parameters: Record<string, any>;
  powerConsumption: number; // kWh
  cost: number; // CNY
  carbonFootprint: number; // kg CO2
  timestamp: number;
}

export interface FavoriteDevice {
  id: string;
  deviceId: string;
  deviceName: string;
  parameters: Record<string, any>;
  timestamp: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  subcategories: Subcategory[];
}

export interface Subcategory {
  id: string;
  name: string;
  devices: string[];
}