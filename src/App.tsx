import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { StatsOverview } from './components/StatsOverview';
import { FilterBar } from './components/FilterBar';
import { PetCard } from './components/PetCard';
import { PetTableView } from './components/PetTableView';
import { PetModal } from './components/PetModal';
import { PetDetailsModal } from './components/PetDetailsModal';
import { SupabaseSetupModal } from './components/SupabaseSetupModal';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { Pet, PetFilterOptions } from './types/pet';
import {
  fetchPetsList,
  savePetRecord,
  deletePetRecord,
  testSupabaseConnection,
} from './lib/supabase';
import { SAMPLE_PETS } from './lib/constants';
import { Plus, Database, Sparkles, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

export default function App() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isConnectedToSupabase, setIsConnectedToSupabase] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Modais
  const [isPetModalOpen, setIsPetModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedPetForDetails, setSelectedPetForDetails] = useState<Pet | null>(null);

  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  const [petToDelete, setPetToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filtros e Visualização
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [filters, setFilters] = useState<PetFilterOptions>({
    searchTerm: '',
    species: 'all',
    serviceQuery: '',
    sortBy: 'recent',
  });

  // Mostrar Toast temporário
  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Carregar dados e testar conexão
  const loadData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      // 1. Checar conexão com Supabase
      const conn = await testSupabaseConnection();
      setIsConnectedToSupabase(conn.success);

      // 2. Buscar lista de pets
      const result = await fetchPetsList();
      setPets(result.pets);

      if (isManualRefresh) {
        showToast(
          result.source === 'supabase'
            ? 'Dados atualizados diretamente do Supabase!'
            : 'Dados atualizados do armazenamento local.',
          'info'
        );
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      showToast('Falha ao atualizar dados.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Salvar ou Editar Pet
  const handleSavePet = async (petData: Pet) => {
    const isNew = !editingPet;
    const res = await savePetRecord(petData);
    
    // Atualizar estado local
    setPets((prev) => {
      const idx = prev.findIndex((p) => p.id === petData.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = res.pet;
        return next;
      }
      return [res.pet, ...prev];
    });

    if (res.source === 'supabase') {
      showToast(`Animal "${petData.name}" ${isNew ? 'cadastrado' : 'atualizado'} no Supabase com sucesso!`, 'success');
    } else {
      showToast(`Animal "${petData.name}" ${isNew ? 'cadastrado' : 'atualizado'} com sucesso! (Salvo localmente)`, 'success');
    }
  };

  // Abrir modal de edição
  const handleEditPet = (pet: Pet) => {
    setEditingPet(pet);
    setIsPetModalOpen(true);
  };

  // Abrir modal de criação
  const handleOpenNewModal = () => {
    setEditingPet(null);
    setIsPetModalOpen(true);
  };

  // Abrir modal de detalhes
  const handleViewDetails = (pet: Pet) => {
    setSelectedPetForDetails(pet);
    setIsDetailsModalOpen(true);
  };

  // Solicitar exclusão
  const handleDeleteRequest = (id: string, name: string) => {
    setPetToDelete({ id, name });
  };

  // Confirmar exclusão
  const handleConfirmDelete = async () => {
    if (!petToDelete) return;
    setIsDeleting(true);
    try {
      await deletePetRecord(petToDelete.id);
      setPets((prev) => prev.filter((p) => p.id !== petToDelete.id));
      showToast(`Animal "${petToDelete.name}" removido com sucesso.`, 'info');
      setPetToDelete(null);
    } catch (err) {
      console.error('Erro ao excluir:', err);
      showToast('Erro ao remover o animal.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Restaurar dados de exemplo se a lista estiver vazia
  const handleRestoreSampleData = async () => {
    setPets(SAMPLE_PETS);
    localStorage.setItem('petshop_pets_data_v1', JSON.stringify(SAMPLE_PETS));
    showToast('Dados de exemplo restaurados com sucesso!', 'info');
  };

  // Filtragem e Ordenação em tempo real
  const filteredPets = useMemo(() => {
    let result = [...pets];

    // 1. Busca por termo (nome, tutor, raça)
    if (filters.searchTerm.trim()) {
      const term = filters.searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          (p.tutor_name && p.tutor_name.toLowerCase().includes(term)) ||
          (p.breed && p.breed.toLowerCase().includes(term)) ||
          p.services.some((s) => s.name.toLowerCase().includes(term))
      );
    }

    // 2. Filtro de Espécie
    if (filters.species !== 'all') {
      result = result.filter((p) => p.species === filters.species);
    }

    // 3. Ordenação
    result.sort((a, b) => {
      if (filters.sortBy === 'total_desc') {
        return (Number(b.total_spent) || 0) - (Number(a.total_spent) || 0);
      }
      if (filters.sortBy === 'total_asc') {
        return (Number(a.total_spent) || 0) - (Number(b.total_spent) || 0);
      }
      if (filters.sortBy === 'visits_desc') {
        return (Number(b.visits_per_month) || 0) - (Number(a.visits_per_month) || 0);
      }
      if (filters.sortBy === 'name_asc') {
        return a.name.localeCompare(b.name, 'pt-BR');
      }
      if (filters.sortBy === 'name_desc') {
        return b.name.localeCompare(a.name, 'pt-BR');
      }
      // recent
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateB - dateA;
    });

    return result;
  }, [pets, filters]);

  return (
    <div className="min-h-screen bg-[#f0f4f8] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] antialiased relative selection:bg-amber-200 selection:text-amber-900">
      {/* Elementos Ambientais de Fundo (Frosted Glass Glow Orbs) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-32 -left-20 w-[28rem] h-[28rem] bg-gradient-to-br from-amber-300/35 via-orange-300/25 to-pink-300/15 rounded-full blur-3xl transform -translate-x-10 animate-pulse duration-[8000ms]"></div>
        <div className="absolute top-1/4 -right-24 w-[32rem] h-[32rem] bg-gradient-to-bl from-blue-300/30 via-sky-200/25 to-emerald-200/20 rounded-full blur-3xl"></div>
        <div className="absolute top-2/3 left-1/4 w-[36rem] h-[36rem] bg-gradient-to-tr from-amber-200/25 via-rose-200/20 to-indigo-200/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 right-1/4 w-[30rem] h-[30rem] bg-gradient-to-tl from-emerald-300/20 via-teal-200/15 to-transparent rounded-full blur-3xl"></div>
      </div>
      
      {/* Barra de Navegação Superior */}
      <Navbar
        onOpenNewPetModal={handleOpenNewModal}
        onRefresh={() => loadData(true)}
        isRefreshing={refreshing}
        pets={pets}
      />

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Dashboard de Estatísticas Rápidas */}
        <StatsOverview pets={pets} />

        {/* Barra de Filtros e Busca */}
        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          totalFilteredCount={filteredPets.length}
        />

        {/* Lista de Pets (Cards ou Tabela) */}
        {loading ? (
          <div className="p-16 text-center bg-white/40 backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">Carregando animais cadastrados...</p>
          </div>
        ) : filteredPets.length === 0 ? (
          <div className="bg-white/65 backdrop-blur-xl rounded-2xl border border-white/80 p-12 text-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-400/20 to-orange-400/20 text-amber-600 flex items-center justify-center text-3xl mx-auto mb-4 border border-amber-200/60 shadow-xs">
              🐾
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Nenhum animal encontrado
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto mb-6">
              {filters.searchTerm || filters.species !== 'all'
                ? 'Nenhum resultado corresponde aos filtros selecionados. Tente limpar a busca.'
                : 'Você ainda não cadastrou nenhum animal no seu pet shop.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleOpenNewModal}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-amber-500/25 flex items-center gap-1.5 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                Cadastrar Primeiro Pet
              </button>
              {pets.length === 0 && (
                <button
                  onClick={handleRestoreSampleData}
                  className="px-4 py-2.5 bg-white/80 backdrop-blur-sm border border-white text-slate-700 hover:bg-white font-semibold text-xs rounded-xl transition-all shadow-xs"
                >
                  Restaurar Exemplos Prontos
                </button>
              )}
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPets.map((pet) => (
              <PetCard
                key={pet.id}
                pet={pet}
                onEdit={handleEditPet}
                onDelete={handleDeleteRequest}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        ) : (
          <PetTableView
            pets={filteredPets}
            onEdit={handleEditPet}
            onDelete={handleDeleteRequest}
            onViewDetails={handleViewDetails}
          />
        )}

      </main>

      {/* Footer Simples & Elegante (Frosted Glass) */}
      <footer className="bg-white/45 backdrop-blur-xl border-t border-white/60 mt-12 py-5 text-center text-xs text-slate-600">
        <p className="font-semibold text-slate-800">
          Pet Shop Gestão • Cadastro de Animais, Visitas Mensais e Controle Financeiro de Serviços
        </p>
        <p className="text-[11px] text-slate-500 mt-1">
          Integrado ao Supabase PostgreSQL • Dados persistidos com segurança
        </p>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-2xl border flex items-center gap-2.5 text-xs font-semibold backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-200 ${
            toastMessage.type === 'success'
              ? 'bg-emerald-600/90 text-white border-emerald-500/50 shadow-emerald-900/20'
              : toastMessage.type === 'error'
              ? 'bg-rose-600/90 text-white border-rose-500/50 shadow-rose-900/20'
              : 'bg-slate-900/90 text-white border-slate-800/50 shadow-black/20'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-200" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-200" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Modais do Sistema */}
      <PetModal
        isOpen={isPetModalOpen}
        onClose={() => setIsPetModalOpen(false)}
        onSave={handleSavePet}
        editingPet={editingPet}
      />

      <PetDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        pet={selectedPetForDetails}
        onEdit={handleEditPet}
      />

      <SupabaseSetupModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConnectionChange={() => loadData(true)}
        isConnected={isConnectedToSupabase}
      />

      <DeleteConfirmationModal
        isOpen={!!petToDelete}
        petName={petToDelete?.name || ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPetToDelete(null)}
        isDeleting={isDeleting}
      />

    </div>
  );
}
