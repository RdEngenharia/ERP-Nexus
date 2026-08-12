import React, { useState } from 'react';
import { Sale } from '../../types';
import { Download, FileArchive, FileSpreadsheet, X, CheckCircle2, Calendar, FileCode, Send } from 'lucide-react';

interface ExportContadorModalProps {
  sales: Sale[];
  onClose: () => void;
}

export const ExportContadorModal: React.FC<ExportContadorModalProps> = ({ sales, onClose }) => {
  const [selectedMonth, setSelectedMonth] = useState('2026-08');
  const [includeXmls, setIncludeXmls] = useState(true);
  const [includeExcel, setIncludeExcel] = useState(true);
  const [includeSped, setIncludeSped] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedSuccess, setExportedSuccess] = useState(false);

  // Filter sales for month
  const filteredSales = sales.filter((s) => s.date.startsWith(selectedMonth));
  const totalAmount = filteredSales.reduce((acc, s) => acc + s.netAmount, 0);

  const handleDownloadPackage = () => {
    setIsExporting(true);

    setTimeout(() => {
      // Create XML batch text file simulation for accountant download
      const xmlBatchContent = filteredSales
        .map(
          (s) =>
            `<!-- NFC-e Chave: ${s.nfceKey} | Numero: ${s.number} | Valor: R$ ${s.netAmount.toFixed(
              2
            )} -->\n<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe"><NFe><infNFe Id="NFe${
              s.nfceKey
            }"><ide><mod>65</mod><nNF>${s.number}</nNF><dhEmi>${
              s.date
            }</dhEmi></ide><total><ICMSTot><vNF>${s.netAmount.toFixed(
              2
            )}</vNF></ICMSTot></total></infNFe></NFe></nfeProc>`
        )
        .join('\n\n');

      const blob = new Blob([xmlBatchContent], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Pacote_Fiscal_Contador_${selectedMonth}_NEXUS.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setIsExporting(false);
      setExportedSuccess(true);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <FileArchive className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">Exportação Mensal para o Contador</h3>
              <p className="text-xs text-slate-400">Pacote completo de XMLs, DANFEs e arquivo fiscal SPED/Sintegra</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs">
          {/* Period Selector */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-600" />
              <label className="font-bold text-slate-800">Mês de Apuração Fiscal:</label>
            </div>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-800"
            />
          </div>

          {/* Monthly Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-2xl">
              <span className="text-indigo-600 font-bold block text-[11px]">Notas NFC-e Emitidas:</span>
              <span className="text-2xl font-black text-indigo-950">{filteredSales.length} NFC-e</span>
            </div>
            <div className="p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-2xl">
              <span className="text-emerald-600 font-bold block text-[11px]">Faturamento Tributável:</span>
              <span className="text-2xl font-black text-emerald-950">R$ {totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Checklist options */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-900">Conteúdo do Pacote .ZIP Fiscal:</label>
            <div className="space-y-2 p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <label className="flex items-center gap-2.5 font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeXmls}
                  onChange={(e) => setIncludeXmls(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                <FileCode className="w-4 h-4 text-sky-600" /> Todos os arquivos XML das NFC-e autorizadas ({filteredSales.length} arquivos)
              </label>

              <label className="flex items-center gap-2.5 font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeExcel}
                  onChange={(e) => setIncludeExcel(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Planilha Excel sintética com resumo de ICMS, PIS e COFINS
              </label>

              <label className="flex items-center gap-2.5 font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSped}
                  onChange={(e) => setIncludeSped(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                <FileArchive className="w-4 h-4 text-amber-600" /> Bloco E/C do SPED Fiscal (Arquivo TXT formatado)
              </label>
            </div>
          </div>

          {exportedSuccess && (
            <div className="p-3.5 bg-emerald-100 border border-emerald-200 text-emerald-900 rounded-2xl flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Pacote compactado baixado com sucesso! Arquivo enviado para a pasta de Downloads.</span>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
            >
              Fechar
            </button>
            <button
              disabled={isExporting}
              onClick={handleDownloadPackage}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-md transition flex items-center justify-center gap-2"
            >
              {isExporting ? (
                <span>Gerando Pacote ZIP...</span>
              ) : (
                <>
                  <Download className="w-4 h-4" /> Baixar Pacote (.ZIP)
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
