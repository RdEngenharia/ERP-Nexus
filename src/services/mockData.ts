import {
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
  User,
  SystemConfig,
  StockMovement,
  PurchaseSuggestion,
  SegmentPreset,
} from '../types';

const STORAGE_KEYS = {
  SYSTEM_CONFIG: 'nexus_system_config',
  USERS: 'nexus_users',
  PRODUCTS: 'nexus_products',
  CUSTOMERS: 'nexus_customers',
  SUPPLIERS: 'nexus_suppliers',
  SALES: 'nexus_sales',
  CAIXA_SESSION: 'nexus_caixa_session',
  COMANDAS: 'nexus_comandas',
  SERVICE_ORDERS: 'nexus_os',
  NFCE_CONFIG: 'nexus_nfce_config',
  BANK_CREDENTIALS: 'nexus_bank_credentials',
  BOLETOS: 'nexus_boletos',
  FINANCIAL_ACCOUNTS: 'nexus_financial_accounts',
  FIADOS: 'nexus_fiados',
  COMMISSIONS: 'nexus_commissions',
  STOCK_MOVEMENTS: 'nexus_stock_movements',
  PURCHASE_SUGGESTIONS: 'nexus_purchase_suggestions',
  DEV_LOGS: 'nexus_dev_logs',
};

// Initial Seed Data
export const INITIAL_SYSTEM_CONFIG: SystemConfig = {
  segment: 'padaria',
  companyName: 'NEXUS ERP ALIMENTOS E SERVICOS LTDA',
  tradeName: 'Panificadora & Conveniência Nexus',
  cnpj: '12.345.678/0001-95',
  phone: '(11) 98888-7777',
  address: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP',
  logoUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=150&auto=format&fit=crop&q=80',
  devPasswordHash: 'dev123',
};

export const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    name: 'Carlos Mendes (Admin)',
    email: 'carlos@nexuserp.com',
    role: 'admin_mestre',
    roleLabel: 'Usuário Mestre (Admin)',
    active: true,
    isMaster: true,
    permissions: [
      'pdv_vendas',
      'estoque_gerenciar',
      'compras_sugestao',
      'financeiro_dre',
      'boletos_emissao',
      'fiscal_nfce',
      'fiados_comissoes',
      'comandas_os',
      'vitrine_whatsapp',
      'usuarios_permissoes',
      'dev_logs',
    ],
  },
  {
    id: 'u2',
    name: 'Mariana Silva (Caixa)',
    email: 'mariana@nexuserp.com',
    role: 'operador_caixa',
    roleLabel: 'Operador de Caixa (Secundário 1)',
    active: true,
    isMaster: false,
    permissions: ['pdv_vendas', 'comandas_os', 'vitrine_whatsapp'],
  },
  {
    id: 'u3',
    name: 'Roberto Souza (Gerente / Técnico)',
    email: 'roberto@nexuserp.com',
    role: 'vendedor_tecnico',
    roleLabel: 'Técnico / Vendedor (Secundário 2)',
    active: true,
    isMaster: false,
    permissions: [
      'pdv_vendas',
      'estoque_gerenciar',
      'compras_sugestao',
      'fiados_comissoes',
      'comandas_os',
    ],
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  // Segment: Padaria
  {
    id: 'p1',
    code: '1001',
    barcode: '7891000000011',
    name: 'Pão Francês Crocante (kg)',
    category: 'Padaria / Matinais',
    unit: 'kg',
    costPrice: 6.5,
    salePrice: 16.9,
    stock: 45.0,
    minStock: 20.0,
    maxStock: 100.0,
    commissionRatePct: 2,
    segmentData: { isWeightedScale: true, shelfLifeDays: 1 },
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'p2',
    code: '1002',
    barcode: '7891000000028',
    name: 'Queijo Mussarela Fatiado (kg)',
    category: 'Frios & Laticínios',
    unit: 'kg',
    costPrice: 28.0,
    salePrice: 52.9,
    stock: 3.5, // Low stock -> trigger purchase suggestion
    minStock: 10.0,
    maxStock: 30.0,
    commissionRatePct: 3,
    segmentData: { isWeightedScale: true, shelfLifeDays: 15 },
    image: 'https://images.unsplash.com/photo-1628191010210-a59de33e5941?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'p3',
    code: '1003',
    barcode: '7891000000035',
    name: 'Café Expresso Blend Gourmet 50ml',
    category: 'Bebidas Quentes',
    unit: 'un',
    costPrice: 1.2,
    salePrice: 6.5,
    stock: 120,
    minStock: 30,
    maxStock: 200,
    commissionRatePct: 5,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=300&auto=format&fit=crop&q=80',
  },

  // Segment: Oficina Mecânica
  {
    id: 'p4',
    code: '2001',
    barcode: '7892000000012',
    name: 'Óleo Motor 5W30 Sintético 1L',
    category: 'Lubrificantes & Fluidos',
    unit: 'un',
    costPrice: 32.0,
    salePrice: 68.0,
    stock: 8, // Low stock
    minStock: 25,
    maxStock: 80,
    commissionRatePct: 8,
    segmentData: { compatibilityVehicles: 'Universal Flex / Gasolina', partNumber: 'LUB-5W30-SYN' },
    image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'p5',
    code: '2002',
    barcode: '7892000000029',
    name: 'Jogo de Pastilhas de Freio Dianteira',
    category: 'Peças de Freio',
    unit: 'un',
    costPrice: 85.0,
    salePrice: 195.0,
    stock: 4,
    minStock: 12,
    maxStock: 40,
    commissionRatePct: 10,
    segmentData: { compatibilityVehicles: 'GM Onix / Tracker / Spin 2020+', partNumber: 'PST-GM-20' },
    image: 'https://images.unsplash.com/photo-1600792880447-75f85a9df000?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'p6',
    code: '2003',
    barcode: 'SERV-MO-01',
    name: 'Mão de Obra: Troca de Óleo + Filtros',
    category: 'Serviços Mecânicos',
    unit: 'un',
    costPrice: 15.0,
    salePrice: 120.0,
    stock: 999,
    minStock: 1,
    maxStock: 9999,
    commissionRatePct: 20,
    segmentData: { isService: true },
  },

  // Segment: Supermercado
  {
    id: 'p7',
    code: '3001',
    barcode: '7891000123456',
    name: 'Arroz Tipo 1 Sublima 5kg',
    category: 'Mercearia / Grãos',
    unit: 'pacote',
    costPrice: 21.5,
    salePrice: 31.9,
    stock: 85,
    minStock: 30,
    maxStock: 300,
    commissionRatePct: 2,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'p8',
    code: '3002',
    barcode: '7894900011517',
    name: 'Refrigerante Coca-Cola 2L',
    category: 'Bebidas',
    unit: 'un',
    costPrice: 6.8,
    salePrice: 11.5,
    stock: 14, // Low stock
    minStock: 40,
    maxStock: 150,
    commissionRatePct: 2,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=300&auto=format&fit=crop&q=80',
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: 'Padaria e Mercadinho Estrela Ltda',
    document: '24.111.222/0001-33',
    phone: '(11) 99123-4567',
    email: 'contato@padariaestrela.com.br',
    creditLimit: 3000.0,
    debtBalance: 450.0,
    address: 'Rua das Flores, 45 - Centro',
  },
  {
    id: 'c2',
    name: 'João Pedro de Oliveira',
    document: '321.654.987-00',
    phone: '(11) 98765-4321',
    email: 'joao.pedro@email.com',
    creditLimit: 800.0,
    debtBalance: 120.0,
    address: 'Av. Brasil, 890 - Apt 12',
    vehiclePlate: 'ABC-4E12',
    vehicleModel: 'Chevrolet Onix 1.0 Turbo 2022',
  },
  {
    id: 'c3',
    name: 'Oficina & Auto Center Silva',
    document: '18.999.888/0001-01',
    phone: '(11) 97777-6666',
    email: 'financeiro@autocentersilva.com',
    creditLimit: 5000.0,
    debtBalance: 0.0,
    address: 'Rua das Oficinas, 200 - Distrito Industrial',
  },
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 's1',
    name: 'Atacadão de Alimentos & Moinho Paulista',
    cnpj: '45.123.789/0001-10',
    phone: '(11) 3333-4444',
    email: 'vendas@moinhopaulista.com.br',
    contactPerson: 'Marcos Atendimento',
    cityState: 'São Paulo/SP',
  },
  {
    id: 's2',
    name: 'Distribuidora de Peças & Lubrificantes Brasil',
    cnpj: '60.987.654/0001-88',
    phone: '(11) 2222-1111',
    email: 'pedidos@distribuidorabrasil.com',
    contactPerson: 'Fernanda Peças',
    cityState: 'Campinas/SP',
  },
];

export const INITIAL_SALES: Sale[] = [
  {
    id: 'sal-1001',
    number: 'VD-0001',
    date: new Date(Date.now() - 3600000 * 2).toISOString(),
    items: [
      {
        productId: 'p1',
        code: '1001',
        barcode: '7891000000011',
        name: 'Pão Francês Crocante (kg)',
        unit: 'kg',
        qty: 0.8,
        unitPrice: 16.9,
        discount: 0,
        total: 13.52,
        costPrice: 6.5,
      },
      {
        productId: 'p3',
        code: '1003',
        barcode: '7891000000035',
        name: 'Café Expresso Blend Gourmet 50ml',
        unit: 'un',
        qty: 2,
        unitPrice: 6.5,
        discount: 0,
        total: 13.0,
        costPrice: 1.2,
      },
    ],
    totalAmount: 26.52,
    discountAmount: 0,
    netAmount: 26.52,
    costTotal: 7.6,
    paymentMethod: 'pix',
    customerName: 'Cliente Balcão',
    sellerName: 'Mariana Silva (Caixa)',
    nfceStatus: 'emitida',
    nfceKey: '35260812345678000195650010000001011234567891',
    status: 'concluida',
  },
  {
    id: 'sal-1002',
    number: 'VD-0002',
    date: new Date(Date.now() - 3600000 * 5).toISOString(),
    items: [
      {
        productId: 'p7',
        code: '3001',
        barcode: '7891000123456',
        name: 'Arroz Tipo 1 Sublima 5kg',
        unit: 'pacote',
        qty: 2,
        unitPrice: 31.9,
        discount: 0,
        total: 63.8,
        costPrice: 21.5,
      },
    ],
    totalAmount: 63.8,
    discountAmount: 3.8,
    netAmount: 60.0,
    costTotal: 43.0,
    paymentMethod: 'cartao_credito',
    customerName: 'João Pedro de Oliveira',
    sellerName: 'Roberto Souza (Gerente / Técnico)',
    nfceStatus: 'emitida',
    nfceKey: '35260812345678000195650010000001021234567892',
    status: 'concluida',
  },
];

export const INITIAL_CAIXA_SESSION: CashRegisterSession = {
  id: 'cx-2026-0812',
  openedAt: new Date(new Date().setHours(7, 30, 0, 0)).toISOString(),
  openedBy: 'Mariana Silva (Caixa)',
  initialBalance: 200.0,
  expectedBalance: 286.52,
  status: 'aberto',
  transactions: [
    {
      id: 'tx-1',
      type: 'suprimento',
      amount: 50.0,
      reason: 'Troco inicial reforçado',
      time: '08:00',
      userName: 'Mariana Silva',
    },
  ],
  totalsByMethod: {
    dinheiro: 0.0,
    cartao_credito: 60.0,
    cartao_debito: 0.0,
    pix: 26.52,
    fiado: 0.0,
    boleto: 0.0,
  },
};

export const INITIAL_COMANDAS: Comanda[] = [
  {
    id: 'cmd-1',
    number: 'Comanda 01',
    tableOrName: 'Mesa 04 - Família Santos',
    type: 'mesa',
    items: [
      {
        id: 'ci-1',
        productId: 'p3',
        name: 'Café Expresso Blend Gourmet 50ml',
        qty: 3,
        unitPrice: 6.5,
        total: 19.5,
        addedAt: '10:15',
      },
      {
        id: 'ci-2',
        productId: 'p1',
        name: 'Pão na Chapa com Requeijão Especial',
        qty: 2,
        unitPrice: 9.9,
        total: 19.8,
        addedAt: '10:18',
      },
    ],
    totalAmount: 39.3,
    status: 'aberta',
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cmd-2',
    number: 'Comanda 02',
    tableOrName: 'Balcão Rápido #12',
    type: 'comanda',
    items: [
      {
        id: 'ci-3',
        productId: 'p2',
        name: 'Salgado Assado Frango c/ Catupiry',
        qty: 1,
        unitPrice: 8.5,
        total: 8.5,
        addedAt: '10:30',
      },
    ],
    totalAmount: 8.5,
    status: 'pronta',
    createdAt: new Date(Date.now() - 900000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_SERVICE_ORDERS: ServiceOrder[] = [
  {
    id: 'os-101',
    osNumber: 'OS-2026-001',
    customerName: 'João Pedro de Oliveira',
    customerPhone: '(11) 98765-4321',
    vehiclePlate: 'ABC-4E12',
    vehicleModel: 'Chevrolet Onix 1.0 Turbo 2022',
    vehicleKm: '42.500 km',
    technicianName: 'Roberto Souza (Gerente / Técnico)',
    problemDescription: 'Barulho ao frear na roda dianteira + Revisão de óleo 40.000km',
    items: [
      {
        productId: 'p4',
        description: 'Óleo Motor 5W30 Sintético 1L (x4)',
        type: 'peca',
        qty: 4,
        unitPrice: 68.0,
        total: 272.0,
      },
      {
        productId: 'p5',
        description: 'Jogo de Pastilhas de Freio Dianteira GM Onix',
        type: 'peca',
        qty: 1,
        unitPrice: 195.0,
        total: 195.0,
      },
      {
        productId: 'p6',
        description: 'Mão de Obra: Substituição Pastilhas + Troca de Óleo',
        type: 'mao_de_obra',
        qty: 1,
        unitPrice: 180.0,
        total: 180.0,
      },
    ],
    totalAmount: 647.0,
    status: 'em_andamento',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_NFCE_CONFIG: NFCeConfig = {
  environment: 'homologacao',
  cscId: '000001',
  cscToken: 'CSC-TESTE-NEXUS-ERP-998877',
  serie: '1',
  lastNumber: 102,
  uf: 'SP',
  taxRegime: 'simples_nacional',
  cnpj: '12.345.678/0001-95',
  companyName: 'NEXUS ERP COMERCIO E SERVICOS LTDA',
  ie: '123.456.789.110',
  certificate: {
    installed: true,
    fileName: 'CERTIFICADO_A1_NEXUS_2026.pfx',
    expiresAt: '2027-11-20',
    issuer: 'AC VALID v5 / ICP-Brasil',
    status: 'valido',
  },
};

export const INITIAL_BANK_CREDENTIALS: BankCredential[] = [
  {
    id: 'bk-1',
    bankCode: '341',
    bankName: 'Banco Itaú Unibanco S.A.',
    agency: '0812',
    account: '45890-2',
    wallet: '109',
    apiKey: 'itau_api_key_prod_nexus_998',
    clientSecret: 'itau_sec_00992211',
    pixKey: '12345678000195', // CNPJ Pix Key
    active: true,
  },
  {
    id: 'bk-2',
    bankCode: '001',
    bankName: 'Banco do Brasil S.A.',
    agency: '1204-1',
    account: '12345-6',
    wallet: '17',
    apiKey: 'bb_api_key_sandbox',
    clientSecret: 'bb_sec_test',
    pixKey: 'financeiro@nexuserp.com',
    active: false,
  },
];

export const INITIAL_BOLETOS: Boleto[] = [
  {
    id: 'bol-1001',
    customerName: 'Padaria e Mercadinho Estrela Ltda',
    customerDoc: '24.111.222/0001-33',
    value: 450.0,
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    barCode: '34191.09008 01234.567809 45890.200004 8 98500000045000',
    digitableLine: '34191.09008 01234.567809 45890.200004 8 98500000045000',
    pixQrCode: '00020126580014BR.GOV.BCB.PIX0136123e4567-e89b-12d3-a456-4266141740005204000053039865404450.005802BR5925NEXUS ERP6009SAO PAULO62070503***6304A1B2',
    bankName: 'Banco Itaú',
    status: 'pendente',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'bol-1000',
    customerName: 'Oficina & Auto Center Silva',
    customerDoc: '18.999.888/0001-01',
    value: 1250.0,
    dueDate: new Date(Date.now() - 86400000 * 10).toISOString().split('T')[0],
    barCode: '34191.09008 01234.567809 45890.200004 8 98500000125000',
    digitableLine: '34191.09008 01234.567809 45890.200004 8 98500000125000',
    pixQrCode: '00020126580014BR.GOV.BCB.PIX0136123e4567-e89b-12d3-a456-4266141740005204000053039861250.005802BR5925NEXUS ERP6009SAO PAULO62070503***6304F9E8',
    bankName: 'Banco Itaú',
    status: 'pago',
    paidAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
  },
];

export const INITIAL_FINANCIAL_ACCOUNTS: FinancialAccount[] = [
  // Receitas
  {
    id: 'fin-1',
    description: 'Venda de Produtos & Serviços (Faturamento PDV)',
    type: 'receita',
    category: 'Vendas Operacionais',
    amount: 14850.0,
    dueDate: new Date().toISOString().split('T')[0],
    paymentDate: new Date().toISOString().split('T')[0],
    status: 'pago',
    entityName: 'Consumidores Finais',
    paymentMethod: 'pix',
  },
  {
    id: 'fin-2',
    description: 'Recebimento de Boleto - Auto Center Silva',
    type: 'receita',
    category: 'Cobrança Bancária',
    amount: 1250.0,
    dueDate: new Date(Date.now() - 86400000 * 9).toISOString().split('T')[0],
    paymentDate: new Date(Date.now() - 86400000 * 9).toISOString().split('T')[0],
    status: 'pago',
    entityName: 'Oficina & Auto Center Silva',
    paymentMethod: 'boleto',
  },

  // Despesas Variáveis / CPV
  {
    id: 'fin-3',
    description: 'Compra de Insumos & Matéria Prima (Farinha/Leite/Frios)',
    type: 'despesa_variavel',
    category: 'Fornecedores / CPV',
    amount: 4200.0,
    dueDate: new Date().toISOString().split('T')[0],
    paymentDate: new Date().toISOString().split('T')[0],
    status: 'pago',
    entityName: 'Atacadão de Alimentos Moinho Paulista',
    paymentMethod: 'pix',
  },
  {
    id: 'fin-4',
    description: 'Impostos e Tributos Simples Nacional (DAS Mês)',
    type: 'imposto',
    category: 'Impostos sobre Faturamento',
    amount: 891.0, // ~6% da receita
    dueDate: new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0],
    status: 'pendente',
    entityName: 'Receita Federal / SEFAZ',
  },

  // Despesas Fixas
  {
    id: 'fin-5',
    description: 'Aluguel do Imóvel Comercial',
    type: 'despesa_fixa',
    category: 'Custos Fixos / Ocupação',
    amount: 3200.0,
    dueDate: new Date().toISOString().split('T')[0],
    paymentDate: new Date().toISOString().split('T')[0],
    status: 'pago',
    entityName: 'Imobiliária Paulista',
    paymentMethod: 'pix',
  },
  {
    id: 'fin-6',
    description: 'Energia Elétrica & Água Comercial',
    type: 'despesa_fixa',
    category: 'Utilidades',
    amount: 780.0,
    dueDate: new Date().toISOString().split('T')[0],
    paymentDate: new Date().toISOString().split('T')[0],
    status: 'pago',
    entityName: 'Enel / Sabesp',
    paymentMethod: 'pix',
  },
];

export const INITIAL_FIADOS: FiadoRecord[] = [
  {
    id: 'fd-101',
    customerId: 'c1',
    customerName: 'Padaria e Mercadinho Estrela Ltda',
    customerPhone: '(11) 99123-4567',
    saleId: 'sal-099',
    saleNumber: 'VD-0099',
    date: new Date(Date.now() - 86400000 * 4).toISOString(),
    originalAmount: 450.0,
    paidAmount: 0.0,
    remainingAmount: 450.0,
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    status: 'aberto',
  },
  {
    id: 'fd-102',
    customerId: 'c2',
    customerName: 'João Pedro de Oliveira',
    customerPhone: '(11) 98765-4321',
    saleId: 'sal-095',
    saleNumber: 'VD-0095',
    date: new Date(Date.now() - 86400000 * 12).toISOString(),
    originalAmount: 200.0,
    paidAmount: 80.0,
    remainingAmount: 120.0,
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    status: 'pago_parcial',
  },
];

export const INITIAL_COMMISSIONS: SellerCommission[] = [
  {
    id: 'com-1',
    sellerId: 'u3',
    sellerName: 'Roberto Souza (Gerente / Técnico)',
    role: 'Técnico Mecânico',
    totalSalesValue: 2450.0,
    totalCommissionValue: 184.0, // 8% avg
    periodLabel: 'Agosto/2026',
    status: 'pendente',
  },
  {
    id: 'com-2',
    sellerId: 'u2',
    sellerName: 'Mariana Silva (Caixa)',
    role: 'Operador de Caixa',
    totalSalesValue: 5600.0,
    totalCommissionValue: 112.0, // 2% avg
    periodLabel: 'Agosto/2026',
    status: 'pago',
  },
];

export const INITIAL_DEV_LOGS: DevLog[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    type: 'info',
    message: 'Sistema Nexus ERP Inicializado com Sucesso',
    details: 'Módulo de autenticação RBAC e banco simulado prontos.',
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    type: 'sefaz',
    message: 'NFC-e Emitida com Sucesso [Série 1 - Nº 102]',
    details: 'Chave: 35260812345678000195650010000001011234567891 - Protocolo: 135260098127391',
  },
];

// Helper Functions for LocalStorage Data Operations
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    if (!data) return fallback;
    return JSON.parse(data) as T;
  } catch (err) {
    console.error(`Erro ao carregar chave ${key} do localStorage`, err);
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Erro ao salvar chave ${key} no localStorage`, err);
  }
}

export function resetAllToDefaults(): void {
  saveToStorage(STORAGE_KEYS.SYSTEM_CONFIG, INITIAL_SYSTEM_CONFIG);
  saveToStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
  saveToStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  saveToStorage(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
  saveToStorage(STORAGE_KEYS.SUPPLIERS, INITIAL_SUPPLIERS);
  saveToStorage(STORAGE_KEYS.SALES, INITIAL_SALES);
  saveToStorage(STORAGE_KEYS.CAIXA_SESSION, INITIAL_CAIXA_SESSION);
  saveToStorage(STORAGE_KEYS.COMANDAS, INITIAL_COMANDAS);
  saveToStorage(STORAGE_KEYS.SERVICE_ORDERS, INITIAL_SERVICE_ORDERS);
  saveToStorage(STORAGE_KEYS.NFCE_CONFIG, INITIAL_NFCE_CONFIG);
  saveToStorage(STORAGE_KEYS.BANK_CREDENTIALS, INITIAL_BANK_CREDENTIALS);
  saveToStorage(STORAGE_KEYS.BOLETOS, INITIAL_BOLETOS);
  saveToStorage(STORAGE_KEYS.FINANCIAL_ACCOUNTS, INITIAL_FINANCIAL_ACCOUNTS);
  saveToStorage(STORAGE_KEYS.FIADOS, INITIAL_FIADOS);
  saveToStorage(STORAGE_KEYS.COMMISSIONS, INITIAL_COMMISSIONS);
  saveToStorage(STORAGE_KEYS.DEV_LOGS, INITIAL_DEV_LOGS);
}

export { STORAGE_KEYS };
