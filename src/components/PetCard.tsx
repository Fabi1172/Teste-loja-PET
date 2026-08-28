import React from 'react';
import {
  Calendar,
  Phone,
  User,
  Scissors,
  DollarSign,
  Edit2,
  Trash2,
  FileText,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Pet } from '../types/pet';
import { SPECIES_LABELS, SIZE_LABELS } from '../lib/constants';
import { formatCurrency, formatPhone } from '../utils/formatters';

interface PetCardProps {
  pet: Pet;
  onEdit: (pet: Pet) => void;
  onDelete: (id: string, name: string) => void;
  onViewDetails: (pet: Pet) => void;
}

export const PetCard: React.FC<PetCardProps> = ({
  pet,
  onEdit,
  onDelete,
  onViewDetails,
}) => {
  const speciesInfo = SPECIES_LABELS[pet.species] || SPECIES_LABELS.dog;
  const avatarBg = pet.avatar_color || '#3b82f6';

  return (
    <div className="bg-white/65 backdrop-blur-xl rounded-2xl border border-white/80 hover:border-amber-400/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_36px_rgba(245,158,11,0.14)] transition-all duration-300 flex flex-col justify-between overflow-hidden group">
      
      {/* Card Header */}
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          
          {/* Avatar e Identificação */}
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: avatarBg }}
              className="w-13 h-13 rounded-2xl flex items-center justify-center text-2xl text-white shadow-md shadow-black/10 shrink-0 group-hover:scale-105 transition-transform border border-white/50"
            >
              {speciesInfo.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                  {pet.name}
                </h3>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/70 backdrop-blur-xs text-slate-700 border border-white/80 shadow-2xs">
                  {speciesInfo.label.split(' ')[0]}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium truncate max-w-[180px]">
                {pet.breed || 'Raça não informada'}
              </p>
            </div>
          </div>

          {/* Badge de Visitas / Mês */}
          <div className="text-right shrink-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 backdrop-blur-xs text-amber-900 border border-amber-300/60 font-bold text-xs shadow-2xs">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>{pet.visits_per_month} {pet.visits_per_month === 1 ? 'visita/mês' : 'visitas/mês'}</span>
            </div>
          </div>
        </div>

        {/* Informações do Tutor */}
        <div className="mt-3.5 pt-3 border-t border-white/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 font-medium">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate max-w-[140px]">{pet.tutor_name || 'Tutor não informado'}</span>
          </div>
          {pet.tutor_phone && (
            <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
              <Phone className="w-3 h-3 text-slate-400" />
              <span>{formatPhone(pet.tutor_phone)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Lista de Serviços Utilizados e Preços de Cada Serviço */}
      <div className="px-5 py-3 bg-slate-50/50 backdrop-blur-xs border-y border-white/60 flex-1 flex flex-col justify-center">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1">
            <Scissors className="w-3 h-3 text-amber-600" />
            Serviços Utilizados
          </span>
          <span className="text-[10px] font-semibold text-slate-400">
            {pet.services.length} {pet.services.length === 1 ? 'serviço' : 'serviços'}
          </span>
        </div>

        {pet.services.length === 0 ? (
          <p className="text-xs text-slate-400 italic">Nenhum serviço registrado</p>
        ) : (
          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {pet.services.map((srv, idx) => (
              <div
                key={srv.id || idx}
                className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-white/70 backdrop-blur-xs border border-white/80 shadow-2xs hover:bg-white transition-colors"
              >
                <div className="flex items-center gap-1.5 truncate pr-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                  <span className="font-semibold text-slate-800 truncate">{srv.name}</span>
                  {srv.quantity > 1 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100/80 text-slate-600 border border-slate-200/60">
                      {srv.quantity}x
                    </span>
                  )}
                </div>
                <div className="text-right shrink-0 font-medium text-slate-600">
                  <span className="text-emerald-700 font-bold">
                    {formatCurrency(srv.price * (srv.quantity || 1))}
                  </span>
                  {srv.quantity > 1 && (
                    <span className="text-[10px] text-slate-400 block -mt-0.5">
                      ({formatCurrency(srv.price)} cada)
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {pet.notes && (
          <div className="mt-2.5 pt-2 border-t border-white/60 text-[11px] text-amber-900 bg-amber-50/50 backdrop-blur-xs p-2 rounded-xl border border-amber-200/40 flex items-start gap-1">
            <span className="font-bold shrink-0">Obs:</span>
            <p className="truncate text-slate-700">{pet.notes}</p>
          </div>
        )}
      </div>

      {/* Card Footer: Total Gasto e Ações */}
      <div className="p-4 bg-white/60 backdrop-blur-md flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Valor Total Gasto
          </span>
          <span className="text-xl font-extrabold text-slate-900 tracking-tight text-emerald-700">
            {formatCurrency(pet.total_spent)}
          </span>
        </div>

        {/* Botões de Ação */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onViewDetails(pet)}
            className="p-2 rounded-xl text-slate-600 hover:text-amber-700 hover:bg-white bg-white/50 border border-white/80 shadow-2xs transition-all active:scale-95"
            title="Ver Ficha e Recibo Completo"
          >
            <FileText className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => onEdit(pet)}
            className="p-2 rounded-xl text-slate-600 hover:text-blue-700 hover:bg-white bg-white/50 border border-white/80 shadow-2xs transition-all active:scale-95"
            title="Editar Cadastro"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDelete(pet.id, pet.name)}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50/80 bg-white/50 border border-white/80 shadow-2xs transition-all active:scale-95"
            title="Excluir Animal"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};
