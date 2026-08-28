export type PetSpecies = 'dog' | 'cat' | 'bird' | 'rodent' | 'other';
export type PetSize = 'small' | 'medium' | 'large' | 'giant';

export interface PetServiceItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category?: 'hygiene' | 'grooming' | 'medical' | 'transport' | 'stay' | 'other';
}

export interface Pet {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string;
  size: PetSize;
  tutor_name: string;
  tutor_phone: string;
  visits_per_month: number;
  services: PetServiceItem[];
  total_spent: number;
  notes?: string;
  avatar_color?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  isCustom: boolean;
  tableName: string;
  lastSync?: string;
  error?: string;
}

export type SortOption = 'name_asc' | 'name_desc' | 'total_desc' | 'total_asc' | 'visits_desc' | 'recent';

export interface PetFilterOptions {
  searchTerm: string;
  species: PetSpecies | 'all';
  serviceQuery: string;
  minVisits?: number;
  sortBy: SortOption;
}
