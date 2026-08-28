import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  DollarSign,
  Calendar,
  Sparkles,
  HeartHandshake,
  AlertCircle,
  HelpCircle,
  Scissors,
  Check,
} from 'lucide-react';
import { Pet, PetServiceItem, PetSpecies, PetSize } from '../types/pet';
import { DEFAULT_SERVICES, SPECIES_LABELS, SIZE_LABELS } from '../lib/constants';
import { formatCurrency } from '../utils/formatters';

interface PetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (pet: Pet) => Promise<void>;
  editingPet?: Pet | null;
}

const AVATAR_COLORS = [
  '#f59e0b', // Âmbar
  '#3b82f6', // Azul
  '#10b981', // Esmeralda
  '#ec4899', // Rosa
  '#8b5cf6', // Roxo
  '#f97316', // Laranja
  '#06b6d4', // Ciano
  '#64748b', // Ardósia
];

export const PetModal: React.FC<PetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingPet,
}) => {
  // Dados Básicos
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<PetSpecies>('dog');
  const [breed, setBreed] = useState('');
  const [size, setSize] = useState<PetSize>('medium');
  const [tutorName, setTutorName] = useState('');
  const [tutorPhone, setTutorPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);

  // Frequência
  const [visitsPerMonth, setVisitsPerMonth] = useState<number>(1);

  // Serviços e Preços
  const [services, setServices] = useState<PetServiceItem[]>([]);

  // Serviço Customizado Rápido
  const [customServiceName, setCustomServiceName] = useState('');
  const [customServicePrice, setCustomServicePrice] = useState('');

  // Estados de controle
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; services?: string }>({});

  useEffect(() => {
    if (editingPet) {
      setName(editingPet.name);
      setSpecies(editingPet.species || 'dog');
      setBreed(editingPet.breed || '');
      setSize(editingPet.size || 'medium');
      setTutorName(editingPet.tutor_name || '');
      setTutorPhone(editingPet.tutor_phone || '');
      setVisitsPerMonth(editingPet.visits_per_month || 1);
      setServices(editingPet.services ? JSON.parse(JSON.stringify(editingPet.services)) : []);
      setNotes(editingPet.notes || '');
      setAvatarColor(editingPet.avatar_color || AVATAR_COLORS[0]);
    } else {
      // Novo cadastro com defaults inteligentes
      setName('');
      setSpecies('dog');
      setBreed('');
      setSize('medium');
      setTutorName('');
      setTutorPhone('');
      setVisitsPerMonth(2);
      // Sugerir 1 serviço de banho padrão como cortesia inicial
      setServices([
        {
          id: `srv-${Date.now()}-1`,
          name: 'Banho Tradicional',
          price: 55.0,
          quantity: 2,
          category: 'hygiene',
        },
      ]);
      setNotes('');
      setAvatarColor(AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);
    }
    setErrors({});
  }, [editingPet, isOpen]);

  if (!isOpen) return null;

  // Cálculo do Total Gasto (Soma de todos os serviços * quantidade)
  const totalSpent = services.reduce((acc, item) => {
    const p = Number(item.price) || 0;
    const q = Number(item.quantity) || 1;
    return acc + p * q;
  }, 0);

  // Adicionar serviço pré-cadastrado
  const handleAddDefaultService = (defaultSrv: (typeof DEFAULT_SERVICES)[0]) => {
    // Se já existir, incrementa a quantidade
    const existingIndex = services.findIndex((s) => s.name === defaultSrv.name);
    if (existingIndex >= 0) {
      const updated = [...services];
      updated[existingIndex].quantity += 1;
      setServices(updated);
    } else {
      const newService: PetServiceItem = {
        id: `srv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: defaultSrv.name,
        price: defaultSrv.price,
        quantity: 1,
        category: defaultSrv.category,
      };
      setServices([...services, newService]);
    }
    if (errors.services) setErrors((prev) => ({ ...prev, services: undefined }));
  };

  // Adicionar serviço personalizado
  const handleAddCustomService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customServiceName.trim()) return;

    const parsedPrice = parseFloat(customServicePrice.replace(',', '.')) || 0;
    const newService: PetServiceItem = {
      id: `srv-custom-${Date.now()}`,
      name: customServiceName.trim(),
      price: parsedPrice,
      quantity: 1,
      category: 'other',
    };

    setServices([...services, newService]);
    setCustomServiceName('');
    setCustomServicePrice('');
    if (errors.services) setErrors((prev) => ({ ...prev, services: undefined }));
  };

  // Atualizar preço ou quantidade de um serviço da lista
  const handleUpdateServiceItem = (
    index: number,
    field: 'price' | 'quantity' | 'name',
    val: any
  ) => {
    const updated = [...services];
    if (field === 'price') {
      const num = typeof val === 'string' ? parseFloat(val.replace(',', '.')) || 0 : Number(val);
      updated[index].price = Math.max(0, num);
    } else if (field === 'quantity') {
      const qty = Math.max(1, parseInt(val, 10) || 1);
      updated[index].quantity = qty;
    } else if (field === 'name') {
      updated[index].name = val;
    }
    setServices(updated);
  };

  // Remover serviço da lista
  const handleRemoveService = (index: number) => {
    setServices(services.filter((_, i) => i !== index));
  };

  // Submeter formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { name?: string; services?: string } = {};
    if (!name.trim()) {
      newErrors.name = 'Por favor, informe o nome do animal.';
    }
    if (services.length === 0) {
      newErrors.services = 'Adicione ao menos um serviço utilizado pelo pet.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    try {
      const petPayload: Pet = {
        id: editingPet?.id || `pet-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        name: name.trim(),
        species,
        breed: breed.trim() || SPECIES_LABELS[species]?.defaultBreed || 'Não informada',
        size,
        tutor_name: tutorName.trim() || 'Não informado',
        tutor_phone: tutorPhone.trim() || '',
        visits_per_month: Math.max(1, visitsPerMonth),
        services,
        total_spent: totalSpent,
        notes: notes.trim(),
        avatar_color: avatarColor,
        created_at: editingPet?.created_at,
      };

      await onSave(petPayload);
      onClose();
    } catch (err) {
      console.error('Erro ao salvar pet:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-md overflow-y-auto">
      <div className="bg-white/85 backdrop-blur-2xl rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border border-white/90 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-auto">
        
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-white/60 bg-gradient-to-r from-amber-500/90 via-orange-500/90 to-amber-600/90 backdrop-blur-md text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl border border-white/40 shadow-xs">
              {SPECIES_LABELS[species]?.icon || '🐾'}
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {editingPet ? `Editar Pet: ${editingPet.name}` : 'Cadastrar Novo Animal'}
              </h2>
              <p className="text-xs text-amber-100">
                Preencha os dados do animal, visitas mensais, serviços e valores
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/20 transition-all active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-6">
          
          {/* SEÇÃO 1: DADOS DO ANIMAL */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200/60">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-900 text-xs font-extrabold flex items-center justify-center border border-amber-300/60">1</span>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Dados do Animal & Tutor
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nome do Animal */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nome do Animal <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Thor, Mel, Pipoca, Bob..."
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className={`w-full px-3.5 py-2.5 bg-white/70 backdrop-blur-xs border rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all shadow-2xs ${
                    errors.name ? 'border-rose-400 bg-rose-50/60' : 'border-slate-200/90'
                  }`}
                />
                {errors.name && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">{errors.name}</p>
                )}
              </div>

              {/* Espécie */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Espécie
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {(Object.keys(SPECIES_LABELS) as PetSpecies[]).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => {
                        setSpecies(sp);
                        if (!breed) {
                          setBreed(SPECIES_LABELS[sp].defaultBreed);
                        }
                      }}
                      className={`py-2 px-1 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all active:scale-95 ${
                        species === sp
                          ? 'bg-amber-500/20 border-amber-500 text-amber-950 ring-2 ring-amber-400/50 shadow-xs'
                          : 'bg-white/60 backdrop-blur-xs border-white/80 text-slate-700 hover:bg-white shadow-2xs'
                      }`}
                    >
                      <span className="text-lg">{SPECIES_LABELS[sp].icon}</span>
                      <span className="truncate text-[10px]">{SPECIES_LABELS[sp].label.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Raça */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Raça
                </label>
                <input
                  type="text"
                  placeholder="Ex: Golden Retriever, Shih Tzu, SRD..."
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 backdrop-blur-xs border border-slate-200/90 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all shadow-2xs"
                />
              </div>

              {/* Porte */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Porte do Animal
                </label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value as PetSize)}
                  className="w-full px-3.5 py-2.5 bg-white/70 backdrop-blur-xs border border-slate-200/90 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all font-medium text-slate-800 shadow-2xs"
                >
                  <option value="small">{SIZE_LABELS.small}</option>
                  <option value="medium">{SIZE_LABELS.medium}</option>
                  <option value="large">{SIZE_LABELS.large}</option>
                  <option value="giant">{SIZE_LABELS.giant}</option>
                </select>
              </div>

              {/* Nome do Tutor */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nome do Tutor / Responsável
                </label>
                <input
                  type="text"
                  placeholder="Ex: Mariana Silva"
                  value={tutorName}
                  onChange={(e) => setTutorName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 backdrop-blur-xs border border-slate-200/90 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all shadow-2xs"
                />
              </div>

              {/* Telefone do Tutor */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Telefone / WhatsApp do Tutor
                </label>
                <input
                  type="text"
                  placeholder="Ex: (11) 98765-4321"
                  value={tutorPhone}
                  onChange={(e) => setTutorPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 backdrop-blur-xs border border-slate-200/90 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all shadow-2xs"
                />
              </div>
            </div>
          </div>

          {/* SEÇÃO 2: QUANTIDADE DE VISITAS POR MÊS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-900 text-xs font-extrabold flex items-center justify-center border border-amber-300/60">2</span>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Quantidade de Visitas por Mês
                </h3>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-900 border border-amber-300/60 backdrop-blur-xs">
                Frequência de Atendimento
              </span>
            </div>

            <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 backdrop-blur-md p-4 rounded-2xl border border-amber-300/60 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xs">
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Quantas vezes o animal frequenta o pet shop por mês?
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {visitsPerMonth === 1 && 'Visita avulsa / mensal (1x ao mês)'}
                  {visitsPerMonth === 2 && 'Quinzenal (2x ao mês)'}
                  {visitsPerMonth === 4 && 'Semanal / Plano Padrão (4x ao mês)'}
                  {visitsPerMonth === 8 && 'Plano VIP / 2x por semana (8x ao mês)'}
                  {visitsPerMonth > 8 && `Alta Frequência (${visitsPerMonth} visitas ao mês)`}
                  {visitsPerMonth === 3 && '3 visitas ao mês'}
                  {visitsPerMonth > 4 && visitsPerMonth < 8 && `${visitsPerMonth} visitas ao mês`}
                </p>
              </div>

              {/* Botões de atalho rápido */}
              <div className="flex items-center gap-2">
                {[1, 2, 4, 8].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVisitsPerMonth(v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                      visitsPerMonth === v
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25 border border-white/40'
                        : 'bg-white/80 backdrop-blur-xs border border-white/90 text-amber-950 hover:bg-white shadow-2xs'
                    }`}
                  >
                    {v}x / mês
                  </button>
                ))}

                {/* Input numérico fino */}
                <div className="flex items-center border border-white/90 rounded-xl overflow-hidden bg-white/80 backdrop-blur-xs shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setVisitsPerMonth((prev) => Math.max(1, prev - 1))}
                    className="px-2.5 py-1 text-slate-600 hover:bg-white text-sm font-bold transition-colors"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={visitsPerMonth}
                    onChange={(e) => setVisitsPerMonth(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-12 text-center text-xs font-bold text-slate-800 focus:outline-hidden py-1 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setVisitsPerMonth((prev) => prev + 1)}
                    className="px-2.5 py-1 text-slate-600 hover:bg-white text-sm font-bold transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SEÇÃO 3: SERVIÇOS UTILIZADOS E PREÇOS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-900 text-xs font-extrabold flex items-center justify-center border border-amber-300/60">3</span>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Serviços Utilizados e Preço de Cada Serviço
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-600">
                {services.length} {services.length === 1 ? 'serviço' : 'serviços'} adicionados
              </span>
            </div>

            {/* Catálogo de serviços rápidos */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Clique para adicionar serviços rápidos:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DEFAULT_SERVICES.map((srv) => {
                  const isAdded = services.some((s) => s.name === srv.name);
                  return (
                    <button
                      key={srv.name}
                      type="button"
                      onClick={() => handleAddDefaultService(srv)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 active:scale-95 ${
                        isAdded
                          ? 'bg-amber-500/20 border-amber-400/80 text-amber-950 shadow-2xs'
                          : 'bg-white/60 backdrop-blur-xs border-white/80 text-slate-700 hover:bg-white shadow-2xs'
                      }`}
                    >
                      <span>{srv.name}</span>
                      <span className="text-[11px] font-bold text-emerald-700">
                        {formatCurrency(srv.price)}
                      </span>
                      <Plus className="w-3 h-3 text-slate-400" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Adicionar serviço personalizado */}
            <div className="bg-white/60 backdrop-blur-xs p-3.5 rounded-2xl border border-white/80 shadow-2xs">
              <p className="text-xs font-bold text-slate-800 mb-2">
                + Adicionar Outro Serviço Personalizado
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Nome do serviço (ex: Penteado Especial)"
                  value={customServiceName}
                  onChange={(e) => setCustomServiceName(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white/80 border border-slate-200/80 rounded-xl text-xs focus:ring-2 focus:ring-amber-500/40"
                />
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <span className="absolute left-2.5 top-2 text-xs font-semibold text-slate-400">R$</span>
                    <input
                      type="text"
                      placeholder="Preço (ex: 45,00)"
                      value={customServicePrice}
                      onChange={(e) => setCustomServicePrice(e.target.value)}
                      className="w-28 pl-8 pr-2 py-2 bg-white/80 border border-slate-200/80 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-amber-500/40"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCustomService}
                    disabled={!customServiceName.trim()}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-1 shrink-0 shadow-2xs active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar
                  </button>
                </div>
              </div>
            </div>

            {/* Tabela de Serviços Adicionados */}
            {errors.services && (
              <p className="text-xs text-rose-600 font-semibold bg-rose-50/80 backdrop-blur-xs p-2.5 rounded-xl border border-rose-300/80">
                {errors.services}
              </p>
            )}

            <div className="border border-white/80 rounded-2xl overflow-hidden shadow-2xs bg-white/50 backdrop-blur-xs">
              <div className="bg-white/80 backdrop-blur-xs px-4 py-2.5 text-xs font-bold text-slate-700 uppercase tracking-wider grid grid-cols-12 gap-2 items-center border-b border-white/60">
                <span className="col-span-5">Serviço Realizado</span>
                <span className="col-span-3 text-right">Preço Unitário</span>
                <span className="col-span-2 text-center">Qtd</span>
                <span className="col-span-2 text-right">Subtotal</span>
              </div>

              {services.length === 0 ? (
                <div className="p-8 text-center bg-transparent text-slate-400 text-xs">
                  Nenhum serviço adicionado ainda. Selecione um serviço acima para compor a ficha.
                </div>
              ) : (
                <div className="divide-y divide-white/60 bg-transparent">
                  {services.map((srv, idx) => {
                    const subtotal = (Number(srv.price) || 0) * (Number(srv.quantity) || 1);
                    return (
                      <div
                        key={srv.id || idx}
                        className="px-4 py-3 grid grid-cols-12 gap-2 items-center hover:bg-white/60 transition-colors"
                      >
                        {/* Nome do Serviço */}
                        <div className="col-span-5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRemoveService(idx)}
                            className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                            title="Remover serviço"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="text"
                            value={srv.name}
                            onChange={(e) => handleUpdateServiceItem(idx, 'name', e.target.value)}
                            className="text-xs font-semibold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-amber-500 focus:outline-hidden w-full"
                          />
                        </div>

                        {/* Preço Unitário (Editável) */}
                        <div className="col-span-3 text-right flex items-center justify-end gap-1">
                          <span className="text-xs text-slate-400 font-medium">R$</span>
                          <input
                            type="number"
                            step="0.50"
                            min="0"
                            value={srv.price}
                            onChange={(e) => handleUpdateServiceItem(idx, 'price', e.target.value)}
                            className="w-20 px-2 py-1 text-right text-xs font-bold text-slate-900 border border-white/80 rounded-xl focus:ring-2 focus:ring-amber-500/40 bg-white/80 shadow-2xs"
                          />
                        </div>

                        {/* Quantidade (Vezes no mês) */}
                        <div className="col-span-2 flex items-center justify-center gap-1">
                          <input
                            type="number"
                            min="1"
                            max="50"
                            value={srv.quantity}
                            onChange={(e) => handleUpdateServiceItem(idx, 'quantity', e.target.value)}
                            className="w-14 px-1.5 py-1 text-center text-xs font-bold text-slate-800 border border-white/80 rounded-xl focus:ring-2 focus:ring-amber-500/40 bg-white/80 shadow-2xs"
                          />
                          <span className="text-[10px] text-slate-400 font-semibold">x</span>
                        </div>

                        {/* Subtotal */}
                        <div className="col-span-2 text-right font-bold text-xs text-emerald-700">
                          {formatCurrency(subtotal)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* SEÇÃO 4: RESUMO DO TOTAL GASTO */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200/60">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-900 text-xs font-extrabold flex items-center justify-center border border-amber-300/60">4</span>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Valor Total Gasto
              </h3>
            </div>

            <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl text-white p-5 rounded-2xl shadow-lg border border-slate-700/50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold flex items-center gap-1.5 justify-center sm:justify-start">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  Total Calculado dos Serviços
                </span>
                <p className="text-xs text-slate-300">
                  {services.length} {services.length === 1 ? 'item' : 'itens'} adicionados • Frequência: {visitsPerMonth} {visitsPerMonth === 1 ? 'visita' : 'visitas'}/mês
                </p>
                {visitsPerMonth > 0 && totalSpent > 0 && (
                  <p className="text-[11px] text-emerald-300 font-medium">
                    Média por visita: {formatCurrency(totalSpent / visitsPerMonth)}
                  </p>
                )}
              </div>

              <div className="text-center sm:text-right bg-white/10 px-5 py-3 rounded-2xl border border-white/15 backdrop-blur-md">
                <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider block">
                  Valor Total Gasto
                </span>
                <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {formatCurrency(totalSpent)}
                </span>
              </div>
            </div>
          </div>

          {/* SEÇÃO 5: OBSERVAÇÕES E COR */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Observações Especiais do Animal (Alergias, Temperamento, Cuidados)
            </label>
            <textarea
              rows={2}
              placeholder="Ex: Cão alérgico a perfume, usar xampu neutro. Não gosta de secador no rosto."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white/70 backdrop-blur-xs border border-slate-200/90 rounded-xl text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-amber-500/40 transition-all placeholder:text-slate-400 shadow-2xs"
            />

            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-slate-600">Cor do Avatar:</span>
              <div className="flex items-center gap-1.5">
                {AVATAR_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAvatarColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full transition-transform flex items-center justify-center border border-white/60 shadow-xs ${
                      avatarColor === c ? 'scale-125 ring-2 ring-slate-800 ring-offset-2' : 'hover:scale-110'
                    }`}
                  >
                    {avatarColor === c && <Check className="w-3 h-3 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-white/60 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-white/70 backdrop-blur-xs border border-slate-200 text-slate-700 font-semibold text-sm rounded-xl hover:bg-white transition-all shadow-2xs"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-amber-500/25 flex items-center gap-2 active:scale-95"
            >
              {saving ? (
                <>Salvando dados...</>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {editingPet ? 'Salvar Alterações' : 'Concluir Cadastro do Pet'}
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
