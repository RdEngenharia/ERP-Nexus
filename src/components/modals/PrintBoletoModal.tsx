import React from 'react';
import { Boleto } from '../../types';
import { Printer, X, QrCode, Building2, CheckCircle2 } from 'lucide-react';

interface PrintBoletoModalProps {
  boleto: Boleto;
  onClose: () => void;
}

export const PrintBoletoModal: React.FC<PrintBoletoModalProps> = ({ boleto, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200">
        {/* Top toolbar */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center no-print">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-400" />
            <span className="font-semibold text-sm">Boleto Bancário Híbrido + Pix Digital</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Printer className="w-4 h-4" /> Imprimir Boleto
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Boleto Sheet */}
        <div className="p-8 font-sans text-slate-900 bg-white">
          {/* Bank Header */}
          <div className="flex items-center border-b-2 border-slate-900 pb-3 mb-4 gap-4">
            <div className="text-xl font-bold border-r-2 border-slate-900 pr-4 text-indigo-700">
              341-7
            </div>
            <div className="text-sm font-bold flex-1">{boleto.bankName.toUpperCase()}</div>
            <div className="font-mono text-xs font-bold text-slate-800 tracking-wider">
              {boleto.digitableLine}
            </div>
          </div>

          {/* Form fields grid */}
          <div className="border border-slate-400 text-xs divide-y divide-slate-400 mb-6">
            <div className="grid grid-cols-4 divide-x divide-slate-400 bg-slate-50 p-2">
              <div className="col-span-3">
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Local de Pagamento</span>
                <span className="font-medium">Pagável em qualquer banco ou via Pix até o vencimento</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Vencimento</span>
                <span className="font-bold text-sm text-rose-700">
                  {new Date(boleto.dueDate).toLocaleDateString('pt-BR')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 divide-x divide-slate-400 p-2">
              <div className="col-span-3">
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Beneficiário</span>
                <span className="font-semibold">NEXUS ERP COMERCIO E SERVICOS LTDA - CNPJ: 12.345.678/0001-95</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Agência / Código Beneficiário</span>
                <span className="font-mono">0812 / 45890-2</span>
              </div>
            </div>

            <div className="grid grid-cols-4 divide-x divide-slate-400 p-2">
              <div className="col-span-2">
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Pagador (Sacado)</span>
                <span className="font-bold block">{boleto.customerName}</span>
                <span className="text-slate-600">CPF/CNPJ: {boleto.customerDoc}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Nosso Número</span>
                <span className="font-mono">109/00001029-8</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Valor do Documento</span>
                <span className="font-bold text-base text-slate-900">
                  R$ {boleto.value.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Pix Hybrid Area */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-4 mb-6 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-1">
                <QrCode className="w-5 h-5 text-emerald-600" />
                <span>Pague Instantaneamente via Pix QR Code</span>
              </div>
              <p className="text-xs text-slate-600 max-w-sm">
                Abra o aplicativo do seu banco, escolha a opção <b>Pix com QR Code</b> ou Copia e Cola e a baixa será reconhecida em tempo real.
              </p>
              <div className="mt-2 text-[10px] font-mono text-emerald-900 bg-emerald-100/70 p-1.5 rounded border border-emerald-200 truncate max-w-sm select-all">
                {boleto.pixQrCode}
              </div>
            </div>
            <div className="flex flex-col items-center bg-white p-2 rounded border border-emerald-200 shadow-sm">
              <QrCode className="w-24 h-24 text-emerald-900" />
              <span className="text-[10px] text-emerald-700 font-semibold mt-1">Pix Copia e Cola</span>
            </div>
          </div>

          {/* Simulated Barcode */}
          <div className="border-t-2 border-dashed border-slate-300 pt-6 text-center space-y-2">
            <div className="h-16 bg-slate-900 flex items-center justify-around px-4 rounded">
              <div className="w-full h-12 bg-white flex items-center justify-center font-mono text-[9px] font-bold text-slate-900 tracking-[0.25em]">
                ||| | ||||| |||| || | |||| ||||| |||| ||| ||||| |||| || | |||| ||||| |||| ||| |||||
              </div>
            </div>
            <p className="text-[11px] font-mono text-slate-600">{boleto.digitableLine}</p>
          </div>

          {statusBadge(boleto.status)}
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 text-right no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-semibold transition"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

function statusBadge(status: string) {
  if (status === 'pago') {
    return (
      <div className="mt-4 p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-lg text-center text-xs font-bold flex items-center justify-center gap-1.5">
        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> BOLETO QUITADO E BAIXADO AUTOMATICAMENTE
      </div>
    );
  }
  return null;
}
