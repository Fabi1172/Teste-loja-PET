import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Pet, SupabaseConfig } from '../types/pet';
import { SAMPLE_PETS } from './constants';

const LOCAL_STORAGE_KEY = 'petshop_pets_data_v1';
const SUPABASE_CREDS_KEY = 'petshop_supabase_creds_v1';

// Recuperar credenciais do ambiente ou localStorage
export function getSupabaseCredentials(): { url: string; anonKey: string; isCustom: boolean } {
  // 1. Tentar ler do localStorage (definido pelo usuário na UI)
  try {
    const saved = localStorage.getItem(SUPABASE_CREDS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim(), isCustom: true };
      }
    }
  } catch (e) {
    console.warn('Erro ao ler credenciais do localStorage', e);
  }

  // 2. Tentar ler do ambiente (.env)
  const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

  return {
    url: envUrl,
    anonKey: envKey,
    isCustom: false,
  };
}

let supabaseInstance: SupabaseClient | null = null;
let lastUsedUrl = '';
let lastUsedKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseCredentials();

  if (!url || !anonKey || !url.startsWith('http')) {
    supabaseInstance = null;
    return null;
  }

  if (supabaseInstance && url === lastUsedUrl && anonKey === lastUsedKey) {
    return supabaseInstance;
  }

  try {
    supabaseInstance = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    lastUsedUrl = url;
    lastUsedKey = anonKey;
    return supabaseInstance;
  } catch (error) {
    console.error('Falha ao inicializar cliente Supabase:', error);
    supabaseInstance = null;
    return null;
  }
}

// Salvar credenciais personalizadas
export function saveSupabaseCredentials(url: string, anonKey: string): boolean {
  try {
    const trimmedUrl = url.trim();
    const trimmedKey = anonKey.trim();

    if (!trimmedUrl && !trimmedKey) {
      localStorage.removeItem(SUPABASE_CREDS_KEY);
      supabaseInstance = null;
      return true;
    }

    localStorage.setItem(
      SUPABASE_CREDS_KEY,
      JSON.stringify({ url: trimmedUrl, anonKey: trimmedKey })
    );
    supabaseInstance = null; // forçar reinicialização
    return true;
  } catch (e) {
    console.error('Erro ao salvar credenciais:', e);
    return false;
  }
}

// Testar conexão com o Supabase
export async function testSupabaseConnection(): Promise<{
  success: boolean;
  message: string;
  count?: number;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      success: false,
      message: 'Credenciais do Supabase não configuradas (URL ou Anon Key ausentes).',
    };
  }

  try {
    const { data, error, count } = await client
      .from('pets')
      .select('*', { count: 'exact', head: true });

    if (error) {
      // Verificar se o erro é de tabela inexistente
      if (error.code === '42P01' || error.message.includes('relation "pets" does not exist') || error.message.includes('does not exist')) {
        return {
          success: false,
          message: 'Conectado ao Supabase, mas a tabela "pets" ainda não foi criada. Copie o script SQL e execute no SQL Editor.',
        };
      }
      return {
        success: false,
        message: `Erro do Supabase: ${error.message} (Código: ${error.code || 'desconhecido'})`,
      };
    }

    return {
      success: true,
      message: 'Conexão com o Supabase estabelecida com sucesso!',
      count: count ?? data?.length ?? 0,
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Falha na conexão: ${err.message || 'Erro de rede ou URL inválida'}`,
    };
  }
}

// Fallback Local Storage Helpers
function getLocalPets(): Pet[] {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!data) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SAMPLE_PETS));
      return SAMPLE_PETS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Erro ao ler pets locais:', e);
    return SAMPLE_PETS;
  }
}

function saveLocalPets(pets: Pet[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(pets));
  } catch (e) {
    console.error('Erro ao salvar pets locais:', e);
  }
}

// CRUD Operations
export async function fetchPetsList(): Promise<{ pets: Pet[]; source: 'supabase' | 'local'; error?: string }> {
  const client = getSupabaseClient();

  if (client) {
    try {
      const { data, error } = await client
        .from('pets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Erro ao consultar Supabase, usando dados locais:', error.message);
        return { pets: getLocalPets(), source: 'local', error: error.message };
      }

      if (data) {
        // Mapear dados para garantir integridade
        const formattedPets: Pet[] = data.map((item: any) => ({
          id: String(item.id),
          name: item.name || 'Sem nome',
          species: item.species || 'dog',
          breed: item.breed || '',
          size: item.size || 'medium',
          tutor_name: item.tutor_name || '',
          tutor_phone: item.tutor_phone || '',
          visits_per_month: Number(item.visits_per_month) || 1,
          services: Array.isArray(item.services) ? item.services : [],
          total_spent: Number(item.total_spent) || 0,
          notes: item.notes || '',
          avatar_color: item.avatar_color || '#3b82f6',
          created_at: item.created_at || new Date().toISOString(),
          updated_at: item.updated_at || new Date().toISOString(),
        }));

        // Manter cópia local em sincronia
        saveLocalPets(formattedPets);
        return { pets: formattedPets, source: 'supabase' };
      }
    } catch (err: any) {
      console.warn('Exceção ao buscar do Supabase:', err);
      return { pets: getLocalPets(), source: 'local', error: err.message };
    }
  }

  // Sem Supabase configurado -> usar Local Storage
  return { pets: getLocalPets(), source: 'local' };
}

export async function savePetRecord(pet: Pet): Promise<{ success: boolean; pet: Pet; source: 'supabase' | 'local'; error?: string }> {
  const client = getSupabaseClient();
  const now = new Date().toISOString();
  const updatedPet: Pet = {
    ...pet,
    updated_at: now,
    created_at: pet.created_at || now,
  };

  // 1. Sempre salvar no storage local primeiro para garantir rapidez e offline-first
  const localPets = getLocalPets();
  const existingIdx = localPets.findIndex((p) => p.id === pet.id);
  if (existingIdx >= 0) {
    localPets[existingIdx] = updatedPet;
  } else {
    localPets.unshift(updatedPet);
  }
  saveLocalPets(localPets);

  // 2. Se cliente Supabase estiver ativo, tentar persistir na nuvem
  if (client) {
    try {
      const payload = {
        id: updatedPet.id,
        name: updatedPet.name,
        species: updatedPet.species,
        breed: updatedPet.breed,
        size: updatedPet.size,
        tutor_name: updatedPet.tutor_name,
        tutor_phone: updatedPet.tutor_phone,
        visits_per_month: updatedPet.visits_per_month,
        services: updatedPet.services,
        total_spent: updatedPet.total_spent,
        notes: updatedPet.notes,
        avatar_color: updatedPet.avatar_color,
        created_at: updatedPet.created_at,
        updated_at: updatedPet.updated_at,
      };

      const { data, error } = await client
        .from('pets')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        console.error('Erro ao salvar no Supabase:', error);
        return {
          success: true,
          pet: updatedPet,
          source: 'local',
          error: `Salvo localmente. Erro no Supabase: ${error.message}`,
        };
      }

      return { success: true, pet: updatedPet, source: 'supabase' };
    } catch (err: any) {
      console.error('Falha de rede ao salvar no Supabase:', err);
      return {
        success: true,
        pet: updatedPet,
        source: 'local',
        error: `Salvo localmente. Falha no Supabase: ${err.message}`,
      };
    }
  }

  return { success: true, pet: updatedPet, source: 'local' };
}

export async function deletePetRecord(petId: string): Promise<{ success: boolean; source: 'supabase' | 'local'; error?: string }> {
  // 1. Remover do local storage
  const localPets = getLocalPets().filter((p) => p.id !== petId);
  saveLocalPets(localPets);

  // 2. Remover do Supabase se conectado
  const client = getSupabaseClient();
  if (client) {
    try {
      const { error } = await client.from('pets').delete().eq('id', petId);
      if (error) {
        return { success: true, source: 'local', error: error.message };
      }
      return { success: true, source: 'supabase' };
    } catch (err: any) {
      return { success: true, source: 'local', error: err.message };
    }
  }

  return { success: true, source: 'local' };
}

// Sincronizar todos os dados locais para o Supabase
export async function syncAllLocalToSupabase(): Promise<{ success: boolean; count: number; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, count: 0, error: 'Supabase não configurado.' };
  }

  try {
    const localPets = getLocalPets();
    if (localPets.length === 0) {
      return { success: true, count: 0 };
    }

    const { error } = await client.from('pets').upsert(localPets, { onConflict: 'id' });
    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    return { success: true, count: localPets.length };
  } catch (err: any) {
    return { success: false, count: 0, error: err.message };
  }
}
