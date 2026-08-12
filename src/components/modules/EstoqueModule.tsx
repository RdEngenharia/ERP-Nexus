import React, { useState } from 'react';
import { Product, Supplier, SegmentPreset } from '../../types';
import { analyzePurchaseSuggestions, PurchaseAdviceResult } from '../../services/geminiService';
import {
  Package,
  TrendingUp,
  AlertTriangle,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  RefreshCw,
  Sparkles,
  MessageSquare,
  Search,
  Filter,
  CheckCircle2,
  X,
  FileText,
  Upload,
  FileSpreadsheet,
  Tag,
  Camera,
} from 'lucide-react';
import { PrintEtiquetasModal } from '../modals/PrintEtiquetasModal';
import { CameraScannerModal } from '../modals/CameraScannerModal';

interface EstoqueModuleProps {
  products: Product[];
  suppliers: Supplier[];
  segment?: SegmentPreset;
  onUpdateProductStock?: (productId: string, newStock: number, reason: string) => void;
  onAddProduct?: (product: Product) => void;
  onUpdateProduct?: (product: Product) => void;
  onDeleteProduct?: (id: string) => void;
}

export const EstoqueModule: React.FC<EstoqueModuleProps> = ({
  products,
  suppliers,
  segment = 'mercado',
  onUpdateProductStock,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}) => {
  const [activeTab, setActiveTab] = useState<'geral' | 'sugestao_compra'>('geral');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);

  // XML / Excel Importer Modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [xmlContent, setXmlContent] = useState('');
  const [importedItemsCount, setImportedItemsCount] = useState<number | null>(null);

  // Print Etiquetas Modal
  const [showPrintEtiquetasModal, setShowPrintEtiquetasModal] = useState(false);

  // Camera Barcode Scanner Modal
  const [showCameraScannerModal, setShowCameraScannerModal] = useState(false);

  // Stock Movement Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [movementType, setMovementType] = useState<'entrada' | 'saida' | 'ajuste'>('entrada');
  const [movementQty, setMovementQty] = useState<number>(10);
  const [movementReason, setMovementReason] = useState<string>('Recebimento de Nota do Fornecedor');

  // AI Advice state
  const [aiResult, setAiResult] = useState<PurchaseAdviceResult | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const lowStockProducts = products.filter((p) => p.stock <= p.minStock);

  const filteredProducts = products.filter((p) => {
    const matchesTerm =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.includes(searchTerm) ||
      p.code.includes(searchTerm);
    if (filterLowStockOnly) return matchesTerm && p.stock <= p.minStock;
    return matchesTerm;
  });

  const handleRunAiAnalysis = async () => {
    setLoadingAi(true);
    try {
      const advice = await analyzePurchaseSuggestions(lowStockProducts, segment);
      setAiResult(advice);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleConfirmMovement = () => {
    if (!selectedProduct) return;
    let finalStock = selectedProduct.stock;
    if (movementType === 'entrada') finalStock += movementQty;
    else if (movementType === 'saida') finalStock = Math.max(0, finalStock - movementQty);
    else if (movementType === 'ajuste') finalStock = movementQty;

    if (onUpdateProductStock) {
      onUpdateProductStock(selectedProduct.id, finalStock, movementReason);
    }
    if (onUpdateProduct) {
      onUpdateProduct({ ...selectedProduct, stock: finalStock });
    }
    setSelectedProduct(null);
  };

  const handleProcessXmlImport = () => {
    // Simulated XML NF-e parser / CSV importer
    const sampleImportedProducts: Partial<Product>[] = [
      {
        barcode: `789${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        code: `PRD-${Math.floor(100 + Math.random() * 900)}`,
        name: 'Farinha de Trigo Especial Tipo 1 (Saco 50kg)',
        category: 'Insumos',
        unit: 'cx',
        costPrice: 85.0,
        salePrice: 120.0,
        stock: 15,
        minStock: 5,
        maxStock: 50,
        commissionRatePct: 2,
        ncm: '1101.00.10',
        cest: '17.046.00',
        csosnCst: '102',
        icmsPct: 18,
      },
      {
        barcode: `789${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        code: `PRD-${Math.floor(100 + Math.random() * 900)}`,
        name: 'Óleo Sintético 5W30 Mobil Super 1L',
        category: 'Lubrificantes',
        unit: 'un',
        costPrice: 28.5,
        salePrice: 48.0,
        stock: 30,
        minStock: 10,
        maxStock: 80,
        commissionRatePct: 5,
        ncm: '2710.19.32',
        cest: '06.001.00',
        csosnCst: '500',
        icmsPct: 12,
      },
    ];

    sampleImportedProducts.forEach((p) => {
      const newProd: Product = {
        id: `p-${Date.now()}-${Math.random()}`,
        barcode: p.barcode || '7891234567890',
        code: p.code || 'PRD-00',
        name: p.name || 'Produto Importado NF-e',
        category: p.category || 'Geral',
        unit: p.unit || 'un',
        costPrice: p.costPrice || 10,
        salePrice: p.salePrice || 20,
        stock: p.stock || 10,
        minStock: p.minStock || 5,
        maxStock: p.maxStock || 50,
        commissionRatePct: p.commissionRatePct || 5,
        ncm: p.ncm || '1905.90.90',
        cest: p.cest,
        csosnCst: p.csosnCst || '102',
        icmsPct: p.icmsPct || 18,
      };
      if (onAddProduct) {
        onAddProduct(newProd);
      }
    });

    setImportedItemsCount(sampleImportedProducts.length);
    setTimeout(() => {
      setShowImportModal(false);
      setImportedItemsCount(null);
      setXmlContent('');
    }, 1500);
  };

  const handleSendWhatsAppOrder = (supplierName: string) => {
    const text = `*PEDIDO DE COMPRA AUTOMÁTICO - NEXUS ERP*\nOlá ${supplierName}, gostaríamos de fazer a cotação/pedido dos seguintes itens:\n\n${lowStockProducts
      .map(
        (p) =>
          `• *${p.name}* - Qtd Sugerida: ${Math.max(1, p.minStock * 2 - p.stock)} ${p.unit} (Estoque atual: ${p.stock})`
      )
      .join('\n')}\n\nPor favor, confirme a disponibilidade e prazo de entrega.`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-black text-slate-900">
              Controle de Estoque & Sugestão de Compras
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Baixa em tempo real a cada venda, reposição inteligente e integração com fornecedores.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowCameraScannerModal(true)}
            className="px-3 py-2 rounded-xl font-bold text-xs bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 transition shadow-sm"
          >
            <Camera className="w-4 h-4 text-amber-400" /> Escanear Câmera
          </button>
          <button
            onClick={() => setShowPrintEtiquetasModal(true)}
            className="px-3.5 py-2 rounded-xl font-bold text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center gap-1.5 transition"
          >
            <Tag className="w-4 h-4 text-indigo-600" /> Imprimir Etiquetas
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="px-3.5 py-2 rounded-xl font-bold text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5 transition"
          >
            <Upload className="w-4 h-4" /> Importar NF-e (XML/Excel)
          </button>
          <button
            onClick={() => setActiveTab('geral')}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
              activeTab === 'geral'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            📦 Visão do Estoque ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('sugestao_compra')}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
              activeTab === 'sugestao_compra'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Sugestão de Compra ({lowStockProducts.length})
          </button>
        </div>
      </div>

      {activeTab === 'geral' ? (
        /* Tab 1: General Inventory Grid */
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 bg-white p-4 rounded-xl border border-slate-200">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nome, código de barras..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                  filterLowStockOnly
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <AlertTriangle className="w-4 h-4" /> Apenas Estoque Crítico
              </button>
            </div>
          </div>

          {/* Products Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                  <th className="py-3 px-4">Produto</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4">Custo / Venda</th>
                  <th className="py-3 px-4">Margem %</th>
                  <th className="py-3 px-4 text-center">Estoque Atual</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Movimentar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((prod) => {
                  const marginPct =
                    prod.salePrice > 0
                      ? (((prod.salePrice - prod.costPrice) / prod.salePrice) * 100).toFixed(1)
                      : '0';
                  const isLow = prod.stock <= prod.minStock;

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-10 h-10 object-cover rounded-lg border border-slate-200"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center font-bold text-slate-500">
                              PKG
                            </div>
                          )}
                          <div>
                            <span className="font-bold text-slate-900 block">{prod.name}</span>
                            <span className="text-[10px] text-slate-500">
                              Cód: {prod.code} | EAN: {prod.barcode}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-semibold text-slate-600">{prod.category}</td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-700">
                          R$ {prod.costPrice.toFixed(2)} /{' '}
                          <b className="text-emerald-700">R$ {prod.salePrice.toFixed(2)}</b>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-extrabold text-indigo-700">{marginPct}%</td>

                      <td className="py-3 px-4 text-center font-bold text-sm text-slate-900">
                        {prod.stock} {prod.unit}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            isLow
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {isLow ? 'Estoque Baixo' : 'Normal'}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setSelectedProduct(prod)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg text-xs"
                        >
                          Ajustar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Tab 2: Sugestão de Compra Automática */
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="font-bold text-amber-950 text-sm flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-600" /> Assistente AI de Sugestão de Compras
              </h3>
              <p className="text-xs text-amber-800 mt-1 max-w-xl">
                O ERP calcula os itens abaixo do ponto de reposição mínima. Use a Inteligência Artificial para gerar orientações de compra e negociação com fornecedores.
              </p>
            </div>

            <button
              onClick={handleRunAiAnalysis}
              disabled={loadingAi}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md transition flex items-center gap-2 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              {loadingAi ? 'Analisando via Gemini AI...' : 'Gerar Parecer AI'}
            </button>
          </div>

          {aiResult && (
            <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs">
              <h4 className="font-bold text-amber-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Análise Estratégica AI do Estoque:
              </h4>
              <p className="text-slate-300 leading-relaxed">{aiResult.analysis}</p>
            </div>
          )}

          {/* Table of Auto Suggestions */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-3 p-5">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <h4 className="font-black text-sm text-slate-900">Itens em Ponto de Reposição</h4>
              <button
                onClick={() => handleSendWhatsAppOrder(suppliers[0]?.name || 'Fornecedor')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition"
              >
                <MessageSquare className="w-4 h-4" /> Cotar via WhatsApp
              </button>
            </div>

            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                  <th className="py-2.5 px-3">Produto</th>
                  <th className="py-2.5 px-3">Estoque Atual</th>
                  <th className="py-2.5 px-3">Estoque Mínimo</th>
                  <th className="py-2.5 px-3 text-center">Sugestão de Compra</th>
                  <th className="py-2.5 px-3 text-right">Custo Est. Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStockProducts.map((p) => {
                  const suggestedQty = Math.max(1, p.minStock * 2 - p.stock);
                  const totalEstCost = suggestedQty * p.costPrice;

                  return (
                    <tr key={p.id}>
                      <td className="py-3 px-3 font-bold text-slate-900">{p.name}</td>
                      <td className="py-3 px-3 font-semibold text-rose-600">
                        {p.stock} {p.unit}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-600">
                        {p.minStock} {p.unit}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="font-extrabold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-md">
                          + {suggestedQty} {p.unit}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">
                        R$ {totalEstCost.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Movement Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Ajuste / Entrada de Estoque</h3>
              <button onClick={() => setSelectedProduct(null)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="font-bold text-sm text-slate-900 block">{selectedProduct.name}</span>
              <span className="text-xs text-slate-500">
                Estoque atual: <b>{selectedProduct.stock} {selectedProduct.unit}</b>
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tipo de Movimentação:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setMovementType('entrada')}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      movementType === 'entrada'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    + Entrada
                  </button>
                  <button
                    onClick={() => setMovementType('saida')}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      movementType === 'saida'
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    - Saída
                  </button>
                  <button
                    onClick={() => setMovementType('ajuste')}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      movementType === 'ajuste'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    = Ajuste
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantidade ({selectedProduct.unit}):
                </label>
                <input
                  type="number"
                  value={movementQty}
                  onChange={(e) => setMovementQty(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Motivo / Obs:</label>
                <input
                  type="text"
                  value={movementReason}
                  onChange={(e) => setMovementReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-800"
                />
              </div>
            </div>

            <button
              onClick={handleConfirmMovement}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition"
            >
              Confirmar Alteração de Estoque
            </button>
          </div>
        </div>
      )}

      {/* XML NF-e & Excel Importer Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden space-y-4 p-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  Importador de Produtos via XML de NF-e / Planilha
                </h3>
              </div>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {importedItemsCount !== null ? (
              <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-emerald-900 text-base">
                  {importedItemsCount} produtos cadastrados e estoque atualizado!
                </h4>
                <p className="text-xs text-emerald-700">
                  Campos fiscais NCM, CEST e CST foram vinculados aos itens automaticamente.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-indigo-50/70 rounded-xl border border-indigo-100 text-xs text-indigo-900 space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-indigo-600" /> Leitura Inteligente de Nota Fiscal de Entrada:
                  </p>
                  <p className="text-slate-600">
                    Cole abaixo o conteúdo do arquivo XML da NF-e fornecida ou selecione o arquivo para cadastrar os produtos com NCM, tributos e preço de custo atualizados.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Conteúdo XML da NF-e ou Dados CSV:
                  </label>
                  <textarea
                    rows={5}
                    value={xmlContent}
                    onChange={(e) => setXmlContent(e.target.value)}
                    placeholder="<nfeProc xmlns=...><NFe><infNFe>... ou selecione um arquivo de nota de compra."
                    className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex justify-between items-center gap-2 pt-2">
                  <button
                    onClick={handleProcessXmlImport}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4" /> Processar Entrada de NF-e
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Print Etiquetas Modal */}
      {showPrintEtiquetasModal && (
        <PrintEtiquetasModal
          products={products}
          onClose={() => setShowPrintEtiquetasModal(false)}
        />
      )}

      {/* Camera Barcode Scanner Modal */}
      {showCameraScannerModal && (
        <CameraScannerModal
          products={products}
          onScanBarcode={(barcode) => setSearchTerm(barcode)}
          onClose={() => setShowCameraScannerModal(false)}
        />
      )}
    </div>
  );
};
