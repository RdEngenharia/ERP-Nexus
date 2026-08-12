import React, { useState } from 'react';
import { Comanda, ServiceOrder, SegmentPreset, Product, User } from '../../types';
import {
  Utensils,
  Wrench,
  Plus,
  CheckCircle,
  Clock,
  Car,
  UserCheck,
  Send,
  DollarSign,
  FileText,
  X,
  Trash2,
} from 'lucide-react';

interface ComandasOSModuleProps {
  comandas: Comanda[];
  serviceOrders: ServiceOrder[];
  products: Product[];
  users?: User[];
  segment?: SegmentPreset;
  onUpdateComanda?: (comanda: Comanda) => void;
  onAddComanda?: (comanda: Comanda) => void;
  onUpdateOS?: (os: ServiceOrder) => void;
  onAddOS?: (os: ServiceOrder) => void;
}

export const ComandasOSModule: React.FC<ComandasOSModuleProps> = ({
  comandas,
  serviceOrders,
  products,
  users = [],
  segment = 'mercado',
  onUpdateComanda,
  onAddComanda,
  onUpdateOS,
  onAddOS,
}) => {
  const isOficina = segment === 'oficina';

  // State for adding item to Comanda
  const [selectedComanda, setSelectedComanda] = useState<Comanda | null>(null);
  const [addItemProductId, setAddItemProductId] = useState<string>('');
  const [addItemQty, setAddItemQty] = useState<number>(1);

  // State for OS modal
  const [showNewOSModal, setShowNewOSModal] = useState(false);
  const [osCustomer, setOsCustomer] = useState('');
  const [osPhone, setOsPhone] = useState('');
  const [osPlate, setOsPlate] = useState('');
  const [osModel, setOsModel] = useState('');
  const [osKm, setOsKm] = useState('');
  const [osTechnician, setOsTechnician] = useState('');
  const [osProblem, setOsProblem] = useState('');

  const handleCreateNewComanda = () => {
    const num = prompt('Digite o número da Comanda ou Mesa (ex: Mesa 05 ou Comanda 12):');
    if (!num) return;
    const newCmd: Comanda = {
      id: `cmd-${Date.now()}`,
      number: num,
      tableOrName: `Atendimento ${num}`,
      type: num.toLowerCase().includes('mesa') ? 'mesa' : 'comanda',
      items: [],
      totalAmount: 0,
      status: 'aberta',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (onAddComanda) onAddComanda(newCmd);
  };

  const handleAddItemToComanda = () => {
    if (!selectedComanda || !addItemProductId) return;
    const prod = products.find((p) => p.id === addItemProductId);
    if (!prod) return;

    const newItem = {
      id: `ci-${Date.now()}`,
      productId: prod.id,
      name: prod.name,
      qty: addItemQty,
      unitPrice: prod.salePrice,
      total: prod.salePrice * addItemQty,
      addedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedItems = [...selectedComanda.items, newItem];
    const updatedTotal = updatedItems.reduce((acc, i) => acc + i.total, 0);

    const updatedCmd: Comanda = {
      ...selectedComanda,
      items: updatedItems,
      totalAmount: updatedTotal,
      updatedAt: new Date().toISOString(),
    };

    if (onUpdateComanda) onUpdateComanda(updatedCmd);
    setSelectedComanda(updatedCmd);
    setAddItemProductId('');
    setAddItemQty(1);
  };

  const handleCreateOS = (e: React.FormEvent) => {
    e.preventDefault();
    const newOs: ServiceOrder = {
      id: `os-${Date.now()}`,
      osNumber: `OS-2026-${Math.floor(100 + Math.random() * 900)}`,
      customerName: osCustomer,
      customerPhone: osPhone,
      vehiclePlate: osPlate,
      vehicleModel: osModel,
      vehicleKm: osKm,
      technicianName: osTechnician || 'Roberto Souza (Gerente / Técnico)',
      problemDescription: osProblem,
      items: [],
      totalAmount: 0,
      status: 'orcamento',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (onAddOS) onAddOS(newOs);
    setShowNewOSModal(false);
    setOsCustomer('');
    setOsPhone('');
    setOsPlate('');
    setOsModel('');
    setOsKm('');
    setOsProblem('');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            {isOficina ? (
              <Wrench className="w-6 h-6 text-indigo-600" />
            ) : (
              <Utensils className="w-6 h-6 text-amber-600" />
            )}
            <h2 className="text-lg font-black text-slate-900">
              {isOficina ? 'Ordens de Serviço (O.S)' : 'Comandas Digitais & Controle de Mesas'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isOficina
              ? 'Controle de placas, veículos, serviços de mão de obra e peças.'
              : 'Atendimento por mesas e comandas com lançamento rápido.'}
          </p>
        </div>

        <div>
          {isOficina ? (
            <button
              onClick={() => setShowNewOSModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition"
            >
              <Plus className="w-4 h-4" /> Nova Ordem de Serviço
            </button>
          ) : (
            <button
              onClick={handleCreateNewComanda}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition"
            >
              <Plus className="w-4 h-4" /> Abrir Nova Comanda / Mesa
            </button>
          )}
        </div>
      </div>

      {!isOficina ? (
        /* PADARIA / RESTAURANTE: Comandas Board */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {comandas.map((cmd) => (
            <div
              key={cmd.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 hover:border-amber-400 transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-black text-base text-slate-900 block">{cmd.number}</span>
                  <span className="text-xs text-slate-500 font-semibold">{cmd.tableOrName}</span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                  {cmd.status.toUpperCase()}
                </span>
              </div>

              {/* Items Summary */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs max-h-36 overflow-y-auto">
                {cmd.items.length === 0 ? (
                  <p className="text-slate-400 text-[11px] text-center py-2">
                    Nenhum item lançado nesta comanda.
                  </p>
                ) : (
                  cmd.items.map((item) => (
                    <div key={item.id} className="flex justify-between font-mono text-[11px]">
                      <span>
                        {item.qty}x {item.name}
                      </span>
                      <span className="font-bold text-slate-900">R$ {item.total.toFixed(2)}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Total Acumulado</span>
                  <span className="text-lg font-black text-emerald-700">
                    R$ {cmd.totalAmount.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => setSelectedComanda(cmd)}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" /> Lançar Itens
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* OFICINA MECÂNICA: Service Orders Board */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                <th className="py-3 px-4">Nº OS</th>
                <th className="py-3 px-4">Cliente / Contato</th>
                <th className="py-3 px-4">Veículo & Placa</th>
                <th className="py-3 px-4">Técnico Mecânico</th>
                <th className="py-3 px-4">Problema Relatado</th>
                <th className="py-3 px-4">Valor Total</th>
                <th className="py-3 px-4 text-center">Status OS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {serviceOrders.map((os) => (
                <tr key={os.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4 font-mono font-bold text-indigo-700">{os.osNumber}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 block">{os.customerName}</span>
                    <span className="text-[10px] text-slate-500">{os.customerPhone}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-800 block flex items-center gap-1">
                      <Car className="w-3.5 h-3.5 text-indigo-500" /> {os.vehicleModel}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      Placa: <b>{os.vehiclePlate}</b> ({os.vehicleKm})
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-700">{os.technicianName}</td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                    {os.problemDescription}
                  </td>
                  <td className="py-3 px-4 font-black text-emerald-700">
                    R$ {os.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                      {os.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Comanda Add Items Modal */}
      {selectedComanda && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Lançar Itens na {selectedComanda.number}
                </h3>
                <p className="text-xs text-slate-500">{selectedComanda.tableOrName}</p>
              </div>
              <button onClick={() => setSelectedComanda(null)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Selecione o Produto:
                  </label>
                  <select
                    value={addItemProductId}
                    onChange={(e) => setAddItemProductId(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                  >
                    <option value="">-- Escolher Produto --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} - R$ {p.salePrice.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Qtd:</label>
                  <input
                    type="number"
                    value={addItemQty}
                    onChange={(e) => setAddItemQty(parseInt(e.target.value) || 1)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                  />
                </div>
              </div>

              <button
                onClick={handleAddItemToComanda}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition"
              >
                + Adicionar Item na Comanda
              </button>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1.5 text-xs font-mono">
              {selectedComanda.items.map((it) => (
                <div
                  key={it.id}
                  className="p-2 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center"
                >
                  <span>
                    {it.qty}x {it.name}
                  </span>
                  <span className="font-bold text-slate-900">R$ {it.total.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
              <span className="font-bold text-sm text-slate-900">
                Total: R$ {selectedComanda.totalAmount.toFixed(2)}
              </span>
              <button
                onClick={() => setSelectedComanda(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl"
              >
                Salvar Comanda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New OS Modal (Oficina) */}
      {showNewOSModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Abertura de Ordem de Serviço (O.S)</h3>
              <button onClick={() => setShowNewOSModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOS} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nome do Cliente:</label>
                  <input
                    type="text"
                    required
                    value={osCustomer}
                    onChange={(e) => setOsCustomer(e.target.value)}
                    placeholder="Ex: João Silva"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Telefone WhatsApp:</label>
                  <input
                    type="text"
                    required
                    value={osPhone}
                    onChange={(e) => setOsPhone(e.target.value)}
                    placeholder="(11) 98888-7777"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Placa Veículo:</label>
                  <input
                    type="text"
                    required
                    value={osPlate}
                    onChange={(e) => setOsPlate(e.target.value)}
                    placeholder="ABC-1234"
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Modelo Veículo:</label>
                  <input
                    type="text"
                    required
                    value={osModel}
                    onChange={(e) => setOsModel(e.target.value)}
                    placeholder="Onix 1.0 2022"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">KM Atual:</label>
                  <input
                    type="text"
                    value={osKm}
                    onChange={(e) => setOsKm(e.target.value)}
                    placeholder="45.000 km"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Mecânico / Técnico:</label>
                <select
                  value={osTechnician}
                  onChange={(e) => setOsTechnician(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg font-semibold"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name} ({u.roleLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Problema Relatado / O.S:</label>
                <textarea
                  required
                  rows={3}
                  value={osProblem}
                  onChange={(e) => setOsProblem(e.target.value)}
                  placeholder="Descreva as queixas do cliente..."
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition"
              >
                Abrir Ordem de Serviço
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
