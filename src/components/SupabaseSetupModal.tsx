import React, { useState } from 'react';
import { Database, Check, Copy, AlertCircle, RefreshCw, Server, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';
import { SUPABASE_SQL_SCHEMA } from '../lib/constants';
import {
  getSupabaseCredentials,
  saveSupabaseCredentials,
  testSupabaseConnection,
  syncAllLocalToSupabase,
} from '../lib/supabase';

interface SupabaseSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectionChange: () => void;
  isConnected: boolean;
}

export const SupabaseSetupModal: React.FC<SupabaseSetupModalProps> = ({
  isOpen,
  onClose,
  onConnectionChange,
  isConnected,
}) => {
  const currentCreds = getSupabaseCredentials();
  const [url, setUrl] = useState(currentCreds.url);
  const [anonKey, setAnonKey] = useState(currentCreds.anonKey);
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'creds' | 'sql'>('creds');

  if (!isOpen) return null;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveAndTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setTesting(true);
    setTestResult(null);

    // Salvar
    saveSupabaseCredentials(url, anonKey);

    // Testar
    const res = await testSupabaseConnection();
    setTestResult(res);
    setTesting(false);
    onConnectionChange();
  };

  const handleSyncData = async () => {
    setSyncing(true);
    const res = await syncAllLocalToSupabase();
    setSyncing(false);
    if (res.success) {
      setTestResult({
        success: true,
        message: `${res.count} animais sincronizados com o Supabase com sucesso!`,
      });
      onConnectionChange();
    } else {
      setTestResult({
        success: false,
        message: `Falha ao sincronizar: ${res.error}`,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-md">
      <div className="bg-white/85 backdrop-blur-2xl rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border border-white/90 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-white/60 bg-gradient-to-r from-emerald-50/90 via-teal-50/90 to-emerald-100/90 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/25 border border-white/50">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                Conexão com Supabase
                {isConnected ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-900 border border-emerald-300/80 backdrop-blur-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Conectado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-900 border border-amber-300/80 backdrop-blur-xs">
                    Modo Local / Offline
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Configure seu banco de dados PostgreSQL na nuvem do Supabase
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-white/60 transition-all active:scale-95"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/60 bg-white/40 backdrop-blur-xs px-6 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('creds')}
            className={`pb-3 px-4 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'creds'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Server className="w-4 h-4" />
            Credenciais de Acesso
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`pb-3 px-4 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'sql'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Script SQL (Criar Tabela)
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'creds' ? (
            <form onSubmit={handleSaveAndTest} className="space-y-4">
              <div className="bg-white/65 backdrop-blur-xl p-4 rounded-2xl border border-white/80 text-xs text-slate-700 space-y-2 shadow-2xs">
                <p className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Como obter suas credenciais no Supabase:
                </p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Acesse o seu projeto no <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-emerald-700 font-bold underline inline-flex items-center gap-0.5">Supabase Dashboard <ExternalLink className="w-3 h-3" /></a></li>
                  <li>Vá em <strong>Project Settings → API</strong></li>
                  <li>Copie o <strong>Project URL</strong> e a <strong>anon / public key</strong></li>
                  <li>Cole nos campos abaixo e clique em <strong>Testar e Conectar</strong></li>
                </ol>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Project URL do Supabase
                </label>
                <input
                  type="url"
                  placeholder="https://exemplo-id.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/80 backdrop-blur-xs border border-slate-200/90 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all placeholder:text-slate-400 font-mono shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Chave Anônima (anon public key)
                </label>
                <textarea
                  rows={2}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/80 backdrop-blur-xs border border-slate-200/90 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all placeholder:text-slate-400 font-mono shadow-2xs"
                />
              </div>

              {testResult && (
                <div
                  className={`p-3.5 rounded-2xl border backdrop-blur-md flex items-start gap-2.5 text-sm shadow-2xs ${
                    testResult.success
                      ? 'bg-emerald-50/80 border-emerald-300/80 text-emerald-950'
                      : 'bg-rose-50/80 border-rose-300/80 text-rose-950'
                  }`}
                >
                  {testResult.success ? (
                    <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold">{testResult.success ? 'Conexão Estabelecida!' : 'Atenção'}</p>
                    <p className="text-xs mt-0.5">{testResult.message}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 gap-3">
                <button
                  type="button"
                  onClick={handleSyncData}
                  disabled={syncing}
                  className="px-4 py-2.5 bg-white/70 backdrop-blur-xs border border-slate-200 hover:bg-white text-slate-700 font-semibold text-sm rounded-xl transition-all flex items-center gap-2 shadow-2xs active:scale-95"
                >
                  <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                  Sincronizar Pets Locais p/ Nuvem
                </button>

                <button
                  type="submit"
                  disabled={testing}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-emerald-600/25 flex items-center gap-2 active:scale-95"
                >
                  {testing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Testar e Conectar
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600 font-medium">
                  Execute este script no <strong>SQL Editor</strong> do Supabase para criar a tabela com os campos corretos:
                </p>
                <button
                  onClick={handleCopySql}
                  className="px-3.5 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-900 border border-emerald-300/80 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs active:scale-95"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copiado!' : 'Copiar SQL'}
                </button>
              </div>

              <div className="relative">
                <pre className="bg-slate-900/95 backdrop-blur-xl text-emerald-300 p-4 rounded-2xl text-xs font-mono overflow-x-auto max-h-[300px] border border-slate-800 leading-relaxed shadow-lg">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>

              <div className="bg-amber-500/10 backdrop-blur-xs border border-amber-300/60 p-3.5 rounded-2xl text-xs text-amber-950 flex items-start gap-2 shadow-2xs">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  O script acima já configura os campos essenciais: <code>name</code> (nome do pet), <code>visits_per_month</code> (visitas por mês), <code>services</code> (lista de serviços e preços em JSONB) e <code>total_spent</code> (valor total gasto), além de liberar permissão de leitura/escrita.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/60 bg-white/60 backdrop-blur-md flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-all shadow-2xs active:scale-95"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
