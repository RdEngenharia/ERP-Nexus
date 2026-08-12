import React, { useState } from 'react';
import { Product, Customer, Supplier, SegmentPreset } from '../../types';
import { Users, Package, Truck, Plus, Search, Edit2, X } from 'lucide-react';

interface CadastrosModuleProps {
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  segment?: SegmentPreset;
  onAddProduct?: (product: Product) => void;
  onAddCustomer?: (customer: Customer) => void;
  onAddSupplier?: (supplier: Supplier) => void;
  onUpdateProduct?: (product: Product) => void;
  onUpdateCustomer?: (customer: Customer) => void;
  onUpdateSupplier?: (supplier: Supplier) => void;
}

export const CadastrosModule: React.FC<CadastrosModuleProps> = ({
  products,
  customers,
  suppliers,
  segment = 'mercado',
  onAddProduct,
  onAddCustomer,
  onAddSupplier,
  onUpdateProduct,
  onUpdateCustomer,
  onUpdateSupplier,
}) => {
  const [activeTab, setActiveTab] = useState<'clientes' | 'produtos' | 'fornecedores'>('clientes');

  // New product modal state
  const [showProductModal, setShowProductModal] = useState(false);
  const [pName, setPName] = useState('');
  const [pBarcode, setPBarcode] = useState('');
  const [pCategory, setPCategory] = useState('Geral');
  const [pCost, setPCost] = useState<number>(10);
  const [pSale, setPSale] = useState<number>(25);
  const [pMinStock, setPMinStock] = useState<number>(10);
  const [pStock, setPStock] = useState<number>(50);
  const [pImage, setPImage] = useState('');
  const [pNcm, setPNcm] = useState('1905.90.90');
  const [pCest, setPCest] = useState('17.046.00');
  const [pCsosn, setPCsosn] = useState('102');
  const [pIcms, setPIcms] = useState<number>(18);

  // New customer modal state
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [cName, setCName] = useState('');
  const [cDoc, setCDoc] = useState('');
  const [cIe, setCIe] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cAddress, setCAddress] = useState('Rua Principal, 100 - Centro');
  const [cLimit, setCLimit] = useState<number>(1000);

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const newProd: Product = {
      id: `p-${Date.now()}`,
      code: String(Math.floor(1000 + Math.random() * 9000)),
      barcode: pBarcode || `789${Math.floor(10000000000 + Math.random() * 90000000000)}`,
      name: pName,
      category: pCategory,
      unit: 'un',
      costPrice: pCost,
      salePrice: pSale,
      stock: pStock,
      minStock: pMinStock,
      maxStock: pMinStock * 4,
      commissionRatePct: 5,
      ncm: pNcm,
      cest: pCest,
      csosnCst: pCsosn,
      icmsPct: pIcms,
      image: pImage || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=300&auto=format&fit=crop&q=80',
    };
    if (onAddProduct) onAddProduct(newProd);
    else if (onUpdateProduct) onUpdateProduct(newProd);
    setShowProductModal(false);
    setPName('');
    setPBarcode('');
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const newCust: Customer = {
      id: `c-${Date.now()}`,
      name: cName,
      document: cDoc,
      ie: cIe,
      phone: cPhone,
      email: `${cName.toLowerCase().replace(/\s+/g, '')}@email.com`,
      creditLimit: cLimit,
      debtBalance: 0,
      address: cAddress,
    };
    if (onAddCustomer) onAddCustomer(newCust);
    else if (onUpdateCustomer) onUpdateCustomer(newCust);
    setShowCustomerModal(false);
    setCName('');
    setCDoc('');
    setCIe('');
    setCPhone('');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            <h2 className="text-lg font-black text-slate-900">Cadastros Unificados do ERP</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Gestão completa de clientes com limite de crédito, produtos e fornecedores.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('clientes')}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
              activeTab === 'clientes'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            👥 Clientes ({customers.length})
          </button>
          <button
            onClick={() => setActiveTab('produtos')}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
              activeTab === 'produtos'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            📦 Produtos ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('fornecedores')}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
              activeTab === 'fornecedores'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            🚚 Fornecedores ({suppliers.length})
          </button>
        </div>
      </div>

      {activeTab === 'clientes' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-slate-900">Clientes Cadastrados</h3>
            <button
              onClick={() => setShowCustomerModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> Novo Cliente
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-y border-slate-200">
                  <th className="py-2.5 px-3">Nome do Cliente</th>
                  <th className="py-2.5 px-3">CPF / CNPJ</th>
                  <th className="py-2.5 px-3">Telefone</th>
                  <th className="py-2.5 px-3">Limite de Fiado</th>
                  <th className="py-2.5 px-3">Saldo Devedor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-3 font-bold text-slate-900">{c.name}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">{c.document}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{c.phone}</td>
                    <td className="py-3 px-3 font-bold text-emerald-700">
                      R$ {c.creditLimit.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 font-bold text-rose-600">
                      R$ {c.debtBalance.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'produtos' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-slate-900">Catálogo de Produtos</h3>
            <button
              onClick={() => setShowProductModal(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> Cadastrar Produto
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-y border-slate-200">
                  <th className="py-2.5 px-3">Código/EAN</th>
                  <th className="py-2.5 px-3">Nome do Produto</th>
                  <th className="py-2.5 px-3">Categoria</th>
                  <th className="py-2.5 px-3">Custo / Venda</th>
                  <th className="py-2.5 px-3">Estoque</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-3 font-mono text-slate-500">{p.code} / {p.barcode}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">{p.name}</td>
                    <td className="py-3 px-3 text-slate-600 font-semibold">{p.category}</td>
                    <td className="py-3 px-3 font-bold text-slate-800">
                      R$ {p.costPrice.toFixed(2)} / <b className="text-emerald-700">R$ {p.salePrice.toFixed(2)}</b>
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900">{p.stock} {p.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'fornecedores' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Fornecedores Cadastrados</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {suppliers.map((s) => (
              <div key={s.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-xs">
                <span className="font-bold text-slate-900 text-sm block">{s.name}</span>
                <span className="text-slate-500 block">CNPJ: {s.cnpj}</span>
                <span className="text-slate-600 block">Contato: {s.contactPerson} ({s.phone})</span>
                <span className="text-slate-500 block">Cidade/UF: {s.cityState}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Novo Produto</h3>
              <button onClick={() => setShowProductModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nome do Produto:</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Código de Barras EAN:</label>
                <input
                  type="text"
                  value={pBarcode}
                  onChange={(e) => setPBarcode(e.target.value)}
                  placeholder="789..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Preço Custo R$:</label>
                  <input
                    type="number"
                    step="0.01"
                    value={pCost}
                    onChange={(e) => setPCost(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Preço Venda R$:</label>
                  <input
                    type="number"
                    step="0.01"
                    value={pSale}
                    onChange={(e) => setPSale(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Estoque Inicial:</label>
                  <input
                    type="number"
                    value={pStock}
                    onChange={(e) => setPStock(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Estoque Mínimo:</label>
                  <input
                    type="number"
                    value={pMinStock}
                    onChange={(e) => setPMinStock(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition"
              >
                Cadastrar Produto
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Customer Modal */}
      {showCustomerModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Novo Cliente</h3>
              <button onClick={() => setShowCustomerModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nome Completo / Razão Social:</label>
                <input
                  type="text"
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">CPF / CNPJ:</label>
                  <input
                    type="text"
                    required
                    value={cDoc}
                    onChange={(e) => setCDoc(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Telefone WhatsApp:</label>
                  <input
                    type="text"
                    required
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Limite de Crediário / Fiado R$:</label>
                <input
                  type="number"
                  value={cLimit}
                  onChange={(e) => setCLimit(parseFloat(e.target.value) || 0)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-indigo-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition"
              >
                Cadastrar Cliente
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
