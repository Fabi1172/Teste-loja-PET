import React from 'react';
import {
  X,
  Printer,
  Calendar,
  Phone,
  User,
  Scissors,
  DollarSign,
  Heart,
  FileCheck,
  MapPin,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Pet } from '../types/pet';
import { SPECIES_LABELS, SIZE_LABELS } from '../lib/constants';
import { formatCurrency, formatDate, formatPhone } from '../utils/formatters';

interface PetDetailsModalProps {
  pet: Pet | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (pet: Pet) => void;
}

export const PetDetailsModal: React.FC<PetDetailsModalProps> = ({
  pet,
  isOpen,
  onClose,
  onEdit,
}) => {
  if (!isOpen || !pet) return null;

  const spInfo = SPECIES_LABELS[pet.species] || SPECIES_LABELS.dog;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-md overflow-y-auto">
      <div className="bg-white/85 backdrop-blur-2xl rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border border-white/90 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-auto">
        
        {/* Printable Header / Modal Header */}
        <div className="p-6 border-b border-white/60 bg-gradient-to-r from-amber-500/90 via-orange-500/90 to-amber-600/90 backdrop-blur-md text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: pet.avatar_color || '#f59e0b' }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-md border-2 border-white/60 shrink-0"
            >
              {spInfo.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black">{pet.name}</h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs font-bold border border-white/40">
                  {spInfo.label}
                </span>
              </div>
              <p className="text-xs text-amber-100 mt-0.5">
                {pet.breed} • {SIZE_LABELS[pet.size] || pet.size}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-xs text-white text-xs font-bold flex items-center gap-1.5 transition-all border border-white/30 active:scale-95 shadow-2xs"
              title="Imprimir Ficha Cadastral / Recibo"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimir Ficha</span>
            </button>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/20 transition-all active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Dados do Tutor e Frequência */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Box Tutor */}
            <div className="p-4 rounded-2xl bg-white/65 backdrop-blur-xl border border-white/80 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                Responsável / Tutor
              </span>
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-600" />
                  {pet.tutor_name || 'Não informado'}
                </p>
                {pet.tutor_phone && (
                  <p className="text-xs text-slate-600 flex items-center gap-2 font-mono">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {formatPhone(pet.tutor_phone)}
                  </p>
                )}
              </div>
            </div>

            {/* Box Frequência de Visitas */}
            <div className="p-4 rounded-2xl bg-amber-500/10 backdrop-blur-xl border border-amber-300/60 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 block mb-2">
                Frequência de Atendimento
              </span>
              <div className="space-y-1">
                <p className="text-lg font-black text-amber-950 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-600" />
                  {pet.visits_per_month} {pet.visits_per_month === 1 ? 'visita por mês' : 'visitas por mês'}
                </p>
                <p className="text-xs text-amber-900 font-medium">
                  {pet.visits_per_month >= 4
                    ? 'Cliente recorrente / Plano VIP'
                    : 'Atendimento avulso / quinzenal'}
                </p>
              </div>
            </div>

          </div>

          {/* Discriminação de Serviços e Preços */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Scissors className="w-4 h-4 text-amber-600" />
                Demonstrativo de Serviços e Preços
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                Cadastrado em: {formatDate(pet.created_at)}
              </span>
            </div>

            <div className="border border-white/80 rounded-2xl overflow-hidden shadow-2xs bg-white/50 backdrop-blur-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/80 backdrop-blur-xs text-[11px] font-bold text-slate-700 uppercase border-b border-white/60">
                    <th className="py-2.5 px-4">Item / Serviço</th>
                    <th className="py-2.5 px-4 text-center">Quantidade</th>
                    <th className="py-2.5 px-4 text-right">Preço Unitário</th>
                    <th className="py-2.5 px-4 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/60 text-xs">
                  {pet.services.map((srv, idx) => {
                    const subtotal = (Number(srv.price) || 0) * (Number(srv.quantity) || 1);
                    return (
                      <tr key={idx} className="hover:bg-white/60 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {srv.name}
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-slate-700">
                          {srv.quantity || 1}x
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-slate-600">
                          {formatCurrency(srv.price)}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-emerald-700">
                          {formatCurrency(subtotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-900/95 backdrop-blur-md text-white font-bold text-sm">
                    <td colSpan={3} className="py-3.5 px-4 text-right uppercase tracking-wider text-xs text-slate-300">
                      Total Geral Gasto:
                    </td>
                    <td className="py-3.5 px-4 text-right text-base text-emerald-400 font-black">
                      {formatCurrency(pet.total_spent)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Observações Especiais */}
          {pet.notes && (
            <div className="p-4 rounded-2xl bg-amber-500/10 backdrop-blur-xs border border-amber-300/50 shadow-2xs">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block mb-1">
                Observações de Saúde & Comportamento:
              </span>
              <p className="text-xs text-slate-800 leading-relaxed">{pet.notes}</p>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-white/60 bg-white/60 backdrop-blur-md flex items-center justify-between gap-3">
          <button
            onClick={() => {
              onClose();
              onEdit(pet);
            }}
            className="px-4 py-2 border border-slate-200/90 bg-white/70 backdrop-blur-xs hover:bg-white text-slate-700 text-xs font-semibold rounded-xl transition-all shadow-2xs"
          >
            Editar Cadastro
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all shadow-2xs active:scale-95"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
