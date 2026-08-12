import React from 'react';
import { Sale, NFCeConfig } from '../../types';
import { Printer, X, CheckCircle, ShieldCheck, QrCode } from 'lucide-react';

interface PrintNFCeModalProps {
  sale: Sale;
  nfceConfig: NFCeConfig;
  onClose: () => void;
}

export const PrintNFCeModal: React.FC<PrintNFCeModalProps> = ({
  sale,
  nfceConfig,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const keyFormatted = sale.nfceKey
    ? sale.nfceKey.replace(/(.{4})/g, '$1 ').trim()
    : '3526 0812 3456 7800 0195 6500 1000 0001 0112 3456 7891';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        {/* Header toolbar */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center no-print">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="font-semibold text-sm">NFC-e Autorizada - Danfe Simplificado</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Printer className="w-4 h-4" /> Imprimir Cupom
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Cupom 80mm Area */}
        <div id="printable-cupom" className="p-6 text-xs font-mono text-slate-800 bg-amber-50/20">
          <div className="text-center border-b border-dashed border-slate-300 pb-3 mb-3">
            <h2 className="font-bold text-sm text-slate-900">{nfceConfig.companyName}</h2>
            <p>CNPJ: {nfceConfig.cnpj} | IE: {nfceConfig.ie}</p>
            <p>AV. PRINCIPAL, 1000 - CENTRO - SÃO PAULO/SP</p>
            <p className="font-semibold text-emerald-700 mt-1">
              DANFE NFC-e - Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica
            </p>
            <p className="text-[10px] text-slate-500">Não permite aproveitamento de crédito de ICMS</p>
          </div>

          {/* Venda / Data / Protocolo */}
          <div className="border-b border-dashed border-slate-300 pb-2 mb-2 text-[11px] space-y-0.5">
            <div className="flex justify-between">
              <span>NFC-e Nº: <b>{sale.number.replace('VD-', '')}</b></span>
              <span>Série: <b>{nfceConfig.serie}</b></span>
            </div>
            <div className="flex justify-between">
              <span>Data/Hora: <b>{new Date(sale.date).toLocaleString('pt-BR')}</b></span>
              <span>Ambiente: <b>{nfceConfig.environment.toUpperCase()}</b></span>
            </div>
            <div className="flex justify-between text-emerald-800">
              <span>Status SEFAZ:</span>
              <span className="font-bold flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-emerald-600 inline" /> AUTORIZADA
              </span>
            </div>
            <div className="text-[10px] text-slate-600 truncate">
              Protocolo: 1352600{Math.floor(100000000 + Math.random() * 900000000)}
            </div>
          </div>

          {/* Table of items */}
          <div className="border-b border-dashed border-slate-300 pb-3 mb-3">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 font-bold">
                  <th className="py-1">Cód/Item</th>
                  <th className="py-1 text-center">QtdxUn</th>
                  <th className="py-1 text-right">VI.Unit</th>
                  <th className="py-1 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {sale.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="py-1">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-[10px] text-slate-500">{item.code || item.barcode}</div>
                    </td>
                    <td className="py-1 text-center">
                      {item.qty} {item.unit}
                    </td>
                    <td className="py-1 text-right">R$ {item.unitPrice.toFixed(2)}</td>
                    <td className="py-1 text-right font-bold">R$ {item.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-b border-dashed border-slate-300 pb-3 mb-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span>QTD. TOTAL DE ITENS:</span>
              <span className="font-bold">{sale.items.reduce((acc, i) => acc + i.qty, 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>VALOR TOTAL R$:</span>
              <span>R$ {sale.totalAmount.toFixed(2)}</span>
            </div>
            {sale.discountAmount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>DESCONTO R$:</span>
                <span>- R$ {sale.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base text-slate-900 pt-1 border-t border-slate-300">
              <span>VALOR PAGO R$:</span>
              <span className="text-emerald-700">R$ {sale.netAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>FORMA DE PAGAMENTO:</span>
              <span className="font-semibold uppercase">{sale.paymentMethod}</span>
            </div>
          </div>

          {/* Consumidor */}
          <div className="border-b border-dashed border-slate-300 pb-2 mb-3">
            <p className="font-semibold">CONSUMIDOR:</p>
            <p>{sale.customerName || 'CONSUMIDOR NÃO IDENTIFICADO'}</p>
          </div>

          {/* Chave de Acesso & QR Code */}
          <div className="text-center space-y-2">
            <p className="font-bold text-[10px] text-slate-700">CHAVE DE ACESSO DA NFC-e:</p>
            <p className="text-[9px] font-mono tracking-tight bg-slate-100 p-1.5 rounded border border-slate-200 break-all select-all">
              {keyFormatted}
            </p>

            <div className="flex flex-col items-center justify-center p-2 bg-white rounded border border-slate-200">
              <QrCode className="w-24 h-24 text-slate-900" />
              <p className="text-[9px] text-slate-500 mt-1">
                Consulte via leitor QR Code no site da SEFAZ
              </p>
            </div>

            <p className="text-[9px] text-slate-400 mt-2">
              Emissão via Nexus ERP Multi-Segmento v2.5 | Módulo NFC-e Autorizado
            </p>
          </div>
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
