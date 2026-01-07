
export interface MotorcycleSpecs {
  brand: string;
  model: string;
  year: number;
  category: string;
  engine_type: string;
  engine_cc: number;
  power_hp: number;
  torque_nm: number;
  fuel_capacity_liters: number;
  fuel_economy_kmpl: number;
  wet_weight_kg: number;
  seat_height_mm: number;
  top_speed_kmh: number;
  compression_ratio: string;
  transmission: string;
  front_brakes: string;
  rear_brakes: string;
  front_suspension: string;
  rear_suspension: string;
  estimated_price_usd: number;
  isVerified?: boolean;
  source?: 'database' | 'ai';
  description?: string; // For catalog views
  affiliate_link?: string; // Monetization
  image_url?: string; // High-quality cover image
  license_class: 'A1' | 'A2' | 'A'; // New: License restriction class
}

export interface Brand {
  name: string;
  logo: string;
  origin: string;
  activeModels: number;
}

export interface ComparisonState {
  bikes: MotorcycleSpecs[];
  isLoading: boolean;
  error: string | null;
}
