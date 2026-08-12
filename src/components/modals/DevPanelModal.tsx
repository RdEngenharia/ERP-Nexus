import React, { useState } from 'react';
import { DevLog, NFCeConfig, BankCredential } from '../../types';
import { Terminal, Lock, ShieldAlert, Cpu, Trash2, RefreshCw, CheckCircle2, AlertTriangle, Key } from 'lucide-react';

interface DevPanelModalProps {
  logs: DevLog[];
  nfceConfig: NFCeConfig;
  bankCredentials: BankCredential[];
  onClearLogs: () => void;
  onResetData: () => void;
  onClose: () => void;
}

export const DevPanelModal: React.FC<DevPanelModalProps> = ({
  logs,
  nfceConfig,
  bankCredentials,
  onClearLogs,
  onResetData,
  onClose,
}) => {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'logs' | 'integrations' | 'database'>('logs');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'dev123' || password === 'admin') {
      setIsAuthenticated(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Senha técnica incorreta! Digite dev123 para liberar.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 text-slate-100 rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-800 overflow-hidden">
        {/* Top Header */}
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-bold text-sm text-white">Painel Técnico de Diagnóstico (Botão DEV)</h2>
              <p className="text-[10px] text-slate-400">
                Monitoramento de API, SEFAZ, Banco de Dados & Webhooks
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white px-2 py-1 text-xs font-mono rounded bg-slate-800"
          >
            [ESC] Fechar
          </button>
        </div>

        {!isAuthenticated ? (
          /* Password Prompt */
          <div className="p-8 max-w-md mx-auto text-center space-y-4">
            <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center mx-auto border border-amber-500/20">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-white">Acesso Restrito ao Desenvolvedor</h3>
            <p className="text-xs text-slate-400">
              Digite a senha mestra para visualizar logs de requisição, erros de certificado A1 e ambiente de testes.
            </p>

            <form onSubmit={handleLogin} className="space-y-3">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Senha de Desenvolvedor (ex: dev123)"
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 text-center font-mono text-sm rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
              {errorMsg && <p className="text-xs text-rose-400 font-semibold">{errorMsg}</p>}
              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition"
              >
                Liberar Diagnóstico DEV
              </button>
            </form>
          </div>
        ) : (
          /* Diagnostic Panel Content */
          <div className="p-6 space-y-4 font-mono text-xs">
            {/* Nav Tabs */}
            <div className="flex border-b border-slate-800 gap-2 pb-2">
              <button
                onClick={() => setActiveTab('logs')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                  activeTab === 'logs'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-white bg-slate-800'
                }`}
              >
                📋 Console Logs ({logs.length})
              </button>
              <button
                onClick={() => setActiveTab('integrations')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                  activeTab === 'integrations'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-white bg-slate-800'
                }`}
              >
                🔌 Status de Integrações (SEFAZ/Bancos)
              </button>
              <button
                onClick={() => setActiveTab('database')}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                  activeTab === 'database'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-white bg-slate-800'
                }`}
              >
                🗄️ Estado do Banco / Storage
              </button>
            </div>

            {/* Tab 1: Logs */}
            {activeTab === 'logs' && (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[11px] text-slate-400">
                  <span>Monitoramento em tempo real do sistema:</span>
                  <button
                    onClick={onClearLogs}
                    className="flex items-center gap-1 text-rose-400 hover:text-rose-300 font-sans text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Limpar Console
                  </button>
                </div>

                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 h-64 overflow-y-auto space-y-2 font-mono text-[11px]">
                  {logs.length === 0 ? (
                    <div className="text-slate-600 text-center py-10">
                      Nenhum erro ou log registrado na sessão atual.
                    </div>
                  ) : (
                    logs.map((log) => (
                      <div
                        key={log.id}
                        className="p-2 rounded bg-slate-900/80 border border-slate-800 space-y-0.5"
                      >
                        <div className="flex justify-between items-center text-[10px]">
                          <span
                            className={`font-bold px-1.5 py-0.5 rounded ${
                              log.type === 'error'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : log.type === 'sefaz'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-blue-500/20 text-blue-400'
                            }`}
                          >
                            [{log.type.toUpperCase()}]
                          </span>
                          <span className="text-slate-500">
                            {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                          </span>
                        </div>
                        <p className="text-slate-200 font-semibold">{log.message}</p>
                        {log.details && <p className="text-slate-400 text-[10px]">{log.details}</p>}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Integrations */}
            {activeTab === 'integrations' && (
              <div className="space-y-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="font-bold text-amber-400 flex items-center gap-1.5 text-xs">
                    <ShieldAlert className="w-4 h-4" /> SEFAZ NFC-e / Certificado A1
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block">Certificado Instalado:</span>
                      <span className="text-emerald-400 font-bold">
                        {nfceConfig.certificate.fileName}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Validade:</span>
                      <span className="text-slate-200">{nfceConfig.certificate.expiresAt}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">CSC Token:</span>
                      <span className="text-slate-300">{nfceConfig.cscToken}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Ambiente SEFAZ:</span>
                      <span className="text-amber-300 font-bold uppercase">
                        {nfceConfig.environment}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="font-bold text-amber-400 flex items-center gap-1.5 text-xs">
                    <Key className="w-4 h-4" /> Webhook Mercado Pago & Credenciais Bancárias
                  </h4>
                  {bankCredentials.map((b) => (
                    <div
                      key={b.id}
                      className="flex justify-between items-center text-[11px] p-2 bg-slate-900 rounded border border-slate-800"
                    >
                      <div>
                        <span className="font-bold text-white">{b.bankName}</span>
                        <span className="text-slate-500 block text-[10px]">
                          Ag/Cc: {b.agency} / {b.account} | Chave Pix: {b.pixKey}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          b.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {b.active ? 'ATIVO' : 'INATIVO'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Database */}
            {activeTab === 'database' && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="font-bold text-white text-xs">Ações de Banco de Dados de Produção</h4>
                  <p className="text-[11px] text-slate-400">
                    Sua aplicação está executando localmente com persistência segura e ilimitada via LocalStorage / API Node.js.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={onResetData}
                      className="px-4 py-2 bg-rose-600/80 hover:bg-rose-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 transition"
                    >
                      <RefreshCw className="w-4 h-4" /> Resetar Dados de Demonstração (Seed)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
