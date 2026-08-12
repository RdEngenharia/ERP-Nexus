import React, { useState } from 'react';
import { Product, SystemConfig } from '../../types';
import { Store, ShoppingBag, MessageSquare, Plus, Minus, Trash2, CheckCircle2 } from 'lucide-react';

interface VitrineWhatsAppModuleProps {
  products: Product[];
  systemConfig: SystemConfig;
}

export const VitrineWhatsAppModule: React.FC<VitrineWhatsAppModuleProps> = ({
  products,
  systemConfig,
}) => {
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentType, setPaymentType] = useState('Pix');

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, qty: newQty } : item))
    );
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.product.salePrice * item.qty, 0);

  const handleSendOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const itemsText = cart
      .map((i) => `• ${i.qty}x *${i.product.name}* - R$ ${(i.product.salePrice * i.qty).toFixed(2)}`)
      .join('\n');

    const message = `*NOVO PEDIDO - ${systemConfig.tradeName.toUpperCase()}*\n\n*Cliente:* ${customerName}\n*Endereço:* ${deliveryAddress}\n*Pagamento:* ${paymentType}\n\n*ITENS DO PEDIDO:*\n${itemsText}\n\n*TOTAL:* R$ ${cartTotal.toFixed(2)}\n\nAguardando confirmação!`;

    const phoneClean = systemConfig.phone.replace(/\D/g, '');
    window.open(
      `https://wa.me/${phoneClean || '5511988887777'}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Catálogo Digital Vitrine via WhatsApp
            </h2>
            <p className="text-xs text-slate-500">
              Link de cardápio / catálogo online com envio direto para o WhatsApp da loja.
            </p>
          </div>
        </div>

        <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-emerald-600" /> WHATSAPP ATIVO
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Showcase Grid */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-sm text-slate-900">
            Produtos em Destaque na Vitrine
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex gap-3 shadow-xs hover:shadow-md transition"
              >
                {prod.image ? (
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-20 h-20 object-cover rounded-xl border border-slate-100 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-400 shrink-0">
                    NEXUS
                  </div>
                )}

                <div className="flex flex-col justify-between flex-1">
                  <div>
                    <span className="font-extrabold text-xs text-slate-900 block leading-tight">
                      {prod.name}
                    </span>
                    <span className="text-[10px] text-slate-500">{prod.category}</span>
                  </div>

                  <div className="flex justify-between items-center mt-2">
                    <span className="font-black text-emerald-700 text-sm">
                      R$ {prod.salePrice.toFixed(2)}
                    </span>
                    <button
                      onClick={() => addToCart(prod)}
                      className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 transition shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5 text-white" /> Adicionar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* WhatsApp Cart Checkout */}
        <div className="bg-sky-50/90 text-slate-900 p-5 rounded-2xl border border-sky-200 space-y-4 h-fit sticky top-20 shadow-xs">
          <div className="flex items-center gap-2 border-b border-sky-200 pb-3">
            <ShoppingBag className="w-5 h-5 text-sky-700" />
            <h3 className="font-black text-sm text-slate-900">Carrinho do WhatsApp</h3>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs font-mono">
            {cart.length === 0 ? (
              <p className="text-slate-500 text-center py-6">Seu carrinho está vazio.</p>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product.id}
                  className="bg-white p-2.5 rounded-xl border border-sky-200 flex justify-between items-center shadow-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900 block">{item.product.name}</span>
                    <span className="text-[10px] text-slate-500">
                      R$ {item.product.salePrice.toFixed(2)} x {item.qty}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateQty(item.product.id, item.qty - 1)}
                      className="p-1 text-slate-500 hover:text-slate-900"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-sky-800">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.product.id, item.qty + 1)}
                      className="p-1 text-slate-500 hover:text-slate-900"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendOrder} className="space-y-3 pt-2 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Seu Nome:</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ex: Maria Souza"
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-semibold text-slate-900 focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Endereço de Entrega:
              </label>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Rua, número, bairro..."
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-semibold text-slate-900 focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>

            <div className="pt-2 border-t border-sky-200 flex justify-between items-center">
              <span className="font-bold text-slate-700">Total do Pedido:</span>
              <span className="text-lg font-black text-emerald-700">R$ {cartTotal.toFixed(2)}</span>
            </div>

            <button
              type="submit"
              disabled={cart.length === 0}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xs transition flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-white" /> Enviar Pedido via WhatsApp
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
