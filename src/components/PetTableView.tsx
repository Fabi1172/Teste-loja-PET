import React from 'react';
import { Eye, Edit2, Trash2, Calendar, Scissors, Phone } from 'lucide-react';
import { Pet } from '../types/pet';
import { SPECIES_LABELS } from '../lib/constants';
import { formatCurrency, formatPhone } from '../utils/formatters';

interface PetTableViewProps {
  pets: Pet[];
  onEdit: (pet: Pet) => void;
  onDelete: (id: string, name: string) => void;
  onViewDetails: (pet: Pet) => void;
}

export const PetTableView: React.FC<PetTableViewProps> = ({
  pets,
  onEdit,
  onDelete,
  onViewDetails,
}) => {
  return (
    <div className="bg-white/65 backdrop-blur-xl rounded-2xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/80 backdrop-blur-md text-[11px] font-bold text-slate-600 uppercase tracking-wider border-b border-white/60">
              <th className="py-3 px-4">Animal & Espécie</th>
              <th className="py-3 px-4">Tutor & Contato</th>
              <th className="py-3 px-4 text-center">Visitas / Mês</th>
              <th className="py-3 px-4">Serviços Utilizados & Preços</th>
              <th className="py-3 px-4 text-right">Total Gasto</th>
              <th className="py-3 px-4 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/50 text-xs">
            {pets.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  Nenhum animal cadastrado encontrado.
                </td>
              </tr>
            ) : (
              pets.map((pet) => {
                const spInfo = SPECIES_LABELS[pet.species] || SPECIES_LABELS.dog;
                return (
                  <tr key={pet.id} className="hover:bg-white/60 transition-colors">
                    
                    {/* Animal */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: pet.avatar_color || '#3b82f6' }}
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-lg text-white shrink-0 shadow-xs border border-white/40"
                        >
                          {spInfo.icon}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{pet.name}</p>
                          <p className="text-slate-500 text-[11px]">{pet.breed || spInfo.label}</p>
                        </div>
                      </div>
                    </td>

                    {/* Tutor */}
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{pet.tutor_name || 'Não informado'}</p>
                      {pet.tutor_phone && (
                        <p className="text-slate-500 text-[11px] font-mono">{formatPhone(pet.tutor_phone)}</p>
                      )}
                    </td>

                    {/* Visitas / Mês */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 backdrop-blur-xs text-amber-900 border border-amber-300/60 font-bold text-xs shadow-2xs">
                        <Calendar className="w-3 h-3 text-amber-600" />
                        {pet.visits_per_month}x / mês
                      </span>
                    </td>

                    {/* Serviços e Preços */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {pet.services.slice(0, 3).map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 backdrop-blur-xs text-slate-700 text-[11px] border border-white/90 font-medium shadow-2xs"
                          >
                            <span>{s.name}</span>
                            <span className="font-bold text-emerald-700">({formatCurrency(s.price)})</span>
                          </span>
                        ))}
                        {pet.services.length > 3 && (
                          <span className="text-[10px] text-slate-500 font-semibold px-1.5 py-0.5 rounded-md bg-white/60 border border-white/60">
                            +{pet.services.length - 3} outros
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Total Gasto */}
                    <td className="py-3.5 px-4 text-right">
                      <span className="text-sm font-extrabold text-emerald-700">
                        {formatCurrency(pet.total_spent)}
                      </span>
                    </td>

                    {/* Ações */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onViewDetails(pet)}
                          className="p-1.5 text-slate-600 hover:text-amber-700 hover:bg-white bg-white/50 border border-white/80 rounded-lg shadow-2xs transition-all active:scale-95"
                          title="Visualizar Ficha"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(pet)}
                          className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-white bg-white/50 border border-white/80 rounded-lg shadow-2xs transition-all active:scale-95"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(pet.id, pet.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50/80 bg-white/50 border border-white/80 rounded-lg shadow-2xs transition-all active:scale-95"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
