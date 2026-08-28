import React from 'react';
import { Search, SlidersHorizontal, LayoutGrid, List, X } from 'lucide-react';
import { PetFilterOptions, PetSpecies, SortOption } from '../types/pet';
import { SPECIES_LABELS } from '../lib/constants';

interface FilterBarProps {
  filters: PetFilterOptions;
  onFilterChange: (filters: PetFilterOptions) => void;
  viewMode: 'grid' | 'table';
  onViewModeChange: (mode: 'grid' | 'table') => void;
  totalFilteredCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  viewMode,
  onViewModeChange,
  totalFilteredCount,
}) => {
  const speciesList: { key: PetSpecies | 'all'; label: string; icon: string }[] = [
    { key: 'all', label: 'Todos os Animais', icon: '🐾' },
    { key: 'dog', label: 'Cachorros', icon: '🐕' },
    { key: 'cat', label: 'Gatos', icon: '🐈' },
    { key: 'bird', label: 'Aves', icon: '🦜' },
    { key: 'rodent', label: 'Roedores', icon: '🐇' },
    { key: 'other', label: 'Outros', icon: '✨' },
  ];

  return (
    <div className="bg-white/65 backdrop-blur-xl rounded-2xl p-4 border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] mb-6 space-y-3">
      
      {/* Top row: Search input + Sort + View mode toggle */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome do animal, tutor ou raça..."
            value={filters.searchTerm}
            onChange={(e) => onFilterChange({ ...filters, searchTerm: e.target.value })}
            className="w-full pl-9 pr-9 py-2.5 bg-white/70 backdrop-blur-xs border border-slate-200/80 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all placeholder:text-slate-400 shadow-2xs"
          />
          {filters.searchTerm && (
            <button
              onClick={() => onFilterChange({ ...filters, searchTerm: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort dropdown and view switcher */}
        <div className="flex items-center gap-2">
          
          {/* Ordenação */}
          <div className="flex items-center gap-1.5 bg-white/70 backdrop-blur-xs px-3 py-2 rounded-xl border border-slate-200/80 text-xs text-slate-700 shadow-2xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={filters.sortBy}
              onChange={(e) => onFilterChange({ ...filters, sortBy: e.target.value as SortOption })}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="recent">Mais Recentes</option>
              <option value="total_desc">Maior Valor Gasto (R$)</option>
              <option value="total_asc">Menor Valor Gasto (R$)</option>
              <option value="visits_desc">Mais Visitas / Mês</option>
              <option value="name_asc">Nome do Animal (A - Z)</option>
              <option value="name_desc">Nome do Animal (Z - A)</option>
            </select>
          </div>

          {/* Grid / Table Mode Switcher */}
          <div className="flex items-center bg-slate-200/50 backdrop-blur-xs p-1 rounded-xl border border-white/60 shrink-0 shadow-2xs">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualização em Cards"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualização em Tabela"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

      {/* Bottom row: Species filter pills */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pt-2 border-t border-white/60">
        <div className="flex items-center gap-1.5">
          {speciesList.map((item) => (
            <button
              key={item.key}
              onClick={() => onFilterChange({ ...filters, species: item.key })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 active:scale-95 ${
                filters.species === item.key
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25 border border-white/40'
                  : 'bg-white/60 backdrop-blur-xs hover:bg-white text-slate-700 border border-white/80 shadow-2xs'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <span className="text-[11px] font-semibold text-slate-500 shrink-0 pr-1">
          {totalFilteredCount} {totalFilteredCount === 1 ? 'pet encontrado' : 'pets encontrados'}
        </span>
      </div>

    </div>
  );
};
