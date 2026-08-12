import React, { useState } from 'react';
import { Product } from '../../types';
import { Printer, Tag, X, Scale, LayoutGrid, Barcode } from 'lucide-react';

interface PrintEtiquetasModalProps {
  products: Product[];
  onClose: () => void;
}

export const PrintEtiquetasModal: React.FC<PrintEtiquetasModalProps> = ({ products, onClose }) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [labelModel, setLabelModel] = useState<'gondola' | 'balanca' | 'prateleira_dupla'>('gondola');
  const [copies, setCopies] = useState<number>(6);

  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden space-y-5 p-6">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <Tag className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">
                Gerador de Etiquetas de Gôndola & Balança
              </h3>
              <p className="text-xs text-slate-500">Impressão térmica de código de barras e balança fracionada</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Selecionar Produto:</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (R$ {p.salePrice.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Modelo da Etiqueta:</label>
            <select
              value={labelModel}
              onChange={(e) => setLabelModel(e.target.value as any)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
            >
              <option value="gondola">Gôndola Prateleira (50x30mm)</option>
              <option value="balanca">Balança Fracionado (Peso/Kg)</option>
              <option value="prateleira_dupla">Etiqueta Dupla com Barcode</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Quantidade de Cópias:</label>
            <input
              type="number"
              min={1}
              max={100}
              value={copies}
              onChange={(e) => setCopies(Number(e.target.value))}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
            />
          </div>
        </div>

        {/* Visual Live Preview of Labels Grid */}
        <div className="space-y-2">
          <label className="block font-bold text-slate-800 text-xs">Pré-visualização em Tela:</label>
          <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 max-h-60 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {Array.from({ length: copies }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white p-3 rounded-xl border border-slate-300 shadow-xs flex flex-col justify-between font-mono text-slate-900 leading-tight space-y-1.5"
              >
                <div className="flex justify-between items-start text-[10px] font-bold text-slate-600">
                  <span className="truncate max-w-[120px]">{product?.category || 'PRODUTO'}</span>
                  <span>UN: {product?.unit?.toUpperCase() || 'UN'}</span>
                </div>

                <p className="font-extrabold text-xs text-slate-900 line-clamp-1">{product?.name}</p>

                {/* Simulated Barcode graphics */}
                <div className="bg-slate-900 h-8 rounded flex items-center justify-between px-1.5">
                  <div className="w-full h-full bg-[repeating-linear-gradient(90deg,#fff,#fff_2px,#000_2px,#000_5px)]"></div>
                </div>
                <span className="text-[9px] text-center font-bold tracking-widest text-slate-600 block">
                  {product?.barcode || '7891234567890'}
                </span>

                <div className="flex justify-between items-baseline border-t border-slate-100 pt-1">
                  <span className="text-[9px] text-slate-500 font-sans">PREÇO À VISTA</span>
                  <span className="font-black text-base text-emerald-700 font-sans">
                    R$ {product?.salePrice.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
          >
            Cancelar
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" /> Imprimir Etiquetas ({copies} unid)
          </button>
        </div>
      </div>
    </div>
  );
};
