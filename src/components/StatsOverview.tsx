import React from 'react';
import { DollarSign, Calendar, Sparkles, TrendingUp, Heart } from 'lucide-react';
import { Pet } from '../types/pet';
import { formatCurrency } from '../utils/formatters';

interface StatsOverviewProps {
  pets: Pet[];
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ pets }) => {
  // Total de pets
  const totalPets = pets.length;

  // Faturamento total somado de todos os animais
  const totalRevenue = pets.reduce((acc, p) => acc + (Number(p.total_spent) || 0), 0);

  // Total de visitas mensais somadas
  const totalMonthlyVisits = pets.reduce((acc, p) => acc + (Number(p.visits_per_month) || 0), 0);

  // Média de gasto por pet
  const avgSpentPerPet = totalPets > 0 ? totalRevenue / totalPets : 0;

  // Serviço mais frequente
  const serviceCountMap: Record<string, number> = {};
  pets.forEach((p) => {
    p.services.forEach((s) => {
      serviceCountMap[s.name] = (serviceCountMap[s.name] || 0) + (s.quantity || 1);
    });
  });

  let topServiceName = 'Nenhum';
  let topServiceCount = 0;
  Object.entries(serviceCountMap).forEach(([srvName, count]) => {
    if (count > topServiceCount) {
      topServiceCount = count;
      topServiceName = srvName;
    }
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* 1. Total de Pets */}
      <div className="bg-white/65 backdrop-blur-xl p-5 rounded-2xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] hover:border-white transition-all flex items-center justify-between group">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Animais Cadastrados
          </span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            {totalPets}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Base ativa de clientes
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-700 backdrop-blur-sm border border-amber-300/50 flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform shadow-xs">
          🐾
        </div>
      </div>

      {/* 2. Faturamento Total Acumulado */}
      <div className="bg-white/65 backdrop-blur-xl p-5 rounded-2xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] hover:border-white transition-all flex items-center justify-between group">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Faturamento Total
          </span>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">
            {formatCurrency(totalRevenue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Soma de todos os serviços
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-700 backdrop-blur-sm border border-emerald-300/50 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
          <DollarSign className="w-6 h-6" />
        </div>
      </div>

      {/* 3. Visitas Mensais Totais */}
      <div className="bg-white/65 backdrop-blur-xl p-5 rounded-2xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] hover:border-white transition-all flex items-center justify-between group">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Frequência Mensal
          </span>
          <p className="text-2xl sm:text-3xl font-black text-blue-600 mt-1">
            {totalMonthlyVisits} <span className="text-sm font-semibold text-slate-400">visitas/mês</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Média: {(totalPets > 0 ? (totalMonthlyVisits / totalPets).toFixed(1) : '0')} por pet
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-700 backdrop-blur-sm border border-blue-300/50 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
          <Calendar className="w-6 h-6" />
        </div>
      </div>

      {/* 4. Ticket Médio & Serviço Top */}
      <div className="bg-white/65 backdrop-blur-xl p-5 rounded-2xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] hover:border-white transition-all flex items-center justify-between group">
        <div className="truncate pr-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Ticket Médio por Pet
          </span>
          <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-1">
            {formatCurrency(avgSpentPerPet)}
          </p>
          <p className="text-[11px] text-slate-600 mt-0.5 truncate" title={topServiceName}>
            Top: <span className="font-semibold text-slate-800">{topServiceName}</span> ({topServiceCount}x)
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-purple-500/15 text-purple-700 backdrop-blur-sm border border-purple-300/50 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
          <TrendingUp className="w-6 h-6" />
        </div>
      </div>

    </div>
  );
};
