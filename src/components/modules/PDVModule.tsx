import React, { useState, useEffect, useRef } from 'react';
import {
  Product,
  Sale,
  SaleItem,
  PaymentMethod,
  Customer,
  CashRegisterSession,
  NFCeConfig,
  SegmentPreset,
} from '../../types';
import {
  Zap,
  Barcode,
  Search,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  QrCode,
  DollarSign,
  User,
  ShieldCheck,
  Lock,
  Printer,
  ArrowRight,
  PlusCircle,
  MinusCircle,
  Percent,
  X,
  Scale,
  Smartphone,
  WifiOff,
  CheckCircle2,
  Layers,
  KeyRound,
  Camera,
} from 'lucide-react';
import { CameraScannerModal } from '../modals/CameraScannerModal';

interface PDVModuleProps {
  products: Product[];
  customers: Customer[];
  caixaSession: CashRegisterSession;
  nfceConfig: NFCeConfig;
  segment: SegmentPreset;
  onCompleteSale: (sale: Sale) => void;
  onOpenCaixaFechamento: () => void;
  onAddTransaction: (type: 'sangria' | 'suprimento', amount: number, reason: string) => void;
}

export const PDVModule: React.FC<PDVModuleProps> = ({
  products,
  customers,
  caixaSession,
  nfceConfig,
  segment,
  onCompleteSale,
  onOpenCaixaFechamento,
  onAddTransaction,
}) => {
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerCpf, setCustomerCpf] = useState('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [amountReceived, setAmountReceived] = useState<number>(0);

  // Terminal Multicaixa state
  const [selectedTerminal, setSelectedTerminal] = useState<string>('Caixa 01 - Balcão Principal');

  // Contingency mode (SEFAZ Offline)
  const [isContingency, setIsContingency] = useState(false);

  // Split Payment State
  const [isSplitPayment, setIsSplitPayment] = useState(false);
  const [splitMethod1, setSplitMethod1] = useState<PaymentMethod>('dinheiro');
  const [splitAmount1, setSplitAmount1] = useState<number>(0);
  const [splitMethod2, setSplitMethod2] = useState<PaymentMethod>('cartao_credito');
  const [splitAmount2, setSplitAmount2] = useState<number>(0);

  // Smart POS Maquininha Simulator State
  const [showSmartPosModal, setShowSmartPosModal] = useState(false);
  const [smartPosStep, setSmartPosStep] = useState<
    'idle' | 'waiting_card' | 'pin_entry' | 'authorizing' | 'printing' | 'success'
  >('idle');
  const [smartPosPin, setSmartPosPin] = useState('');

  // Modals state
  const [showSangriaModal, setShowSangriaModal] = useState(false);
  const [showSuprimentoModal, setShowSuprimentoModal] = useState(false);
  const [transAmount, setTransAmount] = useState<number>(0);
  const [transReason, setTransReason] = useState<string>('');

  // Weighted Scale Modal
  const [weighingProduct, setWeighingProduct] = useState<Product | null>(null);
  const [weightKg, setWeightKg] = useState<number>(1.0);

  // Camera Scanner Modal
  const [showCameraScannerModal, setShowCameraScannerModal] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search input on load and shortcut
  useEffect(() => {
    searchInputRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        // Toggle customer focus
      } else if (e.key === 'F10') {
        e.preventDefault();
        if (cart.length > 0) handleFinishSale();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, paymentMethod, discountAmount, selectedCustomer, amountReceived]);

  // Cart Calculations
  const cartSubtotal = cart.reduce((acc, item) => acc + item.total, 0);
  const cartCostTotal = cart.reduce((acc, item) => acc + item.costPrice * item.qty, 0);
  const cartNetTotal = Math.max(0, cartSubtotal - discountAmount);
  const changeDue = paymentMethod === 'dinheiro' ? Math.max(0, amountReceived - cartNetTotal) : 0;

  // Add Product to Cart
  const handleAddProduct = (product: Product, quantity = 1) => {
    if (product.segmentData?.isWeightedScale) {
      setWeighingProduct(product);
      setWeightKg(1.0);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                qty: item.qty + quantity,
                total: (item.qty + quantity) * item.unitPrice,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          code: product.code,
          barcode: product.barcode,
          name: product.name,
          unit: product.unit,
          qty: quantity,
          unitPrice: product.salePrice,
          discount: 0,
          total: product.salePrice * quantity,
          costPrice: product.costPrice,
          isService: product.segmentData?.isService,
        },
      ];
    });
    setSearchTerm('');
  };

  const handleConfirmWeight = () => {
    if (!weighingProduct) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === weighingProduct.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === weighingProduct.id
            ? {
                ...item,
                qty: parseFloat((item.qty + weightKg).toFixed(3)),
                total: parseFloat(((item.qty + weightKg) * item.unitPrice).toFixed(2)),
              }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: weighingProduct.id,
          code: weighingProduct.code,
          barcode: weighingProduct.barcode,
          name: weighingProduct.name,
          unit: weighingProduct.unit,
          qty: weightKg,
          unitPrice: weighingProduct.salePrice,
          discount: 0,
          total: parseFloat((weighingProduct.salePrice * weightKg).toFixed(2)),
          costPrice: weighingProduct.costPrice,
        },
      ];
    });
    setWeighingProduct(null);
    setSearchTerm('');
  };

  const handleUpdateQty = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? {
              ...item,
              qty: newQty,
              total: parseFloat((newQty * item.unitPrice).toFixed(2)),
            }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Barcode / Search Filter
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.includes(searchTerm) ||
      p.code.includes(searchTerm)
  );

  // Quick Exact Match Barcode Scanner simulation
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm) return;
    const exact = products.find((p) => p.barcode === searchTerm || p.code === searchTerm);
    if (exact) {
      handleAddProduct(exact, 1);
    } else if (filteredProducts.length > 0) {
      handleAddProduct(filteredProducts[0], 1);
    }
  };

  // Complete Sale Logic
  const handleFinishSale = async () => {
    if (cart.length === 0) return;

    const saleNumber = `VD-${String(Math.floor(1000 + Math.random() * 9000))}`;
    
    // Simulate instant NFC-e generation
    let nfceKey = '';
    try {
      const res = await fetch('/api/nfce/emitir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sale: {
            totalAmount: cartSubtotal,
            netAmount: cartNetTotal,
          },
          cscId: nfceConfig.cscId,
          cscToken: nfceConfig.cscToken,
          uf: nfceConfig.uf,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        nfceKey = data.key;
      }
    } catch (e) {
      console.warn('Fallback to local NFCe key', e);
      nfceKey = `3526${Date.now()}12345678000195650010000001011234567890`;
    }

    const paymentsList = isSplitPayment
      ? [
          { method: splitMethod1, amount: splitAmount1 },
          { method: splitMethod2, amount: splitAmount2 },
        ]
      : [{ method: paymentMethod, amount: cartNetTotal }];

    const newSale: Sale = {
      id: `sal-${Date.now()}`,
      number: saleNumber,
      date: new Date().toISOString(),
      items: cart,
      totalAmount: cartSubtotal,
      discountAmount,
      netAmount: cartNetTotal,
      costTotal: cartCostTotal,
      paymentMethod,
      payments: paymentsList,
      customerName: selectedCustomer ? selectedCustomer.name : customerCpf || 'Consumidor Balcão',
      customerId: selectedCustomer?.id,
      sellerName: caixaSession.openedBy,
      nfceStatus: isContingency ? 'contingencia' : 'emitida',
      contingencyMode: isContingency,
      nfceKey: nfceKey || `35260812345678000195650010000001011234567891`,
      status: 'concluida',
    };

    onCompleteSale(newSale);

    // Reset Cart
    setCart([]);
    setSelectedCustomer(null);
    setCustomerCpf('');
    setDiscountAmount(0);
    setAmountReceived(0);
    setIsSplitPayment(false);
  };

  // Smart POS Maquininha Handler
  const handleStartSmartPos = () => {
    if (cart.length === 0) return;
    setShowSmartPosModal(true);
    setSmartPosStep('waiting_card');
    setSmartPosPin('');
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-53px)] bg-slate-100 text-slate-800 overflow-hidden">
      {/* LEFT COLUMN: Sidebar Buttons with Symbols & Search Catalog */}
      <div className="w-full lg:w-7/12 p-4 flex flex-col space-y-4 border-r border-slate-200 overflow-hidden">
        {/* Terminal Multicaixa & Real-time Sync Status Bar */}
        <div className="bg-white px-3.5 py-2 rounded-xl border border-slate-200 flex items-center justify-between text-xs font-semibold shadow-xs">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span className="text-slate-500">Terminal Activo:</span>
            <select
              value={selectedTerminal}
              onChange={(e) => setSelectedTerminal(e.target.value)}
              className="bg-slate-50 text-slate-900 font-bold border border-slate-200 rounded-lg px-2 py-0.5 text-xs focus:outline-hidden"
            >
              <option value="Caixa 01 - Balcão Principal">Caixa 01 - Balcão Principal</option>
              <option value="Caixa 02 - Tablet Móvel">Caixa 02 - Tablet Móvel</option>
              <option value="Caixa 03 - Smart POS TEF">Caixa 03 - Smart POS TEF</option>
              <option value="Caixa 04 - Autoatendimento">Caixa 04 - Autoatendimento</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Multicaixa Sync em Tempo Real
          </div>
        </div>

        {/* Top Control Bar with Icons Condizentes */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {/* Suprimento */}
          <button
            onClick={() => {
              setTransAmount(0);
              setTransReason('');
              setShowSuprimentoModal(true);
            }}
            className="p-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-emerald-700 shadow-xs transition"
          >
            <PlusCircle className="w-4 h-4 text-emerald-600" /> Suprimento
          </button>

          {/* Sangria */}
          <button
            onClick={() => {
              setTransAmount(0);
              setTransReason('');
              setShowSangriaModal(true);
            }}
            className="p-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-rose-700 shadow-xs transition"
          >
            <MinusCircle className="w-4 h-4 text-rose-600" /> Sangria
          </button>

          {/* Fechar Caixa */}
          <button
            onClick={onOpenCaixaFechamento}
            className="p-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-amber-700 shadow-xs transition"
          >
            <Lock className="w-4 h-4 text-amber-600" /> Fechar Caixa
          </button>

          {/* Desconto */}
          <button
            onClick={() => {
              const val = prompt('Informe o valor do desconto geral (R$):', String(discountAmount));
              if (val !== null) setDiscountAmount(parseFloat(val) || 0);
            }}
            className="p-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-indigo-700 shadow-xs transition"
          >
            <Percent className="w-4 h-4 text-indigo-600" /> Desconto
          </button>

          {/* Contingência SEFAZ Toggle */}
          <button
            onClick={() => setIsContingency(!isContingency)}
            className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border shadow-xs transition ${
              isContingency
                ? 'bg-amber-100 text-amber-900 border-amber-300 ring-1 ring-amber-400'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
            title="Ativar emissão em contingência quando a SEFAZ estiver offline"
          >
            <WifiOff className={`w-4 h-4 ${isContingency ? 'text-amber-600 animate-pulse' : 'text-slate-500'}`} />
            <span>{isContingency ? 'Contingência ON' : 'SEFAZ Normal'}</span>
          </button>
        </div>

        {/* Product Search Form */}
        <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Barcode className="absolute left-3.5 top-3.5 w-5 h-5 text-amber-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="[F2] Digite o Nome, Código ou Bipe o Código de Barras..."
              className="w-full pl-11 pr-24 py-3 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-sky-500 focus:outline-hidden shadow-xs"
            />
            <button
              type="submit"
              className="absolute right-2 top-2 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
            >
              <Search className="w-3.5 h-3.5" /> Buscar
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowCameraScannerModal(true)}
            className="p-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center transition shrink-0 shadow-xs"
            title="Escanear Código de Barras com Câmera"
          >
            <Camera className="w-5 h-5 font-bold" />
          </button>
        </form>

        {/* Product Catalog Grid */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex justify-between">
            <span>Catálogo Rápido de Itens ({filteredProducts.length})</span>
            <span>Clique para Adicionar</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => handleAddProduct(product, 1)}
                className="bg-white hover:bg-sky-50/50 border border-slate-200/90 hover:border-sky-400 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between group shadow-xs"
              >
                <div>
                  <div className="flex justify-between items-start gap-1">
                    <span className="font-bold text-xs text-slate-900 line-clamp-2 leading-tight">
                      {product.name}
                    </span>
                    {product.segmentData?.isWeightedScale && (
                      <Scale className="w-3.5 h-3.5 text-amber-500 shrink-0" title="Balança / Peso" />
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Cód: {product.code} | Estoque: {product.stock} {product.unit}
                  </span>
                </div>

                <div className="mt-2 flex justify-between items-center pt-2 border-t border-slate-100">
                  <span className="font-extrabold text-sm text-emerald-700">
                    R$ {product.salePrice.toFixed(2)}
                  </span>
                  <span className="p-1 bg-sky-50 text-sky-600 rounded-md group-hover:bg-sky-600 group-hover:text-white transition">
                    <Plus className="w-3.5 h-3.5 font-black" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Active Cart / Checkout Area */}
      <div className="w-full lg:w-5/12 bg-white border-l border-slate-200 p-4 flex flex-col h-full space-y-3">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="font-black text-sm text-slate-900">Cupom Atual do Caixa</h2>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {cart.length} {cart.length === 1 ? 'item' : 'itens'}
          </span>
        </div>

        {/* Customer / CPF Component */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 flex-1">
            <User className="w-4 h-4 text-indigo-600 shrink-0" />
            <select
              value={selectedCustomer?.id || ''}
              onChange={(e) => {
                const found = customers.find((c) => c.id === e.target.value);
                setSelectedCustomer(found || null);
              }}
              className="bg-transparent font-semibold text-slate-800 focus:outline-hidden text-xs w-full"
            >
              <option value="" className="bg-white text-slate-700">
                [F4] Consumidor Não Identificado
              </option>
              {customers.map((c) => (
                <option key={c.id} value={c.id} className="bg-white text-slate-900">
                  {c.name} ({c.document})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cart Items Table */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-xs">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12 space-y-2">
              <Barcode className="w-12 h-12 text-slate-300" />
              <p>Nenhum item no caixa. Bipe ou selecione ao lado.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.productId}
                className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex items-center justify-between"
              >
                <div className="flex-1 pr-2">
                  <span className="font-bold text-slate-900 block text-xs">{item.name}</span>
                  <span className="text-[10px] text-slate-500">
                    {item.qty} {item.unit} x R$ {item.unitPrice.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-white rounded-lg p-0.5 border border-slate-200">
                    <button
                      onClick={() => handleUpdateQty(item.productId, item.qty - 1)}
                      className="p-1 text-slate-500 hover:text-slate-900"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2 font-bold text-slate-900 text-xs">{item.qty}</span>
                    <button
                      onClick={() => handleUpdateQty(item.productId, item.qty + 1)}
                      className="p-1 text-slate-500 hover:text-slate-900"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="font-extrabold text-slate-900 text-xs w-16 text-right">
                    R$ {item.total.toFixed(2)}
                  </span>

                  <button
                    onClick={() => handleRemoveItem(item.productId)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Payment Method Selector */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Forma de Pagamento
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'pix', label: 'Pix QR', icon: <QrCode className="w-3.5 h-3.5 text-emerald-600" /> },
              { id: 'dinheiro', label: 'Dinheiro', icon: <DollarSign className="w-3.5 h-3.5 text-amber-600" /> },
              { id: 'cartao_credito', label: 'Crédito', icon: <CreditCard className="w-3.5 h-3.5 text-indigo-600" /> },
              { id: 'cartao_debito', label: 'Débito', icon: <CreditCard className="w-3.5 h-3.5 text-sky-600" /> },
              { id: 'fiado', label: 'Fiado', icon: <User className="w-3.5 h-3.5 text-rose-600" /> },
              { id: 'boleto', label: 'Boleto', icon: <Printer className="w-3.5 h-3.5 text-amber-600" /> },
            ].map((method) => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                className={`p-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                  paymentMethod === method.id
                    ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {method.icon}
                <span>{method.label}</span>
              </button>
            ))}
          </div>

          {paymentMethod === 'dinheiro' && (
            <div className="pt-2 flex gap-2">
              <input
                type="number"
                step="0.01"
                value={amountReceived || ''}
                onChange={(e) => setAmountReceived(parseFloat(e.target.value) || 0)}
                placeholder="Valor Recebido R$"
                className="w-1/2 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-900"
              />
              <div className="w-1/2 p-1.5 bg-white rounded-lg border border-slate-200 text-xs flex justify-between items-center">
                <span className="text-slate-500">Troco:</span>
                <span className="font-extrabold text-emerald-700">R$ {changeDue.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Totals & Submit NFCe */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span>R$ {cartSubtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-rose-600 font-bold">
                <span>Desconto Aplicado:</span>
                <span>- R$ {discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-black text-slate-900 pt-1 border-t border-slate-200">
              <span>TOTAL A PAGAR:</span>
              <span className="text-emerald-700">R$ {cartNetTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              disabled={cart.length === 0}
              onClick={handleFinishSale}
              className="py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-white" />
              <span>[F10] Emitir NFC-e</span>
            </button>

            <button
              disabled={cart.length === 0}
              onClick={handleStartSmartPos}
              className="py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition flex items-center justify-center gap-1.5 border border-indigo-400/30"
            >
              <Smartphone className="w-4 h-4 text-amber-300" />
              <span>Cobrar no Smart POS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Weighted Scale Modal */}
      {weighingProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl p-6 max-w-sm w-full border border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm flex items-center gap-2 text-amber-400">
                <Scale className="w-5 h-5" /> Venda por Balança / Peso (kg)
              </h3>
              <button onClick={() => setWeighingProduct(null)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <p className="font-extrabold text-base text-white">{weighingProduct.name}</p>
              <p className="text-xs text-slate-400">
                Preço por kg: R$ {weighingProduct.salePrice.toFixed(2)}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Peso / Quantidade (kg):
              </label>
              <input
                type="number"
                step="0.05"
                value={weightKg}
                onChange={(e) => setWeightKg(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 font-extrabold text-lg rounded-xl text-emerald-400 text-center"
              />
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
              <span className="text-xs text-slate-400 block">Total do Item:</span>
              <span className="text-xl font-black text-emerald-400">
                R$ {(weighingProduct.salePrice * weightKg).toFixed(2)}
              </span>
            </div>

            <button
              onClick={handleConfirmWeight}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl"
            >
              Adicionar ao Caixa
            </button>
          </div>
        </div>
      )}

      {/* Sangria Modal */}
      {showSangriaModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl p-6 max-w-md w-full border border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-rose-400 flex items-center gap-2">
                <MinusCircle className="w-5 h-5" /> Retirada de Caixa (Sangria)
              </h3>
              <button onClick={() => setShowSangriaModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Valor Retirado (R$):
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={transAmount || ''}
                  onChange={(e) => setTransAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-rose-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Motivo da Sangria:
                </label>
                <input
                  type="text"
                  value={transReason}
                  onChange={(e) => setTransReason(e.target.value)}
                  placeholder="Ex: Depósito em cofre, pagamento de fornecedor"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>
            </div>

            <button
              onClick={() => {
                if (transAmount > 0 && transReason) {
                  onAddTransaction('sangria', transAmount, transReason);
                  setShowSangriaModal(false);
                }
              }}
              className="w-full py-3 bg-rose-600 hover:bg-rose-500 font-bold text-xs uppercase tracking-wider rounded-xl"
            >
              Confirmar Sangria
            </button>
          </div>
        </div>
      )}

      {/* Suprimento Modal */}
      {showSuprimentoModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl p-6 max-w-md w-full border border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-emerald-400 flex items-center gap-2">
                <PlusCircle className="w-5 h-5" /> Entrada de Troco (Suprimento)
              </h3>
              <button onClick={() => setShowSuprimentoModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Valor Adicionado (R$):
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={transAmount || ''}
                  onChange={(e) => setTransAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-emerald-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Motivo do Suprimento:
                </label>
                <input
                  type="text"
                  value={transReason}
                  onChange={(e) => setTransReason(e.target.value)}
                  placeholder="Ex: Reforço de troco para o caixa"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>
            </div>

            <button
              onClick={() => {
                if (transAmount > 0 && transReason) {
                  onAddTransaction('suprimento', transAmount, transReason);
                  setShowSuprimentoModal(false);
                }
              }}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 font-bold text-xs uppercase tracking-wider rounded-xl"
            >
              Confirmar Suprimento
            </button>
          </div>
        </div>
      )}

      {/* Smart POS Maquininha Terminal Simulator Modal */}
      {showSmartPosModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 text-white rounded-3xl p-6 max-w-sm w-full border border-indigo-500/40 shadow-2xl space-y-5 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-amber-400 to-emerald-400"></div>

            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-amber-400" />
                <span className="font-extrabold text-xs tracking-wider uppercase text-slate-300">
                  SMART POS TERMINAL TEF
                </span>
              </div>
              <button onClick={() => setShowSmartPosModal(false)} className="text-slate-500 hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">VALOR A COBRAR</p>
              <p className="text-3xl font-black text-emerald-400">R$ {cartNetTotal.toFixed(2)}</p>
              <p className="text-[11px] text-slate-400">
                Integrado via Android POS SDK (Stone / Mercado Pago / PagSeguro)
              </p>
            </div>

            {smartPosStep === 'waiting_card' && (
              <div className="space-y-4 py-2">
                <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400 animate-pulse">
                  <CreditCard className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">APROXIME OU INSIRA O CARTÃO</h4>
                  <p className="text-xs text-slate-400 mt-1">Aguardando leitura por Contactless (NFC) ou Chip...</p>
                </div>
                <button
                  onClick={() => setSmartPosStep('pin_entry')}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition"
                >
                  Simular Leitura do Cartão
                </button>
              </div>
            )}

            {smartPosStep === 'pin_entry' && (
              <div className="space-y-4 py-2">
                <div className="w-12 h-12 bg-amber-500/10 rounded-2xl border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                  <KeyRound className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">DIGITE A SENHA NO TECLADO</h4>
                  <p className="text-xs text-slate-400 mt-1">Insira 4 dígitos do cartão do cliente:</p>
                </div>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-lg ${
                        smartPosPin.length >= i
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                          : 'bg-slate-900 border-slate-800 text-slate-600'
                      }`}
                    >
                      {smartPosPin.length >= i ? '•' : ''}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-1.5 max-w-[200px] mx-auto text-xs font-bold">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((num) => (
                    <button
                      key={num}
                      onClick={() => {
                        if (num === 'C') setSmartPosPin('');
                        else if (num === 'OK') {
                          if (smartPosPin.length === 4) {
                            setSmartPosStep('authorizing');
                            setTimeout(() => {
                              setSmartPosStep('printing');
                              setTimeout(() => {
                                setSmartPosStep('success');
                                setTimeout(() => {
                                  handleFinishSale();
                                  setShowSmartPosModal(false);
                                }, 1200);
                              }, 1000);
                            }, 1200);
                          }
                        } else if (smartPosPin.length < 4) {
                          setSmartPosPin((prev) => prev + num);
                        }
                      }}
                      className="p-2.5 bg-slate-900 hover:bg-slate-800 rounded-lg border border-slate-800 text-slate-200"
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {smartPosStep === 'authorizing' && (
              <div className="space-y-3 py-6">
                <div className="w-12 h-12 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto"></div>
                <h4 className="font-bold text-sm text-indigo-400">AUTORIZANDO TEF ADQUIRENTE...</h4>
                <p className="text-xs text-slate-400">Processando transação com a adquirente em tempo real.</p>
              </div>
            )}

            {smartPosStep === 'printing' && (
              <div className="space-y-3 py-6">
                <Printer className="w-10 h-10 text-amber-400 animate-bounce mx-auto" />
                <h4 className="font-bold text-sm text-amber-400">IMPRIMINDO NFC-e NA BOBINA TÉRMICA...</h4>
                <p className="text-xs text-slate-400">Impressora interna do Smart POS emite a nota fiscal.</p>
              </div>
            )}

            {smartPosStep === 'success' && (
              <div className="space-y-3 py-6 bg-emerald-500/10 rounded-2xl border border-emerald-500/30">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="font-black text-base text-emerald-400">TRANSAÇÃO APROVADA!</h4>
                <p className="text-xs text-emerald-200">Venda gravada e NFC-e emitida com sucesso.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Camera Barcode Scanner Modal */}
      {showCameraScannerModal && (
        <CameraScannerModal
          products={products}
          onScanBarcode={(barcode) => {
            setSearchTerm(barcode);
            const found = products.find((p) => p.barcode === barcode);
            if (found) {
              handleAddProduct(found, 1);
            }
          }}
          onClose={() => setShowCameraScannerModal(false)}
        />
      )}
    </div>
  );
};
