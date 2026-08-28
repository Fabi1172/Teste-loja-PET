import { Pet, PetServiceItem } from '../types/pet';

export const DEFAULT_SERVICES: Omit<PetServiceItem, 'id' | 'quantity'>[] = [
  { name: 'Banho Tradicional', price: 55.0, category: 'hygiene' },
  { name: 'Tosa Higiênica', price: 40.0, category: 'grooming' },
  { name: 'Tosa Completa / Na Tesoura', price: 85.0, category: 'grooming' },
  { name: 'Hidratação de Pelagem', price: 35.0, category: 'hygiene' },
  { name: 'Corte de Unhas', price: 20.0, category: 'grooming' },
  { name: 'Limpeza de Ouvidos', price: 15.0, category: 'hygiene' },
  { name: 'Escovação de Dentes', price: 25.0, category: 'hygiene' },
  { name: 'Consulta Veterinária', price: 130.0, category: 'medical' },
  { name: 'Aplicação de Antipulgas', price: 45.0, category: 'medical' },
  { name: 'Vacinação / Vermifugação', price: 75.0, category: 'medical' },
  { name: 'Diária Day Care / Hotelzinho', price: 70.0, category: 'stay' },
  { name: 'Táxi Pet (Leva e Traz)', price: 30.0, category: 'transport' },
];

export const SPECIES_LABELS: Record<string, { label: string; icon: string; defaultBreed: string }> = {
  dog: { label: 'Cachorro', icon: '🐕', defaultBreed: 'Vira-lata (SRD)' },
  cat: { label: 'Gato', icon: '🐈', defaultBreed: 'Siamês' },
  bird: { label: 'Ave / Pássaro', icon: '🦜', defaultBreed: 'Calopsita' },
  rodent: { label: 'Roedor / Coelho', icon: '🐇', defaultBreed: 'Coelho Anão' },
  other: { label: 'Outro Animal', icon: '🐾', defaultBreed: 'Outro' },
};

export const SIZE_LABELS: Record<string, string> = {
  small: 'Porte Pequeno (até 10kg)',
  medium: 'Porte Médio (10kg a 25kg)',
  large: 'Porte Grande (25kg a 45kg)',
  giant: 'Porte Gigante (acima de 45kg)',
};

export const SAMPLE_PETS: Pet[] = [
  {
    id: 'sample-1',
    name: 'Thor',
    species: 'dog',
    breed: 'Golden Retriever',
    size: 'large',
    tutor_name: 'Mariana Silva',
    tutor_phone: '(11) 98765-4321',
    visits_per_month: 4,
    services: [
      { id: 'srv-1', name: 'Banho Tradicional', price: 65.0, quantity: 4, category: 'hygiene' },
      { id: 'srv-2', name: 'Hidratação de Pelagem', price: 35.0, quantity: 2, category: 'hygiene' },
      { id: 'srv-3', name: 'Tosa Higiênica', price: 40.0, quantity: 1, category: 'grooming' },
      { id: 'srv-4', name: 'Táxi Pet (Leva e Traz)', price: 30.0, quantity: 4, category: 'transport' },
    ],
    total_spent: 490.0, // (65*4) + (35*2) + (40*1) + (30*4) = 260 + 70 + 40 + 120 = 490
    notes: 'Muito dócil, adora petisco de frango. Cuidado com água no ouvido direito.',
    avatar_color: '#f59e0b',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
  {
    id: 'sample-2',
    name: 'Mia',
    species: 'cat',
    breed: 'Persa',
    size: 'small',
    tutor_name: 'Carlos Alberto Mendes',
    tutor_phone: '(21) 99123-4567',
    visits_per_month: 2,
    services: [
      { id: 'srv-5', name: 'Banho Tradicional', price: 60.0, quantity: 2, category: 'hygiene' },
      { id: 'srv-6', name: 'Tosa na Tesoura', price: 75.0, quantity: 1, category: 'grooming' },
      { id: 'srv-7', name: 'Corte de Unhas', price: 20.0, quantity: 2, category: 'grooming' },
    ],
    total_spent: 235.0, // (60*2) + (75*1) + (20*2) = 120 + 75 + 40 = 235
    notes: 'Tímida com barulho de secador. Usar secagem silenciosa e toalha morna.',
    avatar_color: '#ec4899',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    id: 'sample-3',
    name: 'Pipoca',
    species: 'dog',
    breed: 'Shih Tzu',
    size: 'small',
    tutor_name: 'Juliana Paes Ferreira',
    tutor_phone: '(31) 97654-3210',
    visits_per_month: 3,
    services: [
      { id: 'srv-8', name: 'Banho Tradicional', price: 50.0, quantity: 3, category: 'hygiene' },
      { id: 'srv-9', name: 'Tosa Higiênica', price: 35.0, quantity: 2, category: 'grooming' },
      { id: 'srv-10', name: 'Escovação de Dentes', price: 25.0, quantity: 3, category: 'hygiene' },
      { id: 'srv-11', name: 'Consulta Veterinária', price: 130.0, quantity: 1, category: 'medical' },
    ],
    total_spent: 425.0, // (50*3) + (35*2) + (25*3) + (130*1) = 150 + 70 + 75 + 130 = 425
    notes: 'Alergia a perfume forte. Utilizar xampu neutro hipoalergênico.',
    avatar_color: '#3b82f6',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
  },
  {
    id: 'sample-4',
    name: 'Billy',
    species: 'dog',
    breed: 'Bulldog Francês',
    size: 'small',
    tutor_name: 'Rodrigo Santoro',
    tutor_phone: '(41) 98888-7777',
    visits_per_month: 2,
    services: [
      { id: 'srv-12', name: 'Banho Tradicional', price: 55.0, quantity: 2, category: 'hygiene' },
      { id: 'srv-13', name: 'Limpeza de Ouvidos', price: 15.0, quantity: 2, category: 'hygiene' },
      { id: 'srv-14', name: 'Aplicação de Antipulgas', price: 45.0, quantity: 1, category: 'medical' },
    ],
    total_spent: 185.0, // (55*2) + (15*2) + 45 = 110 + 30 + 45 = 185
    notes: 'Respiração curta (braquicefálico), evitar calor excessivo na secagem.',
    avatar_color: '#10b981',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
  },
];

export const SUPABASE_SQL_SCHEMA = `-- ==========================================================
-- 🐾 SCRIPT SQL COMPLETO: BANCO DE DADOS & POLÍTICAS DE STORAGE
-- Execute este script no "SQL Editor" do seu painel Supabase
-- ==========================================================

-- 1. CRIAR TABELA DE ANIMAIS (PETS)
CREATE TABLE IF NOT EXISTS public.pets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  species TEXT NOT NULL DEFAULT 'dog',
  breed TEXT,
  size TEXT DEFAULT 'medium',
  tutor_name TEXT,
  tutor_phone TEXT,
  visits_per_month INTEGER NOT NULL DEFAULT 1,
  services JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_spent NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  notes TEXT,
  avatar_color TEXT DEFAULT '#f59e0b',
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. HABILITAR ROW LEVEL SECURITY (RLS) NA TABELA PETS
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

-- 3. POLÍTICAS DE SEGURANÇA (RLS) PARA A TABELA PETS
-- Política de Leitura (SELECT)
DROP POLICY IF EXISTS "Permitir leitura pública de pets" ON public.pets;
CREATE POLICY "Permitir leitura pública de pets"
ON public.pets FOR SELECT
TO public, anon, authenticated
USING (true);

-- Política de Inserção (INSERT)
DROP POLICY IF EXISTS "Permitir inserção de pets" ON public.pets;
CREATE POLICY "Permitir inserção de pets"
ON public.pets FOR INSERT
TO public, anon, authenticated
WITH CHECK (true);

-- Política de Atualização (UPDATE)
DROP POLICY IF EXISTS "Permitir atualização de pets" ON public.pets;
CREATE POLICY "Permitir atualização de pets"
ON public.pets FOR UPDATE
TO public, anon, authenticated
USING (true)
WITH CHECK (true);

-- Política de Exclusão (DELETE)
DROP POLICY IF EXISTS "Permitir exclusão de pets" ON public.pets;
CREATE POLICY "Permitir exclusão de pets"
ON public.pets FOR DELETE
TO public, anon, authenticated
USING (true);

-- 4. ÍNDICES DE ALTA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_pets_name ON public.pets(name);
CREATE INDEX IF NOT EXISTS idx_pets_tutor ON public.pets(tutor_name);
CREATE INDEX IF NOT EXISTS idx_pets_species ON public.pets(species);
CREATE INDEX IF NOT EXISTS idx_pets_created_at ON public.pets(created_at DESC);

-- 5. FUNÇÃO & TRIGGER PARA ATUALIZAÇÃO AUTOMÁTICA DE updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_updated_at ON public.pets;
CREATE TRIGGER trigger_set_updated_at
BEFORE UPDATE ON public.pets
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- ==========================================================
-- 🗂️ 6. CONFIGURAÇÃO DO BUCKET DE ARMAZENAMENTO (STORAGE)
-- ==========================================================

-- Criar o bucket 'pets-media' caso não exista (público para fotos/documentos)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pets-media',
  'pets-media',
  true,
  10485760, -- limite de 10MB por arquivo
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];

-- ==========================================================
-- 🔒 7. POLÍTICAS DE ACESSO AO STORAGE (storage.objects)
-- ==========================================================

-- Permitir Leitura/Download Público de arquivos do bucket 'pets-media'
DROP POLICY IF EXISTS "Permitir download e visualização pública de arquivos" ON storage.objects;
CREATE POLICY "Permitir download e visualização pública de arquivos"
ON storage.objects FOR SELECT
TO public, anon, authenticated
USING (bucket_id = 'pets-media');

-- Permitir Upload de arquivos no bucket 'pets-media'
DROP POLICY IF EXISTS "Permitir upload de arquivos no pets-media" ON storage.objects;
CREATE POLICY "Permitir upload de arquivos no pets-media"
ON storage.objects FOR INSERT
TO public, anon, authenticated
WITH CHECK (bucket_id = 'pets-media');

-- Permitir Atualização de arquivos no bucket 'pets-media'
DROP POLICY IF EXISTS "Permitir atualização de arquivos no pets-media" ON storage.objects;
CREATE POLICY "Permitir atualização de arquivos no pets-media"
ON storage.objects FOR UPDATE
TO public, anon, authenticated
USING (bucket_id = 'pets-media')
WITH CHECK (bucket_id = 'pets-media');

-- Permitir Exclusão de arquivos no bucket 'pets-media'
DROP POLICY IF EXISTS "Permitir exclusão de arquivos no pets-media" ON storage.objects;
CREATE POLICY "Permitir exclusão de arquivos no pets-media"
ON storage.objects FOR DELETE
TO public, anon, authenticated
USING (bucket_id = 'pets-media');
`;
