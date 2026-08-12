import React, { useState } from 'react';
import { NFCeConfig, Sale } from '../../types';
import { ShieldCheck, Key, FileCode, CheckCircle2, AlertTriangle, Upload, RefreshCw, Printer, Download, FileArchive, Lock, Sparkles } from 'lucide-react';
import { ExportContadorModal } from '../modals/ExportContadorModal';

interface FiscalModuleProps {
  nfceConfig: NFCeConfig;
  sales: Sale[];
  onUpdateConfig?: (config: NFCeConfig) => void;
  onUpdateNFCeConfig?: (config: NFCeConfig) => void;
  onPrintNFCe?: (sale: Sale) => void;
}

export const FiscalModule: React.FC<FiscalModuleProps> = ({
  nfceConfig,
  sales,
  onUpdateConfig,
  onUpdateNFCeConfig,
  onPrintNFCe,
}) => {
  const [env, setEnv] = useState<'homologacao' | 'producao'>(nfceConfig.environment);
  const [cscId, setCscId] = useState(nfceConfig.cscId);
  const [cscToken, setCscToken] = useState(nfceConfig.cscToken);
  const [serie, setSerie] = useState(nfceConfig.serie);
  const [uf, setUf] = useState(nfceConfig.uf);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Certificado Digital Upload state
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certPassword, setCertPassword] = useState('');
  const [certSuccessMessage, setCertSuccessMessage] = useState('');

  // Export Modal state
  const [showExportModal, setShowExportModal] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newConfig = {
      ...nfceConfig,
      environment: env,
      cscId,
      cscToken,
      serie,
      uf,
    };
    if (onUpdateConfig) onUpdateConfig(newConfig);
    else if (onUpdateNFCeConfig) onUpdateNFCeConfig(newConfig);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleCertUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCertFile(file);
    }
  };

  const handleValidateCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certFile || !certPassword) return;

    // Simulate decrypting PFX certificate & saving metadata
    const updatedConfig: NFCeConfig = {
      ...nfceConfig,
      certificate: {
        fileName: certFile.name,
        expiresAt: new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0],
        issuer: 'AC SERASA RFB v5 (Validação A1 Concluída)',
      },
    };
    if (onUpdateConfig) onUpdateConfig(updatedConfig);
    else if (onUpdateNFCeConfig) onUpdateNFCeConfig(updatedConfig);
    setCertSuccessMessage('Certificado Digital A1 validado e instalado com sucesso no Vault seguro!');
    setCertPassword('');
    setTimeout(() => setCertSuccessMessage(''), 4000);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
            <FileCode className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Módulo Fiscal & Certificado Digital A1 (NFC-e / NF-e)
            </h2>
            <p className="text-xs text-slate-500">
              Emissor fiscal direto no caixa para todos os estados (UF) conforme normas SEFAZ.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowExportModal(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-2"
          >
            <FileArchive className="w-4 h-4" /> Exportar Pacote ao Contador
          </button>

          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> SEFAZ ONLINE
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Certificado Digital A1 Status & Upload */}
        <div className="bg-sky-50/90 text-slate-900 p-6 rounded-2xl border border-sky-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-sky-200 pb-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Key className="w-4 h-4 text-sky-700" /> Certificado Digital A1
            </h3>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-sky-200/80 text-sky-800 border border-sky-300">
              VAULT SEGURO
            </span>
          </div>

          <div className="p-4 bg-white rounded-xl border border-sky-200/80 shadow-xs space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Arquivo PFX/P12:</span>
              <span className="font-bold text-slate-900">{nfceConfig.certificate.fileName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Validade ICP-Brasil:</span>
              <span className="font-bold text-emerald-600">
                {nfceConfig.certificate.expiresAt}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Emissor:</span>
              <span className="text-slate-700">{nfceConfig.certificate.issuer}</span>
            </div>
          </div>

          <form onSubmit={handleValidateCert} className="border-t border-sky-200 pt-3 space-y-3 text-xs">
            <label className="block text-xs font-bold text-slate-800">
              Instalar / Atualizar Certificado A1 (.pfx):
            </label>

            <div className="relative border-2 border-dashed border-sky-300 hover:border-sky-500 bg-white p-3 rounded-xl text-center cursor-pointer transition">
              <input
                type="file"
                accept=".pfx,.p12"
                onChange={handleCertUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Upload className="w-5 h-5 text-sky-600 mx-auto mb-1" />
              <span className="text-xs text-slate-800 font-semibold block truncate">
                {certFile ? certFile.name : 'Clique para selecionar seu arquivo .pfx'}
              </span>
              <span className="text-[10px] text-slate-500">Chave armazenada no cofre seguro</span>
            </div>

            {certFile && (
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-700">Senha do Certificado:</label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    required
                    value={certPassword}
                    onChange={(e) => setCertPassword(e.target.value)}
                    placeholder="Digite a senha..."
                    className="flex-1 p-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg text-xs transition"
                  >
                    Instalar
                  </button>
                </div>
              </div>
            )}

            {certSuccessMessage && (
              <div className="p-2.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-[11px] font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{certSuccessMessage}</span>
              </div>
            )}
          </form>
        </div>

        {/* Column 2 & 3: SEFAZ Parameters & Config Form */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
            Parâmetros de Emissão Fiscal NFC-e
          </h3>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Ambiente SEFAZ:</label>
                <select
                  value={env}
                  onChange={(e) => setEnv(e.target.value as 'homologacao' | 'producao')}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                >
                  <option value="homologacao">Homologação (Testes)</option>
                  <option value="producao">Produção (Validade Jurídica)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Estado (UF):</label>
                <input
                  type="text"
                  value={uf}
                  onChange={(e) => setUf(e.target.value.toUpperCase())}
                  placeholder="SP"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono uppercase font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Série da NFC-e:</label>
                <input
                  type="text"
                  value={serie}
                  onChange={(e) => setSerie(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">CSC ID (Código CSC):</label>
                <input
                  type="text"
                  value={cscId}
                  onChange={(e) => setCscId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">CSC Token (Alfanumérico):</label>
                <input
                  type="text"
                  value={cscToken}
                  onChange={(e) => setCscToken(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono"
                />
              </div>
            </div>

            {savedSuccess && (
              <div className="p-3 bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Configurações salvas com sucesso!
              </div>
            )}

            <button
              type="submit"
              className="py-3 px-6 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition"
            >
              Salvar Parâmetros SEFAZ
            </button>
          </form>
        </div>
      </div>

      {/* Emitted Fiscal Notes History */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-sm text-slate-900">Notas Fiscais de Consumidor Emitidas (NFC-e)</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-y border-slate-200">
                <th className="py-2.5 px-3">Nº Venda</th>
                <th className="py-2.5 px-3">Data/Hora</th>
                <th className="py-2.5 px-3">Chave de Acesso (44 dígitos)</th>
                <th className="py-2.5 px-3">Valor</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{sale.number}</td>
                  <td className="py-3 px-3 text-slate-600">
                    {new Date(sale.date).toLocaleString('pt-BR')}
                  </td>
                  <td className="py-3 px-3 font-mono text-[10px] text-slate-500 truncate max-w-xs select-all">
                    {sale.nfceKey}
                  </td>
                  <td className="py-3 px-3 font-bold text-emerald-700">
                    R$ {sale.netAmount.toFixed(2)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      100 - Autorizado
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => onPrintNFCe(sale)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] flex items-center gap-1 ml-auto"
                    >
                      <Printer className="w-3.5 h-3.5" /> Danfe
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Export Contador Modal */}
      {showExportModal && (
        <ExportContadorModal sales={sales} onClose={() => setShowExportModal(false)} />
      )}
    </div>
  );
};
