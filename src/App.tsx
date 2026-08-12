import React, { useState, useEffect } from 'react';
import {
  SegmentPreset,
  User,
  Product,
  Customer,
  Supplier,
  Sale,
  CashRegisterSession,
  Comanda,
  ServiceOrder,
  NFCeConfig,
  BankCredential,
  Boleto,
  FinancialAccount,
  FiadoRecord,
  SellerCommission,
  DevLog,
  SystemConfig,
  PaymentMethod,
} from './types';

import {
  INITIAL_SYSTEM_CONFIG,
  INITIAL_USERS,
  INITIAL_PRODUCTS,
  INITIAL_CUSTOMERS,
  INITIAL_SUPPLIERS,
  INITIAL_SALES,
  INITIAL_CAIXA_SESSION,
  INITIAL_COMANDAS,
  INITIAL_SERVICE_ORDERS,
  INITIAL_NFCE_CONFIG,
  INITIAL_BANK_CREDENTIALS,
  INITIAL_BOLETOS,
  INITIAL_FINANCIAL_ACCOUNTS,
  INITIAL_FIADOS,
  INITIAL_COMMISSIONS,
  INITIAL_DEV_LOGS,
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
  resetAllToDefaults,
} from './services/mockData';

// Layout
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';

// Modules
import { DashboardModule } from './components/modules/DashboardModule';
import { PDVModule } from './components/modules/PDVModule';
import { EstoqueModule } from './components/modules/EstoqueModule';
import { ComandasOSModule } from './components/modules/ComandasOSModule';
import { FinanceiroDREModule } from './components/modules/FinanceiroDREModule';
import { BoletosModule } from './components/modules/BoletosModule';
import { FiscalModule } from './components/modules/FiscalModule';
import { FiadosComissoesModule } from './components/modules/FiadosComissoesModule';
import { CadastrosModule } from './components/modules/CadastrosModule';
import { VitrineWhatsAppModule } from './components/modules/VitrineWhatsAppModule';
import { UsuariosModule } from './components/modules/UsuariosModule';
import { AndroidArchitectModule } from './components/modules/AndroidArchitectModule';

// Modals
import { PrintNFCeModal } from './components/modals/PrintNFCeModal';
import { PrintBoletoModal } from './components/modals/PrintBoletoModal';
import { CaixaFechamentoModal } from './components/modals/CaixaFechamentoModal';
import { DevPanelModal } from './components/modals/DevPanelModal';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard');

  // Core Persistent State
  const [systemConfig, setSystemConfig] = useState<SystemConfig>(() =>
    loadFromStorage(STORAGE_KEYS.SYSTEM_CONFIG, INITIAL_SYSTEM_CONFIG)
  );

  const [users, setUsers] = useState<User[]>(() =>
    loadFromStorage(STORAGE_KEYS.USERS, INITIAL_USERS)
  );

  const [activeUser, setActiveUser] = useState<User>(() => {
    const list = loadFromStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
    return list[0] || INITIAL_USERS[0];
  });

  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );

  const [customers, setCustomers] = useState<Customer[]>(() =>
    loadFromStorage(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS)
  );

  const [suppliers, setSuppliers] = useState<Supplier[]>(() =>
    loadFromStorage(STORAGE_KEYS.SUPPLIERS, INITIAL_SUPPLIERS)
  );

  const [sales, setSales] = useState<Sale[]>(() =>
    loadFromStorage(STORAGE_KEYS.SALES, INITIAL_SALES)
  );

  const [caixaSession, setCaixaSession] = useState<CashRegisterSession>(() =>
    loadFromStorage(STORAGE_KEYS.CAIXA_SESSION, INITIAL_CAIXA_SESSION)
  );

  const [comandas, setComandas] = useState<Comanda[]>(() =>
    loadFromStorage(STORAGE_KEYS.COMANDAS, INITIAL_COMANDAS)
  );

  const [serviceOrders, setServiceOrders] = useState<ServiceOrder[]>(() =>
    loadFromStorage(STORAGE_KEYS.SERVICE_ORDERS, INITIAL_SERVICE_ORDERS)
  );

  const [nfceConfig, setNfceConfig] = useState<NFCeConfig>(() =>
    loadFromStorage(STORAGE_KEYS.NFCE_CONFIG, INITIAL_NFCE_CONFIG)
  );

  const [bankCredentials] = useState<BankCredential[]>(() =>
    loadFromStorage(STORAGE_KEYS.BANK_CREDENTIALS, INITIAL_BANK_CREDENTIALS)
  );

  const [boletos, setBoletos] = useState<Boleto[]>(() =>
    loadFromStorage(STORAGE_KEYS.BOLETOS, INITIAL_BOLETOS)
  );

  const [financialAccounts, setFinancialAccounts] = useState<FinancialAccount[]>(() =>
    loadFromStorage(STORAGE_KEYS.FINANCIAL_ACCOUNTS, INITIAL_FINANCIAL_ACCOUNTS)
  );

  const [fiados, setFiados] = useState<FiadoRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.FIADOS, INITIAL_FIADOS)
  );

  const [commissions, setCommissions] = useState<SellerCommission[]>(() =>
    loadFromStorage(STORAGE_KEYS.COMMISSIONS, INITIAL_COMMISSIONS)
  );

  const [devLogs, setDevLogs] = useState<DevLog[]>(() =>
    loadFromStorage(STORAGE_KEYS.DEV_LOGS, INITIAL_DEV_LOGS)
  );

  // Active Print & Modal States
  const [printSale, setPrintSale] = useState<Sale | null>(null);
  const [printBoleto, setPrintBoleto] = useState<Boleto | null>(null);
  const [showCaixaFechamento, setShowCaixaFechamento] = useState(false);
  const [showDevPanel, setShowDevPanel] = useState(false);

  // Sync state changes to LocalStorage
  useEffect(() => saveToStorage(STORAGE_KEYS.SYSTEM_CONFIG, systemConfig), [systemConfig]);
  useEffect(() => saveToStorage(STORAGE_KEYS.USERS, users), [users]);
  useEffect(() => saveToStorage(STORAGE_KEYS.PRODUCTS, products), [products]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CUSTOMERS, customers), [customers]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SUPPLIERS, suppliers), [suppliers]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SALES, sales), [sales]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CAIXA_SESSION, caixaSession), [caixaSession]);
  useEffect(() => saveToStorage(STORAGE_KEYS.COMANDAS, comandas), [comandas]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SERVICE_ORDERS, serviceOrders), [serviceOrders]);
  useEffect(() => saveToStorage(STORAGE_KEYS.NFCE_CONFIG, nfceConfig), [nfceConfig]);
  useEffect(() => saveToStorage(STORAGE_KEYS.BOLETOS, boletos), [boletos]);
  useEffect(() => saveToStorage(STORAGE_KEYS.FINANCIAL_ACCOUNTS, financialAccounts), [financialAccounts]);
  useEffect(() => saveToStorage(STORAGE_KEYS.FIADOS, fiados), [fiados]);
  useEffect(() => saveToStorage(STORAGE_KEYS.COMMISSIONS, commissions), [commissions]);
  useEffect(() => saveToStorage(STORAGE_KEYS.DEV_LOGS, devLogs), [devLogs]);

  // Real-time Multi-Terminal Storage Sync across tabs/caixas
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key === STORAGE_KEYS.PRODUCTS && e.newValue) {
        try { setProducts(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.SALES && e.newValue) {
        try { setSales(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.CAIXA_SESSION && e.newValue) {
        try { setCaixaSession(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.COMANDAS && e.newValue) {
        try { setComandas(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.SERVICE_ORDERS && e.newValue) {
        try { setServiceOrders(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.FINANCIAL_ACCOUNTS && e.newValue) {
        try { setFinancialAccounts(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Helper log generator
  const logEvent = (type: DevLog['type'], message: string, details?: string) => {
    const newLog: DevLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      message,
      details,
    };
    setDevLogs((prev) => [newLog, ...prev]);
  };

  // Handlers
  const handleSegmentChange = (newSegment: SegmentPreset) => {
    let tradeName = 'Nexus ERP Comercio';
    if (newSegment === 'padaria') tradeName = 'Panificadora & Conveniência Nexus';
    if (newSegment === 'oficina') tradeName = 'Nexus Auto Center & Oficina';
    if (newSegment === 'supermercado') tradeName = 'Supermercado & Varejo Nexus';
    if (newSegment === 'geral') tradeName = 'Nexus Comercio e Serviços';

    setSystemConfig((prev) => ({
      ...prev,
      segment: newSegment,
      tradeName,
    }));
    logEvent('info', `Segmento alterado para: ${newSegment.toUpperCase()}`);
  };

  // Real-time Sale Completion with Stock Deduction & Financial DRE logging
  const handleCompleteSale = (newSale: Sale) => {
    // 1. Append sale
    setSales((prev) => [newSale, ...prev]);

    // 2. Real-time Stock Deduction
    setProducts((prev) =>
      prev.map((prod) => {
        const item = newSale.items.find((i) => i.productId === prod.id);
        if (item) {
          const newStock = Math.max(0, prod.stock - item.qty);
          return { ...prod, stock: newStock };
        }
        return prod;
      })
    );

    // 3. Update Caixa Session totals
    setCaixaSession((prev) => {
      const currentVal = prev.totalsByMethod[newSale.paymentMethod] || 0;
      return {
        ...prev,
        expectedBalance: prev.expectedBalance + newSale.netAmount,
        totalsByMethod: {
          ...prev.totalsByMethod,
          [newSale.paymentMethod]: currentVal + newSale.netAmount,
        },
      };
    });

    // 4. Log Fiado or Boleto if applicable
    if (newSale.paymentMethod === 'fiado' && newSale.customerId) {
      const newFiado: FiadoRecord = {
        id: `fd-${Date.now()}`,
        customerId: newSale.customerId,
        customerName: newSale.customerName || 'Cliente Balcão',
        customerPhone: '(11) 99999-8888',
        saleId: newSale.id,
        saleNumber: newSale.number,
        date: newSale.date,
        originalAmount: newSale.netAmount,
        paidAmount: 0,
        remainingAmount: newSale.netAmount,
        dueDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0],
        status: 'aberto',
      };
      setFiados((prev) => [newFiado, ...prev]);
    }

    logEvent('sefaz', `Venda ${newSale.number} realizada - R$ ${newSale.netAmount.toFixed(2)} [NFC-e Autorizada]`);
    setPrintSale(newSale);
  };

  // Sangria / Suprimento
  const handleAddCaixaTransaction = (
    type: 'sangria' | 'suprimento',
    amount: number,
    reason: string
  ) => {
    const newTx = {
      id: `tx-${Date.now()}`,
      type,
      amount,
      reason,
      time: new Date().toLocaleTimeString('pt-BR'),
      userName: activeUser.name,
    };

    setCaixaSession((prev) => ({
      ...prev,
      transactions: [...prev.transactions, newTx],
      expectedBalance:
        type === 'suprimento' ? prev.expectedBalance + amount : prev.expectedBalance - amount,
    }));

    logEvent('info', `${type.toUpperCase()} de R$ ${amount.toFixed(2)} - ${reason}`);
  };

  // Close Caixa Session
  const handleConfirmCaixaClose = (
    finalBalance: number,
    totalsEntered: Record<PaymentMethod, number>
  ) => {
    const diff = finalBalance - caixaSession.expectedBalance;
    setCaixaSession((prev) => ({
      ...prev,
      status: 'fechado',
      closedAt: new Date().toISOString(),
      closedBy: activeUser.name,
      finalBalance,
      difference: diff,
    }));

    setShowCaixaFechamento(false);
    logEvent(
      'info',
      `Caixa Fechado por ${activeUser.name}. Saldo contado: R$ ${finalBalance.toFixed(2)} | Diferença: R$ ${diff.toFixed(2)}`
    );
  };

  // Reset Data to Defaults
  const handleResetData = () => {
    resetAllToDefaults();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-sky-50/70 flex flex-col font-sans antialiased text-slate-900 select-none">
      {/* Top Persistent Header */}
      <Header
        systemConfig={systemConfig}
        activeUser={activeUser}
        onSegmentChange={handleSegmentChange}
        onOpenDevPanel={() => setShowDevPanel(true)}
        activeModule={activeTab}
      />

      {/* Main Body Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => {
            if (tab === 'dev_panel') {
              setShowDevPanel(true);
            } else {
              setActiveTab(tab);
            }
          }}
          segment={systemConfig.segment}
          currentUser={activeUser}
        />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50">
          {activeTab === 'dashboard' && (
            <DashboardModule
              sales={sales}
              products={products}
              caixaSession={caixaSession}
              segment={systemConfig.segment}
              onNavigate={(tab) => setActiveTab(tab)}
              onPrintNFCe={(sale) => setPrintSale(sale)}
            />
          )}

          {activeTab === 'pdv' && (
            <PDVModule
              products={products}
              customers={customers}
              caixaSession={caixaSession}
              nfceConfig={nfceConfig}
              segment={systemConfig.segment}
              onCompleteSale={handleCompleteSale}
              onOpenCaixaFechamento={() => setShowCaixaFechamento(true)}
              onAddTransaction={handleAddCaixaTransaction}
            />
          )}

          {activeTab === 'estoque' && (
            <EstoqueModule
              products={products}
              suppliers={suppliers}
              segment={systemConfig.segment}
              onUpdateProductStock={(productId, newStock) => {
                setProducts((prev) =>
                  prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
                );
              }}
              onAddProduct={(prod) => setProducts((prev) => [prod, ...prev])}
              onUpdateProduct={(prod) =>
                setProducts((prev) => prev.map((p) => (p.id === prod.id ? prod : p)))
              }
              onDeleteProduct={(id) => setProducts((prev) => prev.filter((p) => p.id !== id))}
            />
          )}

          {activeTab === 'comandas_os' && (
            <ComandasOSModule
              comandas={comandas}
              serviceOrders={serviceOrders}
              products={products}
              users={users}
              segment={systemConfig.segment}
              onAddComanda={(cmd) => setComandas((prev) => [cmd, ...prev])}
              onUpdateComanda={(cmd) =>
                setComandas((prev) => prev.map((c) => (c.id === cmd.id ? cmd : c)))
              }
              onAddOS={(os) => setServiceOrders((prev) => [os, ...prev])}
              onUpdateOS={(os) =>
                setServiceOrders((prev) => prev.map((o) => (o.id === os.id ? os : o)))
              }
            />
          )}

          {activeTab === 'financeiro_dre' && (
            <FinanceiroDREModule
              sales={sales}
              financialAccounts={financialAccounts}
              products={products}
              onAddAccount={(acc) => setFinancialAccounts((prev) => [acc, ...prev])}
              onAddFinancialAccount={(acc) => setFinancialAccounts((prev) => [acc, ...prev])}
              onUpdateFinancialAccount={(acc) =>
                setFinancialAccounts((prev) => prev.map((a) => (a.id === acc.id ? acc : a)))
              }
            />
          )}

          {activeTab === 'boletos' && (
            <BoletosModule
              boletos={boletos}
              bankCredentials={bankCredentials}
              customers={customers}
              onAddBoleto={(bol) => setBoletos((prev) => [bol, ...prev])}
              onPayBoleto={(id) =>
                setBoletos((prev) =>
                  prev.map((b) => (b.id === id ? { ...b, status: 'pago' } : b))
                )
              }
              onUpdateBoleto={(bol) =>
                setBoletos((prev) => prev.map((b) => (b.id === bol.id ? bol : b)))
              }
              onPrintBoleto={(bol) => setPrintBoleto(bol)}
            />
          )}

          {activeTab === 'fiscal' && (
            <FiscalModule
              nfceConfig={nfceConfig}
              sales={sales}
              onUpdateConfig={(cfg) => setNfceConfig(cfg)}
              onUpdateNFCeConfig={(cfg) => setNfceConfig(cfg)}
              onPrintNFCe={(sale) => setPrintSale(sale)}
            />
          )}

          {activeTab === 'fiados_comissoes' && (
            <FiadosComissoesModule
              fiados={fiados}
              commissions={commissions}
              customers={customers}
              sellers={users}
              onPayFiado={(id, amount) =>
                setFiados((prev) =>
                  prev.map((f) => {
                    if (f.id !== id) return f;
                    const remainingAmount = Math.max(0, f.remainingAmount - amount);
                    return {
                      ...f,
                      remainingAmount,
                      status: remainingAmount === 0 ? 'pago' : 'parcial',
                    };
                  })
                )
              }
              onPayCommission={(id) =>
                setCommissions((prev) =>
                  prev.map((c) => (c.id === id ? { ...c, status: 'pago' } : c))
                )
              }
              onUpdateFiado={(fd) =>
                setFiados((prev) => prev.map((f) => (f.id === fd.id ? fd : f)))
              }
              onUpdateCommission={(com) =>
                setCommissions((prev) => prev.map((c) => (c.id === com.id ? com : c)))
              }
            />
          )}

          {activeTab === 'cadastros' && (
            <CadastrosModule
              customers={customers}
              products={products}
              suppliers={suppliers}
              segment={systemConfig.segment}
              onAddCustomer={(cust) => setCustomers((prev) => [cust, ...prev])}
              onAddProduct={(prod) => setProducts((prev) => [prod, ...prev])}
              onAddSupplier={(sup) => setSuppliers((prev) => [sup, ...prev])}
              onUpdateCustomer={(cust) =>
                setCustomers((prev) => {
                  const exists = prev.some((c) => c.id === cust.id);
                  return exists ? prev.map((c) => (c.id === cust.id ? cust : c)) : [cust, ...prev];
                })
              }
              onUpdateProduct={(prod) =>
                setProducts((prev) => {
                  const exists = prev.some((p) => p.id === prod.id);
                  return exists ? prev.map((p) => (p.id === prod.id ? prod : p)) : [prod, ...prev];
                })
              }
              onUpdateSupplier={(sup) =>
                setSuppliers((prev) => {
                  const exists = prev.some((s) => s.id === sup.id);
                  return exists ? prev.map((s) => (s.id === sup.id ? sup : s)) : [sup, ...prev];
                })
              }
            />
          )}

          {activeTab === 'vitrine' && (
            <VitrineWhatsAppModule products={products} systemConfig={systemConfig} />
          )}

          {activeTab === 'android_arch' && <AndroidArchitectModule />}

          {activeTab === 'usuarios' && (
            <UsuariosModule
              users={users}
              currentUser={activeUser}
              onAddUser={(usr) => setUsers((prev) => [usr, ...prev])}
              onUpdateUser={(usr) =>
                setUsers((prev) => prev.map((u) => (u.id === usr.id ? usr : u)))
              }
              onSwitchUser={(usr) => {
                setActiveUser(usr);
                logEvent('info', `Sessão alterada para usuário: ${usr.name}`);
              }}
            />
          )}
        </main>
      </div>

      {/* MODALS */}
      {printSale && (
        <PrintNFCeModal
          sale={printSale}
          nfceConfig={nfceConfig}
          onClose={() => setPrintSale(null)}
        />
      )}

      {printBoleto && (
        <PrintBoletoModal boleto={printBoleto} onClose={() => setPrintBoleto(null)} />
      )}

      {showCaixaFechamento && (
        <CaixaFechamentoModal
          session={caixaSession}
          onConfirmClose={handleConfirmCaixaClose}
          onClose={() => setShowCaixaFechamento(false)}
        />
      )}

      {showDevPanel && (
        <DevPanelModal
          logs={devLogs}
          nfceConfig={nfceConfig}
          bankCredentials={bankCredentials}
          onClearLogs={() => setDevLogs([])}
          onResetData={handleResetData}
          onClose={() => setShowDevPanel(false)}
        />
      )}
    </div>
  );
}
