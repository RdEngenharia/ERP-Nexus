export type SegmentPreset = 'padaria' | 'oficina' | 'supermercado' | 'geral';

export type UserRole = 'admin_mestre' | 'operador_caixa' | 'gerente_estoque' | 'financeiro' | 'vendedor_tecnico';

export type PermissionKey =
  | 'pdv_vendas'
  | 'estoque_gerenciar'
  | 'compras_sugestao'
  | 'financeiro_dre'
  | 'boletos_emissao'
  | 'fiscal_nfce'
  | 'fiados_comissoes'
  | 'comandas_os'
  | 'vitrine_whatsapp'
  | 'usuarios_permissoes'
  | 'dev_logs';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  active: boolean;
  avatar?: string;
  permissions: PermissionKey[];
  phone?: string;
  isMaster?: boolean;
}

export type ProductUnit = 'un' | 'kg' | 'g' | 'l' | 'ml' | 'cx' | 'pacote';

export interface Product {
  id: string;
  code: string;
  barcode: string;
  name: string;
  category: string;
  unit: ProductUnit;
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
  maxStock: number;
  expDate?: string; // YYYY-MM-DD
  location?: string;
  supplierId?: string;
  supplierName?: string;
  commissionRatePct: number; // e.g. 5%
  image?: string;

  // Base Fiscal NFe / NFC-e
  ncm?: string; // Ex: "1905.90.90"
  cest?: string; // Ex: "17.046.00"
  origin?: number; // 0 - Nacional, 1 - Estrangeira Importação Direta, etc.
  csosnCst?: string; // CSOSN / CST (Ex: "102", "500", "00", "60")
  icmsPct?: number; // Alíquota ICMS %
  pisPct?: number; // Alíquota PIS %
  cofinsPct?: number; // Alíquota COFINS %
  
  // Specific segment metadata
  segmentData?: {
    // Oficina
    compatibilityVehicles?: string;
    partNumber?: string;
    isService?: boolean; // Parts vs Labor (Peça vs Mão de Obra)
    // Padaria / Mercado
    isWeightedScale?: boolean; // Venda por peso / balança
    shelfLifeDays?: number;
    recipeIncredients?: { name: string; qty: number; unit: string }[];
  };
}

export interface Supplier {
  id: string;
  name: string;
  cnpj: string;
  ie?: string; // Inscrição Estadual
  phone: string;
  email: string;
  contactPerson: string;
  cityState: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  cep?: string;
}

export interface Customer {
  id: string;
  name: string;
  document: string; // CPF / CNPJ
  ie?: string; // Inscrição Estadual
  phone: string;
  email: string;
  creditLimit: number;
  debtBalance: number;
  address: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  cep?: string;
  notes?: string;
  // Specific segment metadata
  vehiclePlate?: string; // Oficina
  vehicleModel?: string; // Oficina
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'entrada' | 'saida' | 'ajuste' | 'devolucao';
  quantity: number;
  previousStock: number;
  newStock: number;
  unitCost?: number;
  reason: string;
  date: string;
  userName: string;
}

export interface PurchaseSuggestion {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  currentStock: number;
  minStock: number;
  suggestedQty: number;
  unitCost: number;
  totalEstimated: number;
  supplierName: string;
  supplierPhone?: string;
  urgency: 'baixa' | 'media' | 'alta' | 'critica';
  status: 'pendente' | 'aprovado' | 'comprado';
}

export type PaymentMethod =
  | 'dinheiro'
  | 'cartao_credito'
  | 'cartao_debito'
  | 'pix'
  | 'fiado'
  | 'boleto';

export interface SaleItem {
  productId: string;
  code: string;
  barcode: string;
  name: string;
  unit: ProductUnit;
  qty: number;
  unitPrice: number;
  discount: number;
  total: number;
  costPrice: number;
  isService?: boolean;
}

export interface Sale {
  id: string;
  number: string;
  date: string; // ISO string
  items: SaleItem[];
  totalAmount: number; // Sum of items
  discountAmount: number;
  netAmount: number; // Total after discount
  costTotal: number; // Cost sum for gross margin calculation
  paymentMethod: PaymentMethod;
  payments?: { method: PaymentMethod; amount: number }[]; // Múltiplas formas de pagamento (Split payment)
  paymentDetails?: string;
  customerId?: string;
  customerName?: string;
  sellerId?: string;
  sellerName?: string;
  comandaOrOSNumber?: string;
  nfceStatus: 'nao_emitida' | 'emitida' | 'cancelada' | 'erro' | 'contingencia';
  contingencyMode?: boolean; // Se emitida offline em contingência SEFAZ
  nfceKey?: string;
  nfceXml?: string;
  status: 'concluida' | 'cancelada';
}

export interface CashTransaction {
  id: string;
  type: 'sangria' | 'suprimento';
  amount: number;
  reason: string;
  time: string;
  userName: string;
}

export interface CashRegisterSession {
  id: string;
  openedAt: string;
  closedAt?: string;
  openedBy: string;
  closedBy?: string;
  initialBalance: number;
  expectedBalance: number;
  finalBalance?: number;
  difference?: number;
  transactions: CashTransaction[];
  totalsByMethod: Record<PaymentMethod, number>;
  status: 'aberto' | 'fechado';
}

export interface ComandaItem {
  id: string;
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  total: number;
  notes?: string;
  addedAt: string;
}

export interface Comanda {
  id: string;
  number: string; // e.g. "Comanda 05" or "Mesa 12"
  customerName?: string;
  tableOrName?: string;
  type: 'comanda' | 'mesa';
  items: ComandaItem[];
  totalAmount: number;
  status: 'aberta' | 'em_preparo' | 'pronta' | 'fechando' | 'paga';
  createdAt: string;
  updatedAt: string;
}

export interface ServiceOrder {
  id: string;
  osNumber: string;
  customerName: string;
  customerPhone: string;
  vehiclePlate: string;
  vehicleModel: string;
  vehicleKm: string;
  technicianName: string;
  problemDescription: string;
  items: {
    productId?: string;
    description: string;
    type: 'peca' | 'mao_de_obra';
    qty: number;
    unitPrice: number;
    total: number;
  }[];
  totalAmount: number;
  status: 'orcamento' | 'aprovado' | 'em_andamento' | 'pronto' | 'entregue_pago';
  createdAt: string;
  updatedAt: string;
}

export interface NFCeConfig {
  environment: 'homologacao' | 'producao';
  cscId: string;
  cscToken: string;
  serie: string;
  lastNumber: number;
  uf: string;
  taxRegime: 'simples_nacional' | 'lucro_presumido' | 'lucro_real';
  cnpj: string;
  companyName: string;
  ie: string;
  certificate: {
    installed: boolean;
    fileName?: string;
    expiresAt?: string;
    issuer?: string;
    status: 'valido' | 'expirado' | 'ausente';
  };
}

export interface BankCredential {
  id: string;
  bankCode: string;
  bankName: string;
  agency: string;
  account: string;
  wallet: string;
  apiKey: string;
  clientSecret: string;
  pixKey: string;
  active: boolean;
}

export interface Boleto {
  id: string;
  saleId?: string;
  customerName: string;
  customerDoc: string;
  value: number;
  dueDate: string;
  barCode: string;
  digitableLine: string;
  pixQrCode: string;
  bankName: string;
  status: 'pendente' | 'pago' | 'vencido' | 'cancelado';
  paidAt?: string;
  createdAt: string;
}

export interface FinancialAccount {
  id: string;
  description: string;
  type: 'receita' | 'despesa_fixa' | 'despesa_variavel' | 'imposto';
  category: string;
  amount: number;
  dueDate: string;
  paymentDate?: string;
  status: 'pendente' | 'pago' | 'atrasado';
  entityName: string; // Customer or Supplier
  paymentMethod?: PaymentMethod;
}

export interface FiadoRecord {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  saleId: string;
  saleNumber: string;
  date: string;
  originalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: string;
  status: 'aberto' | 'pago_parcial' | 'quitado';
}

export interface SellerCommission {
  id: string;
  sellerId: string;
  sellerName: string;
  role: string;
  totalSalesValue: number;
  totalCommissionValue: number;
  periodLabel: string; // e.g. "Agosto/2026"
  status: 'pendente' | 'pago';
}

export interface DevLog {
  id: string;
  timestamp: string;
  type: 'info' | 'warn' | 'error' | 'sefaz' | 'mercadopago' | 'firebase';
  message: string;
  details?: string;
}

export interface SystemConfig {
  segment: SegmentPreset;
  companyName: string;
  tradeName: string;
  cnpj: string;
  phone: string;
  address: string;
  logoUrl: string;
  devPasswordHash: string; // Default 'dev123'
}
