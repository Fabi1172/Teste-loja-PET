import React from 'react';
import {
  Plus,
  Download,
  RefreshCw,
} from 'lucide-react';
import { Pet } from '../types/pet';
import { formatCurrency } from '../utils/formatters';

interface NavbarProps {
  onOpenNewPetModal: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  pets: Pet[];
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenNewPetModal,
  onRefresh,
  isRefreshing,
  pets,
}) => {
  // Exportar dados para CSV
  const handleExportCSV = () => {
    if (pets.length === 0) return;

    const headers = [
      'ID',
      'Nome do Animal',
      'Espécie',
      'Raça',
      'Porte',
      'Tutor',
      'Telefone',
      'Visitas por Mês',
      'Serviços Utilizados (Preços)',
      'Total Gasto (R$)',
      'Observações',
      'Data de Cadastro',
    ];

    const rows = pets.map((p) => {
      const servicesStr = p.services
        .map((s) => `${s.name} (${s.quantity}x a ${formatCurrency(s.price)})`)
        .join('; ');

      return [
        p.id,
        `"${p.name.replace(/"/g, '""')}"`,
        p.species,
        `"${(p.breed || '').replace(/"/g, '""')}"`,
        p.size,
        `"${(p.tutor_name || '').replace(/"/g, '""')}"`,
        `"${(p.tutor_phone || '').replace(/"/g, '""')}"`,
        p.visits_per_month,
        `"${servicesStr.replace(/"/g, '""')}"`,
        p.total_spent.toFixed(2),
        `"${(p.notes || '').replace(/"/g, '""')}"`,
        p.created_at || '',
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `petshop_cadastro_animais_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <header className="bg-white/65 backdrop-blur-xl border-b border-white/60 sticky top-0 z-30 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Logo & Marca */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 text-white flex items-center justify-center text-2xl shadow-md shadow-amber-500/25 border border-white/40">
              🐾
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  Pet Shop <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">Gestão</span>
                </h1>
                <span className="hidden sm:inline-block text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-900 border border-amber-300/60 backdrop-blur-xs">
                  Cadastros & Gastos
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Controle de animais, visitas mensais, serviços e valores
              </p>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-xl bg-white/60 backdrop-blur-sm border border-white/80 text-slate-700 hover:text-slate-900 hover:bg-white transition-all shadow-2xs active:scale-95 disabled:opacity-60"
              title="Atualizar lista de animais"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-amber-500' : ''}`} />
            </button>

            {/* Exportar CSV */}
            <button
              onClick={handleExportCSV}
              disabled={pets.length === 0}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/60 backdrop-blur-sm border border-white/80 text-slate-700 hover:bg-white text-xs font-semibold transition-all flex items-center gap-1.5 shadow-2xs active:scale-95 disabled:opacity-50"
              title="Exportar planilha CSV"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>

            {/* Novo Pet (Primary Action) */}
            <button
              onClick={onOpenNewPetModal}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-amber-500/25 flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Animal</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
