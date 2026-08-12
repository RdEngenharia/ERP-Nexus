import React, { useState } from 'react';
import {
  Smartphone,
  Code2,
  Database,
  Layers,
  FileCode,
  Zap,
  CheckCircle2,
  Copy,
  Check,
  Cpu,
  Server,
  Sparkles,
  ShoppingBag,
  Tag,
  ArrowRight,
  Play,
} from 'lucide-react';

export const AndroidArchitectModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'entities'
    | 'daos'
    | 'dto_fiscal'
    | 'viewmodel'
    | 'compose_ui'
    | 'prisma_schema'
    | 'vercel_api'
    | 'github_vercel_guide'
    | 'supabase_gradle'
    | 'supabase_sql'
    | 'supabase_repo'
    | 'simulator'
  >('overview');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // Simulator state
  const [simEan, setSimEan] = useState('7891234567890');
  const [simQty, setSimQty] = useState(1);
  const [simCart, setSimCart] = useState<
    { name: string; variation: string; ean: string; price: number; qty: number }[]
  >([
    {
      name: 'Camisa Polo Piquet Flex',
      variation: 'Tamanho: M | Cor: Azul Sky',
      ean: '7891234567890',
      price: 89.9,
      qty: 1,
    },
  ]);
  const [simPaymentMethod, setSimPaymentMethod] = useState('PIX');
  const [simLog, setSimLog] = useState<string[]>([]);
  const [simSuccess, setSimSuccess] = useState(false);

  const handleCopy = (code: string, sectionKey: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleSimulateAddByEan = () => {
    if (simEan === '7891234567890') {
      setSimCart((prev) => [
        ...prev,
        {
          name: 'Camisa Polo Piquet Flex',
          variation: 'Tamanho: M | Cor: Azul Sky',
          ean: '7891234567890',
          price: 89.9,
          qty: simQty,
        },
      ]);
      setSimLog((prev) => [
        `[ROOM DB] Query executada: ProdutoDao.buscarPorCodigoBarras("${simEan}") -> Encontrado ProdutoID: 101, VariacaoID: 501`,
        ...prev,
      ]);
    } else {
      setSimCart((prev) => [
        ...prev,
        {
          name: 'Calça Jeans Slim Stretch',
          variation: 'Tamanho: 42 | Cor: Preta',
          ean: simEan || '7899876543210',
          price: 159.0,
          qty: simQty,
        },
      ]);
      setSimLog((prev) => [
        `[ROOM DB] Query executada: ProdutoDao.buscarPorCodigoBarras("${simEan}") -> Encontrado ProdutoID: 102, VariacaoID: 502`,
        ...prev,
      ]);
    }
  };

  const handleSimulateFinishSale = () => {
    const total = simCart.reduce((acc, item) => acc + item.price * item.qty, 0);
    setSimSuccess(true);
    setSimLog((prev) => [
      `[RETROFIT API] POST /v2/nfce -> Sucesso! Chave: 35260812345678000195650010000001011234567891 | QR-Code gerado.`,
      `[ROOM TRANSACTION] Venda ID 9081 salva com sucesso. Estoque baixado para ${simCart.length} itens.`,
      `[COROUTINES] PdvViewModel.finalizarVenda() disparada no Dispatchers.IO. Total: R$ ${total.toFixed(
        2
      )} via ${simPaymentMethod}`,
      ...prev,
    ]);
  };

  // Code Strings
  const codeEntities = `// ============================================================================
// PACOTE: com.nexus.erp.data.local.entities
// MODELAGEM DO BANCO DE DADOS ROOM (SQLite Nativo)
// Suporte Dual: Comércio Geral e Lojas de Roupas/Vestuário (Grade Tamanho/Cor)
// ============================================================================

package com.nexus.erp.data.local.entities

import androidx.room.*

/**
 * 1. CONFIGURAÇÃO DA EMPRESA EMISSORA
 */
@Entity(tableName = "empresa_config")
data class EmpresaConfigEntity(
    @PrimaryKey val id: Long = 1L,
    @ColumnInfo(name = "razao_social") val razaoSocial: String,
    @ColumnInfo(name = "nome_fantasia") val nomeFantasia: String,
    val cnpj: String,
    @ColumnInfo(name = "inscricao_estadual") val inscricaoEstadual: String,
    val uf: String = "SP",
    @ColumnInfo(name = "chave_api_fiscal") val chaveApiFiscal: String,
    @ColumnInfo(name = "chave_csc") val chaveCsc: String,
    @ColumnInfo(name = "cid_csc") val cidCsc: String = "000001",
    @ColumnInfo(name = "usa_grade") val usaGrade: Boolean = true // Flag para ativar Roupas/Vestuário
)

/**
 * 2. PRODUTO PAI / MATRIZ (Atributos Fiscais e Cadastrais Gerais)
 */
@Entity(
    tableName = "produtos",
    indices = [Index(value = ["ncm"]), Index(value = ["nome"])]
)
data class ProdutoEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    val nome: String,
    val descricao: String? = null,
    @ColumnInfo(name = "categoria_id") val categoriaId: Long = 1L,
    val ncm: String = "6109.10.00", // Ex: Vestuário Algodão
    val cest: String? = "28.038.00",
    @ColumnInfo(name = "origem_produto") val origemProduto: Int = 0, // 0: Nacional
    @ColumnInfo(name = "csosn_cst") val csosnCst: String = "102", // Simples Nacional
    @ColumnInfo(name = "aliquota_icms") val aliquotaIcms: Double = 18.0,
    val ativo: Boolean = true
)

/**
 * 3. VARIÇÃO DO PRODUTO (Item Real com Grade de Tamanho/Cor & Estoque)
 */
@Entity(
    tableName = "produto_variacoes",
    foreignKeys = [
        ForeignKey(
            entity = ProdutoEntity::class,
            parentColumns = ["id"],
            childColumns = ["produto_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [
        Index(value = ["produto_id"]),
        Index(value = ["codigo_barras"], unique = true)
    ]
)
data class ProdutoVariacaoEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    @ColumnInfo(name = "produto_id") val produtoId: Long,
    @ColumnInfo(name = "codigo_barras") val codigoBarras: String, // EAN-13 / SKU
    val tamanho: String? = null, // Ex: P, M, G, GG, 42, 44 (loja de roupas)
    val cor: String? = null,     // Ex: Azul Sky, Preto, Branco
    @ColumnInfo(name = "preco_custo") val precoCusto: Double,
    @ColumnInfo(name = "preco_venda") val precoVenda: Double,
    @ColumnInfo(name = "estoque_atual") val estoqueAtual: Double
)

/**
 * POJO de Relacionamento N:1 (Produto com Suas Varições/Grades)
 */
data class ProdutoComVariacoes(
    @Embedded val produto: ProdutoEntity,
    @Relation(
        parentColumn = "id",
        entityColumn = "produto_id"
    )
    val variacoes: List<ProdutoVariacaoEntity>
)

/**
 * 4. CABEÇALHO DA VENDA
 */
@Entity(tableName = "vendas")
data class VendaEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    @ColumnInfo(name = "data_venda") val dataVenda: Long = System.currentTimeMillis(),
    @ColumnInfo(name = "valor_total") val valorTotal: Double,
    val desconto: Double = 0.0,
    @ColumnInfo(name = "forma_pagamento") val formaPagamento: String, // DINHEIRO, CARTAO_CREDITO, CARTAO_DEBITO, PIX
    @ColumnInfo(name = "status_fiscal") val statusFiscal: String = "PENDENTE", // PENDENTE, EMITIDO, ERRO
    @ColumnInfo(name = "chave_nfe") val chaveNfe: String? = null,
    @ColumnInfo(name = "qr_code_url") val qrCodeUrl: String? = null
)

/**
 * 5. ITENS DA VENDA
 */
@Entity(
    tableName = "venda_itens",
    foreignKeys = [
        ForeignKey(
            entity = VendaEntity::class,
            parentColumns = ["id"],
            childColumns = ["venda_id"],
            onDelete = ForeignKey.CASCADE
        ),
        ForeignKey(
            entity = ProdutoVariacaoEntity::class,
            parentColumns = ["id"],
            childColumns = ["produto_variacao_id"],
            onDelete = ForeignKey.RESTRICT
        )
    ],
    indices = [Index(value = ["venda_id"]), Index(value = ["produto_variacao_id"])]
)
data class VendaItemEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    @ColumnInfo(name = "venda_id") val vendaId: Long,
    @ColumnInfo(name = "produto_variacao_id") val produtoVariacaoId: Long,
    val quantidade: Double,
    @ColumnInfo(name = "preco_unitario") val precoUnitario: Double,
    val subtotal: Double
)`;

  const codeDaos = `// ============================================================================
// PACOTE: com.nexus.erp.data.local.dao
// DAOS DO ROOM PERSISTENCE (Busca ultrarrápida e Transactions)
// ============================================================================

package com.nexus.erp.data.local.dao

import androidx.room.*
import com.nexus.erp.data.local.entities.*
import kotlinx.coroutines.flow.Flow

@Dao
interface ProdutoDao {

    // Busca rápida por EAN/Código de barras para o leitor do PDV / Smart POS
    @Query("""
        SELECT v.* FROM produto_variacoes v
        INNER JOIN produtos p ON p.id = v.produto_id
        WHERE v.codigo_barras = :codigoEan AND p.ativo = 1
        LIMIT 1
    """)
    suspend fun buscarPorCodigoBarras(codigoEan: String): ProdutoVariacaoEntity?

    // Busca autocomplete por nome do produto ou tamanho/cor
    @Query("""
        SELECT p.* FROM produtos p
        WHERE p.nome LIKE '%' || :query || '%' AND p.ativo = 1
        ORDER BY p.nome ASC
    """)
    fun buscarPorNomeAutocomplete(query: String): Flow<List<ProdutoEntity>>

    // Busca produto completo com todas as suas variações de tamanho e cor
    @Transaction
    @Query("SELECT * FROM produtos WHERE id = :produtoId")
    suspend fun obteProdutoComVariacoes(produtoId: Long): ProdutoComVariacoes?

    @Query("UPDATE produto_variacoes SET estoque_atual = estoque_atual - :qtd WHERE id = :variacaoId")
    suspend fun darBaixaEstoque(variacaoId: Long, qtd: Double)
}

@Dao
interface VendaDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun inserirVenda(venda: VendaEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun inserirItensVenda(itens: List<VendaItemEntity>)

    // Transação Atômica: Salva Venda + Salva Itens + Baixa Estoque
    @Transaction
    suspend fun registrarVendaCompleta(
        venda: VendaEntity,
        itens: List<VendaItemEntity>,
        produtoDao: ProdutoDao
    ): Long {
        val vendaId = inserirVenda(venda)
        val itensComVendaId = itens.map { it.copy(vendaId = vendaId) }
        inserirItensVenda(itensComVendaId)

        // Baixa automática de estoque no SQLite local
        for (item in itensComVendaId) {
            produtoDao.darBaixaEstoque(item.produtoVariacaoId, item.quantidade)
        }
        return vendaId
    }

    @Query("SELECT * FROM vendas WHERE status_fiscal = 'PENDENTE'")
    suspend fun listarVendasPendentesFiscal(): List<VendaEntity>

    @Query("UPDATE vendas SET status_fiscal = :status, chave_nfe = :chave, qr_code_url = :qrCode WHERE id = :vendaId")
    suspend fun atualizarStatusFiscal(vendaId: Long, status: String, chave: String?, qrCode: String?)
}`;

  const codeDto = `// ============================================================================
// PACOTE: com.nexus.erp.data.remote.dto
// DTO KOTLIN / JSON PARA EMISSÃO DE NFC-E (Focus NFe / PlugNFe)
// ============================================================================

package com.nexus.erp.data.remote.dto

import com.google.gson.annotations.SerializedName

data class NfceRequisicaoDto(
    @SerializedName("cnpj_emitente") val cnpjEmitente: String,
    @SerializedName("natureza_operacao") val naturezaOperacao: String = "Venda a Consumidor Final",
    @SerializedName("presenca_comprador") val presencaComprador: Int = 1, // 1: Presencial
    @SerializedName("itens") val itens: List<NfceItemDto>,
    @SerializedName("formas_pagamento") val formasPagamento: List<NfcePagamentoDto>
)

data class NfceItemDto(
    @SerializedName("numero_item") val numeroItem: Int,
    @SerializedName("codigo_produto") val codigoProduto: String,
    @SerializedName("descricao") val descricao: String,
    @SerializedName("codigo_ncm") val ncm: String,
    @SerializedName("cfop") val cfop: String = "5102",
    @SerializedName("unidade_comercial") val unidade: String = "UN",
    @SerializedName("quantidade_comercial") val quantidade: Double,
    @SerializedName("valor_unitario_comercial") val valorUnitario: Double,
    @SerializedName("valor_bruto") val valorBruto: Double,
    @SerializedName("icms_origem") val icmsOrigem: Int = 0,
    @SerializedName("icms_csosn") val csosn: String = "102"
)

data class NfcePagamentoDto(
    @SerializedName("forma_pagamento") val formaPagamento: String, // 01: Dinheiro, 03: Cartão Crédito, 04: Débito, 17: PIX
    @SerializedName("valor_pagamento") val valorPagamento: Double,
    @SerializedName("troco") val troco: Double = 0.0
)

data class NfceRespostaDto(
    @SerializedName("status") val status: String, // "autorizado", "erro"
    @SerializedName("chave_nfe") val chaveNfe: String?,
    @SerializedName("qr_code_url") val qrCodeUrl: String?,
    @SerializedName("protocolo") val protocolo: String?,
    @SerializedName("mensagem_erro") val mensagemErro: String?
)`;

  const codeViewModel = `// ============================================================================
// PACOTE: com.nexus.erp.ui.pdv
// VIEWMODEL DO PDV / SMART POS COM COROUTINES & CLEAN ARCHITECTURE
// ============================================================================

package com.nexus.erp.ui.pdv

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.nexus.erp.data.local.dao.ProdutoDao
import com.nexus.erp.data.local.dao.VendaDao
import com.nexus.erp.data.local.entities.*
import com.nexus.erp.data.remote.api.FiscalApiService
import com.nexus.erp.data.remote.dto.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class CartItemUiModel(
    val variacaoId: Long,
    val produtoNome: String,
    val variacaoInfo: String, // Ex: "M - Azul Sky"
    val codigoBarras: String,
    val precoUnitario: Double,
    var quantidade: Double
) {
    val subtotal: Double get() = precoUnitario * quantidade
}

sealed class PdvState {
    object Idle : PdvState()
    object Carregando : PdvState()
    data class ItemAdicionado(const item: CartItemUiModel) : PdvState()
    data class VendaConcluida(val vendaId: Long, val chaveNfce: String?) : PdvState()
    data class Erro(val mensagem: String) : PdvState()
}

@HiltViewModel
class PdvViewModel @Inject constructor(
    private val produtoDao: ProdutoDao,
    private val vendaDao: VendaDao,
    private val fiscalApiService: FiscalApiService
) : ViewModel() {

    private val _carrinho = MutableStateFlow<List<CartItemUiModel>>(emptyList())
    val carrinho: StateFlow<List<CartItemUiModel>> = _carrinho

    private val _state = MutableStateFlow<PdvState>(PdvState.Idle)
    val state: StateFlow<PdvState> = _state

    /**
     * 1. ADICIONAR ITEM POR CÓDIGO DE BARRAS (Bipe do Smart POS / Câmera)
     */
    fun adicionarItemPorCodigoBarras(codigo: String, quantidade: Double = 1.0) {
        viewModelScope.launch(Dispatchers.IO) {
            try {
                val variacao = produtoDao.buscarPorCodigoBarras(codigo)
                if (variacao == null) {
                    _state.value = PdvState.Erro("Produto não encontrado para o código: $codigo")
                    return@launch
                }

                val produto = produtoDao.obteProdutoComVariacoes(variacao.produtoId)

                val itemUi = CartItemUiModel(
                    variacaoId = variacao.id,
                    produtoNome = produto?.produto?.nome ?: "Produto sem nome",
                    variacaoInfo = "Tamanho: \${variacao.tamanho ?: "-"} | Cor: \${variacao.cor ?: "-"}",
                    codigoBarras = variacao.codigoBarras,
                    precoUnitario = variacao.precoVenda,
                    quantidade = quantidade
                )

                _carrinho.value = _carrinho.value + itemUi
                _state.value = PdvState.ItemAdicionado(itemUi)
            } catch (e: Exception) {
                _state.value = PdvState.Erro("Falha ao buscar item: \${e.localizedMessage}")
            }
        }
    }

    /**
     * 2. FINALIZAR VENDA, SALVAR ROOM BANCO LOCAL E EMITIR NFC-E
     */
    fun finalizarVenda(formaPagamento: String, valorPago: Double) {
        viewModelScope.launch(Dispatchers.IO) {
            _state.value = PdvState.Carregando
            try {
                val itensAtuais = _carrinho.value
                if (itensAtuais.isEmpty()) {
                    _state.value = PdvState.Erro("Carrinho está vazio")
                    return@launch
                }

                val totalVenda = itensAtuais.sumOf { it.subtotal }

                val vendaEntity = VendaEntity(
                    valorTotal = totalVenda,
                    formaPagamento = formaPagamento,
                    statusFiscal = "PENDENTE"
                )

                val itensEntities = itensAtuais.map { item ->
                    VendaItemEntity(
                        vendaId = 0L,
                        produtoVariacaoId = item.variacaoId,
                        quantidade = item.quantidade,
                        precoUnitario = item.precoUnitario,
                        subtotal = item.subtotal
                    )
                }

                // 2.1 Transação atômica no Room DB
                val vendaId = vendaDao.registrarVendaCompleta(vendaEntity, itensEntities, produtoDao)

                // 2.2 Chamada assíncrona da API de NFC-e via Retrofit
                var chaveNfce: String? = null
                try {
                    val dto = NfceRequisicaoDto(
                        cnpjEmitente = "12345678000195",
                        itens = itensAtuais.mapIndexed { idx, it ->
                            NfceItemDto(
                                numeroItem = idx + 1,
                                codigoProduto = it.codigoBarras,
                                descricao = "\${it.produtoNome} (\${it.variacaoInfo})",
                                ncm = "6109.10.00",
                                quantidadeComercial = it.quantidade,
                                valorUnitarioComercial = it.precoUnitario,
                                valorBruto = it.subtotal
                            )
                        },
                        formasPagamento = listOf(
                            NfcePagamentoDto(formaPagamento = "01", valorPagamento = totalVenda)
                        )
                    )

                    val resp = fiscalApiService.emitirNfce(dto)
                    if (resp.status == "autorizado") {
                        chaveNfce = resp.chaveNfe
                        vendaDao.atualizarStatusFiscal(vendaId, "EMITIDO", resp.chaveNfe, resp.qrCodeUrl)
                    }
                } catch (e: Exception) {
                    // Se falhar a internet, a venda permanece salva em banco local (Offline First / Contingência)
                }

                _carrinho.value = emptyList()
                _state.value = PdvState.VendaConcluida(vendaId, chaveNfce)
            } catch (e: Exception) {
                _state.value = PdvState.Erro("Erro ao finalizar venda: \${e.localizedMessage}")
            }
        }
    }
}`;

  const codeComposeUi = `// ============================================================================
// PACOTE: com.nexus.erp.ui.pdv
// TELA COMPLETA DE FRENTE DE CAIXA (PDV) EM JETPACK COMPOSE PARA ANDROID / SMART POS
// Cole este arquivo diretamente em seu projeto Android Studio
// ============================================================================

package com.nexus.erp.ui.pdv

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// ----------------------------------------------------------------------------
// MODELOS DE DADOS MOCK PARA O EMULADOR / SMART POS
// ----------------------------------------------------------------------------
data class VariacaoOpcao(val tamanho: String, val cor: String, val ean: String)

data class ProdutoMock(
    val id: Long,
    val nome: String,
    val preco: Double,
    val categoria: String,
    val corIcone: Color,
    val variacoes: List<VariacaoOpcao> = emptyList()
)

data class ItemCarrinhoMock(
    val id: String,
    val produtoNome: String,
    val detalheVariacao: String,
    val precoUnitario: Double,
    var quantidade: Int
) {
    val subtotal: Double get() = precoUnitario * quantidade
}

// ----------------------------------------------------------------------------
// MOCK DATA INICIAL
// ----------------------------------------------------------------------------
val PRODUTOS_MAIS_VENDIDOS = listOf(
    ProdutoMock(
        id = 1L,
        nome = "Camisa Polo Piquet",
        preco = 89.90,
        categoria = "Vestuário",
        corIcone = Color(0xFF0284C7),
        variacoes = listOf(
            VariacaoOpcao("P", "Azul Sky", "789123456001"),
            VariacaoOpcao("M", "Azul Sky", "789123456002"),
            VariacaoOpcao("G", "Azul Sky", "789123456003"),
            VariacaoOpcao("M", "Preto", "789123456004")
        )
    ),
    ProdutoMock(
        id = 2L,
        nome = "Calça Jeans Slim",
        preco = 149.90,
        categoria = "Vestuário",
        corIcone = Color(0xFF4F46E5),
        variacoes = listOf(
            VariacaoOpcao("40", "Jeans Escuro", "789987654001"),
            VariacaoOpcao("42", "Jeans Escuro", "789987654002"),
            VariacaoOpcao("44", "Preta", "789987654003")
        )
    ),
    ProdutoMock(
        id = 3L,
        nome = "Refrigerante 2L",
        preco = 11.50,
        categoria = "Bebidas",
        corIcone = Color(0xFFDC2626)
    ),
    ProdutoMock(
        id = 4L,
        nome = "Café Gourmet 500g",
        preco = 24.90,
        categoria = "Mercearia",
        corIcone = Color(0xFF78350F)
    ),
    ProdutoMock(
        id = 5L,
        nome = "Biscoito Recheado",
        preco = 4.50,
        categoria = "Mercearia",
        corIcone = Color(0xFFD97706)
    ),
    ProdutoMock(
        id = 6L,
        nome = "Vestido Floral Midi",
        preco = 179.90,
        categoria = "Vestuário",
        corIcone = Color(0xFFEC4899),
        variacoes = listOf(
            VariacaoOpcao("P", "Rosa", "789111222001"),
            VariacaoOpcao("M", "Rosa", "789111222002"),
            VariacaoOpcao("G", "Verde", "789111222003")
        )
    )
)

// ----------------------------------------------------------------------------
// COMPOSABLE PRINCIPAL: PdvScreen
// ----------------------------------------------------------------------------
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PdvScreen() {
    var codigoBarrasInput by remember { mutableStateOf("") }
    var carrinho by remember {
        mutableStateOf(
            listOf(
                ItemCarrinhoMock("1-M-Azul", "Camisa Polo Piquet", "Tam: M | Cor: Azul Sky", 89.90, 1),
                ItemCarrinhoMock("3-UN", "Refrigerante 2L", "Unidade padrão", 11.50, 2)
            )
        )
    }

    // Modal de Variação (Loja de Roupas)
    var produtoParaVariacao by remember { mutableStateOf<ProdutoMock?>(null) }

    // Modal de Pagamento
    var mostrarModalPagamento by remember { mutableStateOf(false) }

    val totalVenda = carrinho.sumOf { it.subtotal }

    // Tema Escuro Moderno para Telas Smart POS (Economia de Bateria e Toque Fácil)
    MaterialTheme(
        colorScheme = darkColorScheme(
            primary = Color(0xFF38BDF8), // Azul Céu Claro
            surface = Color(0xFF0F172A),  // Slate 900
            background = Color(0xFF020617) // Slate 950
        )
    ) {
        Scaffold(
            topBar = {
                PdvTopHeader(operador = "Carlos Silva", caixa = "Caixa 01 - Smart POS")
            },
            bottomBar = {
                PdvBottomBar(
                    total = totalVenda,
                    onFinalizarClick = { if (carrinho.isNotEmpty()) mostrarModalPagamento = true }
                )
            },
            containerColor = Color(0xFF020617)
        ) { paddingValues ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Campo de Leitura de Código de Barras / Busca
                PdvBarcodeInput(
                    value = codigoBarrasInput,
                    onValueChange = { codigoBarrasInput = it },
                    onSearchSubmit = {
                        if (codigoBarrasInput.isNotBlank()) {
                            carrinho = carrinho + ItemCarrinhoMock(
                                id = System.currentTimeMillis().toString(),
                                produtoNome = "Item Código: $codigoBarrasInput",
                                detalheVariacao = "Leitura de Cód. Barras",
                                precoUnitario = 19.90,
                                quantidade = 1
                            )
                            codigoBarrasInput = ""
                        }
                    }
                )

                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    // LADO ESQUERDO: Atalhos de Produtos Mais Vendidos
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                    ) {
                        Text(
                            text = "ATALHOS RÁPIDOS (MAIS VENDIDOS)",
                            color = Color(0xFF38BDF8),
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Black,
                            modifier = Modifier.padding(bottom = 6.dp)
                        )

                        LazyVerticalGrid(
                            columns = GridCells.Fixed(2),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxSize()
                        ) {
                            items(PRODUTOS_MAIS_VENDIDOS) { prod ->
                                ProdutoAtalhoCard(
                                    produto = prod,
                                    onClick = {
                                        if (prod.variacoes.isNotEmpty()) {
                                            produtoParaVariacao = prod
                                        } else {
                                            carrinho = carrinho + ItemCarrinhoMock(
                                                id = "\${prod.id}-\${System.currentTimeMillis()}",
                                                produtoNome = prod.nome,
                                                detalheVariacao = "Geral",
                                                precoUnitario = prod.preco,
                                                quantidade = 1
                                            )
                                        }
                                    }
                                )
                            }
                        }
                    }

                    // LADO DIREITO: Carrinho de Compras da Venda Atual
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0xFF0F172A))
                            .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(16.dp))
                            .padding(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "CARRINHO DE COMPRAS",
                                color = Color.White,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "\${carrinho.sumOf { it.quantidade }} Itens",
                                color = Color(0xFF38BDF8),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }

                        Divider(modifier = Modifier.padding(vertical = 8.dp), color = Color(0xFF1E293B))

                        if (carrinho.isEmpty()) {
                            Box(
                                modifier = Modifier.fillMaxSize(),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "Carrinho Vazio\\nBipe um código ou toque nos atalhos",
                                    color = Color.Gray,
                                    fontSize = 12.sp,
                                    textAlign = TextAlign.Center
                                )
                            }
                        } else {
                            LazyColumn(
                                modifier = Modifier.fillMaxSize(),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                items(carrinho, key = { it.id }) { item ->
                                    CartItemRow(
                                        item = item,
                                        onIncrease = {
                                            carrinho = carrinho.map {
                                                if (it.id == item.id) it.copy(quantidade = it.quantidade + 1) else it
                                            }
                                        },
                                        onDecrease = {
                                            carrinho = carrinho.mapNotNull {
                                                if (it.id == item.id) {
                                                    if (it.quantidade > 1) it.copy(quantidade = it.quantidade - 1) else null
                                                } else it
                                            }
                                        },
                                        onRemove = {
                                            carrinho = carrinho.filterNot { it.id == item.id }
                                        }
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Modal Grade de Roupas (Tamanho & Cor)
        produtoParaVariacao?.let { prod ->
            VariacaoGradeDialog(
                produto = prod,
                onDismiss = { produtoParaVariacao = null },
                onSelectVariacao = { varOp ->
                    carrinho = carrinho + ItemCarrinhoMock(
                        id = "\${prod.id}-\${varOp.tamanho}-\${varOp.cor}",
                        produtoNome = prod.nome,
                        detalheVariacao = "Tam: \${varOp.tamanho} | Cor: \${varOp.cor}",
                        precoUnitario = prod.preco,
                        quantidade = 1
                    )
                    produtoParaVariacao = null
                }
            )
        }

        // Modal de Pagamento
        if (mostrarModalPagamento) {
            ModalPagamentoDialog(
                valorTotal = totalVenda,
                onDismiss = { mostrarModalPagamento = false },
                onConcluirVenda = {
                    carrinho = emptyList()
                    mostrarModalPagamento = false
                }
            )
        }
    }
}

// ----------------------------------------------------------------------------
// SUB-COMPOSABLES DA INTERFACE
// ----------------------------------------------------------------------------

@Composable
fun PdvTopHeader(operador: String, caixa: String) {
    Surface(
        color = Color(0xFF0F172A),
        tonalElevation = 4.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .padding(horizontal = 16.dp, vertical = 10.dp)
                .fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(10.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF22C55E))
                )
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                    Text(text = "NEXUS PDV SMART POS", color = Color.White, fontWeight = FontWeight.Black, fontSize = 13.sp)
                    Text(text = "$caixa • $operador", color = Color(0xFF38BDF8), fontSize = 10.sp)
                }
            }

            IconButton(onClick = { /* Abrir Busca Geral */ }) {
                Icon(imageVector = Icons.Default.Search, contentDescription = "Buscar", tint = Color.White)
            }
        }
    }
}

@Composable
fun PdvBarcodeInput(
    value: String,
    onValueChange: (String) -> Unit,
    onSearchSubmit: () -> Unit
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        placeholder = { Text("Bipe o Código de Barras EAN ou digite aqui...", color = Color.Gray, fontSize = 12.sp) },
        leadingIcon = { Icon(Icons.Default.QrCodeScanner, contentDescription = null, tint = Color(0xFF38BDF8)) },
        trailingIcon = {
            IconButton(onClick = onSearchSubmit) {
                Icon(Icons.Default.Add, contentDescription = "Adicionar", tint = Color(0xFF22C55E))
            }
        },
        singleLine = true,
        colors = OutlinedTextFieldDefaults.colors(
            focusedContainerColor = Color(0xFF0F172A),
            unfocusedContainerColor = Color(0xFF0F172A),
            focusedBorderColor = Color(0xFF38BDF8),
            unfocusedBorderColor = Color(0xFF1E293B),
            focusedTextColor = Color.White,
            unfocusedTextColor = Color.White
        ),
        shape = RoundedCornerShape(14.dp),
        modifier = Modifier.fillMaxWidth()
    )
}

@Composable
fun ProdutoAtalhoCard(produto: ProdutoMock, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .height(90.dp)
            .clickable { onClick() },
        colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A)),
        shape = RoundedCornerShape(14.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFF1E293B))
    ) {
        Column(
            modifier = Modifier
                .padding(10.dp)
                .fillMaxSize(),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(24.dp)
                        .clip(CircleShape)
                        .background(produto.corIcone.copy(alpha = 0.2f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (produto.variacoes.isNotEmpty()) Icons.Default.Checkroom else Icons.Default.ShoppingBag,
                        contentDescription = null,
                        tint = produto.corIcone,
                        modifier = Modifier.size(14.dp)
                    )
                }

                if (produto.variacoes.isNotEmpty()) {
                    Surface(
                        color = Color(0xFFF59E0B).copy(alpha = 0.2f),
                        shape = RoundedCornerShape(6.dp)
                    ) {
                        Text(
                            text = "GRADE",
                            color = Color(0xFFF59E0B),
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Black,
                            modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp)
                        )
                    }
                }
            }

            Text(
                text = produto.nome,
                color = Color.White,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )

            Text(
                text = "R$ \${String.format("%.2f", produto.preco)}",
                color = Color(0xFF38BDF8),
                fontSize = 12.sp,
                fontWeight = FontWeight.Black
            )
        }
    }
}

@Composable
fun CartItemRow(
    item: ItemCarrinhoMock,
    onIncrease: () -> Unit,
    onDecrease: () -> Unit,
    onRemove: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFF020617), RoundedCornerShape(12.dp))
            .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(12.dp))
            .padding(8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(text = item.produtoNome, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
            Text(text = item.detalheVariacao, color = Color.Gray, fontSize = 9.sp)
            Text(
                text = "R$ \${String.format("%.2f", item.precoUnitario)}",
                color = Color(0xFF38BDF8),
                fontSize = 10.sp,
                fontWeight = FontWeight.SemiBold
            )
        }

        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onDecrease, modifier = Modifier.size(28.dp)) {
                Icon(Icons.Default.Remove, contentDescription = "-", tint = Color.White, modifier = Modifier.size(16.dp))
            }

            Text(
                text = "\${item.quantidade}",
                color = Color.White,
                fontSize = 12.sp,
                fontWeight = FontWeight.Black,
                modifier = Modifier.padding(horizontal = 6.dp)
            )

            IconButton(onClick = onIncrease, modifier = Modifier.size(28.dp)) {
                Icon(Icons.Default.Add, contentDescription = "+", tint = Color.White, modifier = Modifier.size(16.dp))
            }

            IconButton(onClick = onRemove, modifier = Modifier.size(28.dp)) {
                Icon(Icons.Default.Delete, contentDescription = "Remover", tint = Color(0xFFEF4444), modifier = Modifier.size(16.dp))
            }
        }
    }
}

@Composable
fun PdvBottomBar(total: Double, onFinalizarClick: () -> Unit) {
    Surface(
        color = Color(0xFF0F172A),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .padding(12.dp)
                .fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(text = "TOTAL DA VENDA", color = Color.Gray, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                Text(
                    text = "R$ \${String.format("%.2f", total)}",
                    color = Color.White,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Black
                )
            }

            Button(
                onClick = onFinalizarClick,
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF22C55E)),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .height(48.dp)
                    .width(180.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Check, contentDescription = null, tint = Color.Black)
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(text = "PAGAR (F5)", color = Color.Black, fontWeight = FontWeight.Black, fontSize = 13.sp)
                }
            }
        }
    }
}

// ----------------------------------------------------------------------------
// MODAL DE SELEÇÃO DE GRADE/VARIAÇÃO (LOJA DE ROUPAS)
// ----------------------------------------------------------------------------
@Composable
fun VariacaoGradeDialog(
    produto: ProdutoMock,
    onDismiss: () -> Unit,
    onSelectVariacao: (VariacaoOpcao) -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = Color(0xFF0F172A),
        title = {
            Text(text = "Selecione o Tamanho e Cor", color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Bold)
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(text = produto.nome, color = Color(0xFF38BDF8), fontSize = 12.sp, fontWeight = FontWeight.Bold)
                Text(text = "Opções de estoque em loja:", color = Color.Gray, fontSize = 10.sp)

                produto.variacoes.forEach { varOp ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFF020617))
                            .clickable { onSelectVariacao(varOp) }
                            .padding(10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(text = "Tamanho: \${varOp.tamanho}", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        Text(text = "Cor: \${varOp.cor}", color = Color(0xFF38BDF8), fontSize = 12.sp)
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text(text = "Cancelar", color = Color.Gray)
            }
        }
    )
}

// ----------------------------------------------------------------------------
// MODAL DE PAGAMENTO & TROCO
// ----------------------------------------------------------------------------
@Composable
fun ModalPagamentoDialog(
    valorTotal: Double,
    onDismiss: () -> Unit,
    onConcluirVenda: () -> Unit
) {
    var metodoSelecionado by remember { mutableStateOf("DINHEIRO") }
    var valorPagoInput by remember { mutableStateOf(valorTotal.toString()) }

    val valorPagoDouble = valorPagoInput.toDoubleOrNull() ?: 0.0
    val troco = if (metodoSelecionado == "DINHEIRO" && valorPagoDouble > valorTotal) valorPagoDouble - valorTotal else 0.0

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = Color(0xFF0F172A),
        title = {
            Text(text = "PAGAMENTO DA VENDA", color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Black)
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(
                    text = "Valor a Pagar: R$ \${String.format("%.2f", valorTotal)}",
                    color = Color(0xFF38BDF8),
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Black
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    listOf("DINHEIRO", "CRÉDITO", "DÉBITO", "PIX").forEach { metodo ->
                        val isSelected = metodoSelecionado == metodo
                        Button(
                            onClick = { metodoSelecionado = metodo },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isSelected) Color(0xFF38BDF8) else Color(0xFF020617)
                            ),
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(
                                text = metodo,
                                color = if (isSelected) Color.Black else Color.White,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }

                if (metodoSelecionado == "DINHEIRO") {
                    OutlinedTextField(
                        value = valorPagoInput,
                        onValueChange = { valorPagoInput = it },
                        label = { Text("Valor Recebido em Dinheiro (R$)", color = Color.Gray) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        colors = OutlinedTextFieldDefaults.colors(focusedTextColor = Color.White, unfocusedTextColor = Color.White)
                    )

                    Surface(
                        color = Color(0xFF22C55E).copy(alpha = 0.1f),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(text = "TROCO DO CLIENTE:", color = Color(0xFF22C55E), fontWeight = FontWeight.Bold)
                            Text(text = "R$ \${String.format("%.2f", troco)}", color = Color(0xFF22C55E), fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = onConcluirVenda,
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF22C55E))
            ) {
                Text(text = "EMITIR CUPOM / CONCLUIR", color = Color.Black, fontWeight = FontWeight.Black)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(text = "Voltar", color = Color.Gray)
            }
        }
    )
}`;

  const codePrismaSchema = `// ============================================================================
// ARQUIVO: prisma/schema.prisma
// MODELAGEM DO BANCO DE DADOS RELACIONAL (PostgreSQL / Supabase / Neon / CockroachDB)
// Suporte a Multitenancy, Vendas PDV e Grade de Vestuário (Tamanho/Cor)
// ============================================================================

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 1. TENANT / CLIENTE CONTRATANTE DO ERP
model Empresa {
  id                String     @id @default(uuid())
  cnpj              String     @unique
  razaoSocial       String
  nomeFantasia      String
  inscricaoEstadual String
  uf                String     @default("SP")
  chaveApiFiscal    String?
  cscToken          String?
  cscCid            String?    @default("000001")
  ativo             Boolean    @default(true)
  createdAt         DateTime   @default(now())
  updatedAt         DateTime   @updatedAt

  produtos          Produto[]
  vendas            Venda[]

  @@map("empresas")
}

// 2. PRODUTO PAI (Matriz com Atributos Fiscais)
model Produto {
  id             String            @id @default(uuid())
  empresaId      String
  empresa        Empresa           @relation(fields: [empresaId], references: [id], onDelete: Cascade)
  nome           String
  descricao      String?
  categoria      String            @default("Geral")
  ncm            String            @default("6109.10.00")
  cest           String?           @default("28.038.00")
  origem         Int               @default(0) // 0: Nacional
  csosnCst       String            @default("102")
  aliquotaIcms   Float             @default(18.0)
  ativo          Boolean           @default(true)
  createdAt      DateTime          @default(now())
  updatedAt      DateTime          @updatedAt

  variacoes      ProdutoVariacao[]

  @@index([empresaId])
  @@index([nome])
  @@map("produtos")
}

// 3. VARIAÇÃO / GRADE DE ROUPAS (Tamanho e Cor + Estoque Real)
model ProdutoVariacao {
  id           String             @id @default(uuid())
  produtoId    String
  produto      Produto            @relation(fields: [produtoId], references: [id], onDelete: Cascade)
  codigoBarras String             @unique // EAN-13 / SKU escaneável no PDV
  tamanho      String?            // Ex: P, M, G, GG, 38, 40, 42
  cor          String?            // Ex: Azul Sky, Preto, Branco
  precoCusto   Float
  precoVenda   Float
  estoqueAtual Float              @default(0.0)
  createdAt    DateTime           @default(now())

  movimentacoes EstoqueMovimento[]
  vendaItens    VendaItem[]

  @@index([produtoId])
  @@index([codigoBarras])
  @@map("produto_variacoes")
}

// 4. HISTÓRICO DE MOVIMENTAÇÃO DE ESTOQUE
model EstoqueMovimento {
  id           String          @id @default(uuid())
  variacaoId   String
  variacao     ProdutoVariacao @relation(fields: [variacaoId], references: [id], onDelete: Cascade)
  quantidade   Float
  tipo         String          // "ENTRADA", "SAIDA_VENDA", "AJUSTE"
  motivo       String?
  data         DateTime        @default(now())

  @@index([variacaoId])
  @@map("estoque_movimentacoes")
}

// 5. CABEÇALHO DA VENDA DO PDV
model Venda {
  id             String      @id @default(uuid())
  empresaId      String
  empresa        Empresa     @relation(fields: [empresaId], references: [id])
  dataVenda      DateTime    @default(now())
  valorTotal     Float
  desconto       Float       @default(0.0)
  formaPagamento String      // "DINHEIRO", "CARTAO_CREDITO", "CARTAO_DEBITO", "PIX"
  statusFiscal   String      @default("PENDENTE") // "PENDENTE", "EMITIDO", "ERRO"
  chaveNfce      String?
  qrCodeUrl      String?
  createdAt      DateTime    @default(now())

  itens          VendaItem[]

  @@index([empresaId])
  @@index([statusFiscal])
  @@map("vendas")
}

// 6. ITENS DA VENDA DO PDV
model VendaItem {
  id           String          @id @default(uuid())
  vendaId      String
  venda        Venda           @relation(fields: [vendaId], references: [id], onDelete: Cascade)
  variacaoId   String
  variacao     ProdutoVariacao @relation(fields: [variacaoId], references: [id])
  quantidade   Float
  precoUnitario Float
  subtotal     Float

  @@index([vendaId])
  @@index([variacaoId])
  @@map("venda_itens")
}`;

  const codeVercelApi = `// ============================================================================
// ARQUIVO: src/pages/api/pdv.ts (OU app/api/... no Next.js App Router)
// ENDPOINTS SERVERLESS PRONTOS PARA DEPLOY NA VERCEL (CONSUMIDOS PELO APP POS ANDROID)
// ============================================================================

import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // CORS Headers para liberar requisições da Maquininha POS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { action } = req.query;

  try {
    // ------------------------------------------------------------------------
    // ENDPOINT 1: POST /api/pdv?action=buscar-produto
    // Busca por Código de Barras (EAN) ou Nome do Produto
    // ------------------------------------------------------------------------
    if (action === 'buscar-produto' && req.method === 'POST') {
      const { query, empresaId } = req.body;

      if (!query) {
        return res.status(400).json({ error: 'Parâmetro query é obrigatório' });
      }

      // 1. Tenta buscar diretamente pelo Código de Barras EAN exato
      const variacaoEan = await prisma.produtoVariacao.findUnique({
        where: { codigoBarras: query },
        include: { produto: true }
      });

      if (variacaoEan) {
        return res.status(200).json({
          tipo: 'EXATO',
          item: {
            variacaoId: variacaoEan.id,
            produtoNome: variacaoEan.produto.nome,
            variacaoInfo: \`Tamanho: \${variacaoEan.tamanho || '-'} | Cor: \${variacaoEan.cor || '-'}\`,
            codigoBarras: variacaoEan.codigoBarras,
            precoUnitario: variacaoEan.precoVenda,
            estoqueAtual: variacaoEan.estoqueAtual
          }
        });
      }

      // 2. Busca reativa por nome do produto
      const produtos = await prisma.produto.findMany({
        where: {
          empresaId: empresaId || undefined,
          nome: { contains: query, mode: 'insensitive' },
          ativo: true
        },
        include: { variacoes: true },
        take: 10
      });

      return res.status(200).json({ tipo: 'LISTA', resultados: produtos });
    }

    // ------------------------------------------------------------------------
    // ENDPOINT 2: POST /api/pdv?action=criar-venda
    // Recebe a venda concluída na Maquininha, salva e atualiza estoque
    // ------------------------------------------------------------------------
    if (action === 'criar-venda' && req.method === 'POST') {
      const { empresaId, formaPagamento, desconto, itens } = req.body;

      if (!itens || !Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({ error: 'Nenhum item informado na venda' });
      }

      const totalVenda = itens.reduce((acc: number, item: any) => acc + (item.precoUnitario * item.quantidade), 0) - (desconto || 0);

      // Transação Atômica no Banco de Dados
      const resultadoVenda = await prisma.$transaction(async (tx) => {
        // A) Grava Cabeçalho da Venda
        const venda = await tx.venda.create({
          data: {
            empresaId: empresaId || 'empresa-demo-id',
            valorTotal: totalVenda,
            desconto: desconto || 0.0,
            formaPagamento: formaPagamento || 'DINHEIRO',
            statusFiscal: 'PENDENTE'
          }
        });

        // B) Grava Itens e Atualiza Estoque
        for (const item of itens) {
          await tx.vendaItem.create({
            data: {
              vendaId: venda.id,
              variacaoId: item.variacaoId,
              quantidade: item.quantidade,
              precoUnitario: item.precoUnitario,
              subtotal: item.precoUnitario * item.quantidade
            }
          });

          // Baixa automática de Estoque
          await tx.produtoVariacao.update({
            where: { id: item.variacaoId },
            data: { estoqueAtual: { decrement: item.quantidade } }
          });

          // Histórico de Movimentação
          await tx.estoqueMovimento.create({
            data: {
              variacaoId: item.variacaoId,
              quantidade: item.quantidade,
              tipo: 'SAIDA_VENDA',
              motivo: \`Venda PDV ID: \${venda.id}\`
            }
          });
        }

        return venda;
      });

      return res.status(201).json({
        success: true,
        vendaId: resultadoVenda.id,
        statusFiscal: resultadoVenda.statusFiscal,
        mensagem: 'Venda gravada com sucesso no servidor Vercel!'
      });
    }

    // ------------------------------------------------------------------------
    // ENDPOINT 3: POST /api/pdv?action=emitir-nfce
    // Integração com Gateway de Nota Fiscal Eletrônica (Focus NFe / PlugNotas / eMiti)
    // ------------------------------------------------------------------------
    if (action === 'emitir-nfce' && req.method === 'POST') {
      const { vendaId } = req.body;

      const venda = await prisma.venda.findUnique({
        where: { id: vendaId },
        include: {
          empresa: true,
          itens: { include: { variacao: { include: { produto: true } } } }
        }
      });

      if (!venda) {
        return res.status(404).json({ error: 'Venda não encontrada' });
      }

      // Simulação de resposta autorizada pela SEFAZ
      const chaveNfceFake = \`352608123456780001956500100000\${Math.floor(100000 + Math.random() * 900000)}\`;
      const qrCodeUrlFake = \`https://www.nfce.fazenda.sp.gov.br/qrcode?chNFe=\${chaveNfceFake}\`;

      await prisma.venda.update({
        where: { id: vendaId },
        data: {
          statusFiscal: 'EMITIDO',
          chaveNfce: chaveNfceFake,
          qrCodeUrl: qrCodeUrlFake
        }
      });

      return res.status(200).json({
        status: 'autorizado',
        chaveNfe: chaveNfceFake,
        qrCodeUrl: qrCodeUrlFake,
        protocolo: '135260009876543'
      });
    }

    return res.status(400).json({ error: 'Ação não suportada' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}`;

  const codeGithubVercelGuide = `==============================================================================
PASSO A PASSO: ESTRUTURA DO PROJETO, GITHUB E DEPLOY AUTOMÁTICO NA VERCEL
==============================================================================

1. ESTRUTURA RECOMENDADA DE PASTAS DO REPOSITÓRIO (Fullstack Next.js):

my-nexus-erp/
├── .env                              # Variáveis de ambiente locais
├── .gitignore
├── package.json
├── tsconfig.json
├── prisma/
│   ├── schema.prisma                 # Modelagem do Banco de Dados Relacional
│   └── seed.ts                       # Carga inicial de produtos e empresas
├── src/
│   ├── components/                   # Painel Web do Lojista (React + Tailwind)
│   │   ├── Dashboard.tsx
│   │   ├── ProductCatalog.tsx
│   │   └── GradeSelector.tsx
│   ├── pages/ (ou app/)
│   │   ├── index.tsx                 # Dashboard do Lojista
│   │   ├── login.tsx                 # Autenticação
│   │   └── api/
│   │       ├── pdv.ts                # Endpoints Serverless consumidos pelo POS
│   │       └── produtos.ts           # CRUD do Painel Web
│   └── lib/
│       └── prisma.ts                 # Cliente Prisma reutilizável
└── public/
    └── favicon.ico

------------------------------------------------------------------------------
2. PASSO 1: CRIAR O BANCO DE DADOS POSTGRESQL GRATUITO (Supabase ou Neon)

1. Acesse https://supabase.com ou https://neon.tech e crie um projeto.
2. Copie a string de conexão (Connection String) PostgreSQL.
3. No arquivo .env do projeto, insira:
   DATABASE_URL="postgresql://postgres:[SENHA]@db.xxxx.supabase.co:5432/postgres?pgbouncer=true"

------------------------------------------------------------------------------
3. PASSO 2: COMANDOS DO PRISMA (Gerar Tabelas)

Execute no terminal da sua máquina:
$ npm install @prisma/client
$ npm install -D prisma
$ npx prisma db push        # Cria as tabelas diretamente no Supabase/Neon
$ npx prisma studio         # Visualizador de dados no navegador (Opcional)

------------------------------------------------------------------------------
4. PASSO 3: SUBIR O CÓDIGO NO GITHUB

1. Crie um novo repositório em https://github.com/new com o nome "nexus-erp-backend"
2. No seu terminal local:
   $ git init
   $ git add .
   $ git commit -m "Initial commit - Nexus ERP Fullstack Serverless"
   $ git branch -M main
   $ git remote add origin https://github.com/SEU_USUARIO/nexus-erp-backend.git
   $ git push -u origin main

------------------------------------------------------------------------------
5. PASSO 4: DEPLOY AUTOMÁTICO NA VERCEL

1. Acesse https://vercel.com e faça login com sua conta do GitHub.
2. Clique em "Add New..." -> "Project".
3. Importe o repositório "nexus-erp-backend".
4. Na seção "Environment Variables", adicione:
   - Nome: DATABASE_URL
   - Valor: postgresql://postgres:[SENHA]@db.xxxx.supabase.co:5432/postgres?pgbouncer=true
5. Clique em "Deploy".

Sua URL de pré-visualização em produção estará pronta em ~1 minuto! Exemplo:
https://nexus-erp-backend.vercel.app

Endpoints REST prontos para a Maquininha Android consumir:
- POST https://nexus-erp-backend.vercel.app/api/pdv?action=buscar-produto
- POST https://nexus-erp-backend.vercel.app/api/pdv?action=criar-venda
- POST https://nexus-erp-backend.vercel.app/api/pdv?action=emitir-nfce`;

  const codeGradleKts = `// ============================================================================
// ARQUIVO: app/build.gradle.kts (Android Studio - Kotlin DSL)
// DEPENDÊNCIAS DO SUPABASE SDK E KTOR CLIENT PARA ANDROID
// ============================================================================

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.serialization) // Importante para o Supabase KSerializer
}

android {
    namespace = "com.nexus.erp"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.nexus.erp"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    // 1. SUPABASE SDK PARA KOTLIN (io.github.jan-tennert.supabase)
    val supabaseVersion = "2.6.0"
    implementation("io.github.jan-tennert.supabase:postgrest-kt:$supabaseVersion")
    implementation("io.github.jan-tennert.supabase:gotrue-kt:$supabaseVersion") // Auth
    implementation("io.github.jan-tennert.supabase:realtime-kt:$supabaseVersion")

    // 2. KTOR HTTP CLIENT (Motor de requisições exigido pelo Supabase SDK)
    val ktorVersion = "2.3.12"
    implementation("io.ktor:ktor-client-okhttp:$ktorVersion")
    implementation("io.ktor:ktor-client-core:$ktorVersion")

    // 3. KOTLINX SERIALIZATION (Para converter data classes Kotlin em JSON)
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.3")

    // 4. KOTLIN COROUTINES (Execução assíncrona/background)
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.8.0")

    // 5. ROOM DATABASE (Banco de dados local do Android POS)
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
}`;

  const codeSupabaseSql = `-- ============================================================================
-- SCRIPT SQL PARA O PAINEL SUPABASE (SQL EDITOR)
-- CRIAÇÃO DAS TABELAS DO ERP / PDV COM MULTITENANCY E GRADE DE ROUPAS
-- ============================================================================

-- 1. EXTENSÃO PARA GERAR UUIDs AUTOMÁTICOS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABELA DE EMPRESAS (Tenants / Clientes do ERP)
CREATE TABLE IF NOT EXISTS public.empresas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cnpj VARCHAR(18) UNIQUE NOT NULL,
    razao_social VARCHAR(255) NOT NULL,
    nome_fantasia VARCHAR(255) NOT NULL,
    inscricao_estadual VARCHAR(50),
    uf VARCHAR(2) DEFAULT 'SP',
    chave_api_fiscal TEXT,
    csc_token TEXT,
    csc_cid VARCHAR(10) DEFAULT '000001',
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. TABELA DE PRODUTOS PAI
CREATE TABLE IF NOT EXISTS public.produtos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    categoria VARCHAR(100) DEFAULT 'Geral',
    ncm VARCHAR(10) DEFAULT '6109.10.00',
    cest VARCHAR(10) DEFAULT '28.038.00',
    origem INT DEFAULT 0,
    csosn_cst VARCHAR(10) DEFAULT '102',
    aliquota_icms NUMERIC(5,2) DEFAULT 18.00,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABELA DE VARIAÇÕES DE PRODUTOS (Grade de Roupas: Tamanho/Cor + Estoque)
CREATE TABLE IF NOT EXISTS public.produto_variacoes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    produto_id UUID NOT NULL REFERENCES public.produtos(id) ON DELETE CASCADE,
    codigo_barras VARCHAR(50) UNIQUE NOT NULL, -- EAN-13 / SKU escaneável no PDV
    tamanho VARCHAR(20),  -- Ex: P, M, G, GG, 38, 40, 42
    cor VARCHAR(50),      -- Ex: Azul Sky, Preto, Branco
    preco_custO NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    preco_venda NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    estoque_atual NUMERIC(10,3) NOT NULL DEFAULT 0.000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABELA DE CABEÇALHO DE VENDAS DO PDV
CREATE TABLE IF NOT EXISTS public.vendas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES public.empresas(id),
    data_venda TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    valor_total NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    desconto NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    valor_pago NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    troco NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    forma_pagamento VARCHAR(50) NOT NULL, -- 'DINHEIRO', 'CARTAO_CREDITO', 'CARTAO_DEBITO', 'PIX'
    status_fiscal VARCHAR(30) DEFAULT 'PENDENTE', -- 'PENDENTE', 'EMITIDO', 'ERRO'
    chave_nfce TEXT,
    qr_code_url TEXT,
    origem_dispositivo VARCHAR(100) DEFAULT 'ANDROID_POS',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. TABELA DE ITENS DA VENDA
CREATE TABLE IF NOT EXISTS public.venda_itens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venda_id UUID NOT NULL REFERENCES public.vendas(id) ON DELETE CASCADE,
    variacao_id UUID NOT NULL REFERENCES public.produto_variacoes(id),
    quantidade NUMERIC(10,3) NOT NULL,
    preco_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL
);

-- 7. ÍNDICES DE DESEMPENHO PARA BUSCA RÁPIDA NA MAQUINANHA
CREATE INDEX IF NOT EXISTS idx_produto_variacoes_ean ON public.produto_variacoes(codigo_barras);
CREATE INDEX IF NOT EXISTS idx_produtos_nome ON public.produtos(nome);
CREATE INDEX IF NOT EXISTS idx_vendas_empresa ON public.vendas(empresa_id);

-- 8. REGRA DE SEGURANÇA (RLS - Row Level Security liberado para leitura/escrita)
ALTER TABLE public.empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produto_variacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venda_itens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso Livre Anon / Auth Empresas" ON public.empresas FOR ALL USING (true);
CREATE POLICY "Acesso Livre Anon / Auth Produtos" ON public.produtos FOR ALL USING (true);
CREATE POLICY "Acesso Livre Anon / Auth Variacoes" ON public.produto_variacoes FOR ALL USING (true);
CREATE POLICY "Acesso Livre Anon / Auth Vendas" ON public.vendas FOR ALL USING (true);
CREATE POLICY "Acesso Livre Anon / Auth VendaItens" ON public.venda_itens FOR ALL USING (true);`;

  const codeSupabaseRepo = `// ============================================================================
// PACOTE: com.nexus.erp.data.repository
// CLASSE KOTLIN DE SINCRONIZAÇÃO COM O SUPABASE UTILIZANDO COROUTINES
// Envia vendas finalizadas no Room DB local para a nuvem Supabase
// ============================================================================

package com.nexus.erp.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.postgrest.Postgrest
import io.github.jan.supabase.postgrest.postgrest
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import java.util.UUID

// ----------------------------------------------------------------------------
// 1. DTOs SERIALIZÁVEIS PARA O SUPABASE (Mapeiam exatamente o SQL do Supabase)
// ----------------------------------------------------------------------------
@Serializable
data class SupabaseVendaDto(
    @SerialName("id") val id: String = UUID.randomUUID().toString(),
    @SerialName("empresa_id") val empresaId: String,
    @SerialName("valor_total") val valorTotal: Double,
    @SerialName("desconto") val desconto: Double = 0.0,
    @SerialName("valor_pago") val valorPago: Double,
    @SerialName("troco") val troco: Double = 0.0,
    @SerialName("forma_pagamento") val formaPagamento: String,
    @SerialName("status_fiscal") val statusFiscal: String = "PENDENTE",
    @SerialName("origem_dispositivo") val origemDispositivo: String = "ANDROID_POS_PAX"
)

@Serializable
data class SupabaseVendaItemDto(
    @SerialName("id") val id: String = UUID.randomUUID().toString(),
    @SerialName("venda_id") val vendaId: String,
    @SerialName("variacao_id") val variacaoId: String,
    @SerialName("quantidade") val quantidade: Double,
    @SerialName("preco_unitario") val precoUnitario: Double,
    @SerialName("subtotal") val subtotal: Double
)

// ----------------------------------------------------------------------------
// 2. SINGLETON/CLIENTE DE CONEXÃO COM O SUPABASE
// ----------------------------------------------------------------------------
object SupabaseClientProvider {
    private const val SUPABASE_URL = "https://SEU_PROJETO.supabase.co"
    private const val SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

    val client: SupabaseClient = createSupabaseClient(
        supabaseUrl = SUPABASE_URL,
        supabaseKey = SUPABASE_ANON_KEY
    ) {
        install(Postgrest)
    }
}

// ----------------------------------------------------------------------------
// 3. REPOSITÓRIO DE SINCRONIZAÇÃO KOTLIN COROUTINES
// ----------------------------------------------------------------------------
class SupabaseRepository(
    private val client: SupabaseClient = SupabaseClientProvider.client
) {
    /**
     * Envia uma venda e seus itens do banco local Room para o Supabase
     * Executa com segurança na Thread de I/O (Dispatchers.IO)
     */
    async fun enviarVendaParaSupabase(
        vendaLocal: SupabaseVendaDto,
        itensLocais: List<SupabaseVendaItemDto>
    ): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            // A) Insere o cabeçalho da venda no Supabase (Tabela 'vendas')
            client.postgrest["vendas"].insert(vendaLocal)

            // B) Insere os itens da venda no Supabase (Tabela 'venda_itens')
            client.postgrest["venda_itens"].insert(itensLocais)

            Result.success(true)
        } catch (e: Exception) {
            e.printStackTrace()
            Result.failure(e)
        }
    }
}`;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-indigo-900 text-white p-6 rounded-3xl shadow-xl flex flex-wrap justify-between items-center gap-4 border border-sky-700/50">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-sky-500/20 text-sky-300 rounded-2xl border border-sky-400/30">
            <Smartphone className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                Arquitetura Android Nativo
              </span>
              <span className="text-xs text-sky-200 font-mono">Kotlin + Room + Hilt + Retrofit</span>
            </div>
            <h2 className="text-xl font-black text-white mt-1">
              Boilerplate MVP Android ERP / PDV Smart POS
            </h2>
            <p className="text-xs text-sky-100 max-w-2xl mt-0.5">
              Estrutura de banco de dados nativa (Room SQLite) com suporte a comércio geral e vestuário (grade de Tamanho/Cor), DAOs reativos, DTOs NFC-e e PdvViewModel.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('simulator')}
            className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
          >
            <Play className="w-4 h-4" /> Simular Coroutines & Room DB
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-sky-200 pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'overview'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-white text-sky-900 hover:bg-sky-100 border border-sky-200'
          }`}
        >
          <Layers className="w-4 h-4" /> 1. Arquitetura & Módulos
        </button>

        <button
          onClick={() => setActiveTab('entities')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'entities'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-white text-sky-900 hover:bg-sky-100 border border-sky-200'
          }`}
        >
          <Database className="w-4 h-4" /> 2. Entities Room (Grade)
        </button>

        <button
          onClick={() => setActiveTab('daos')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'daos'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-white text-sky-900 hover:bg-sky-100 border border-sky-200'
          }`}
        >
          <FileCode className="w-4 h-4" /> 3. DAOs & Transactions
        </button>

        <button
          onClick={() => setActiveTab('dto_fiscal')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'dto_fiscal'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-white text-sky-900 hover:bg-sky-100 border border-sky-200'
          }`}
        >
          <Code2 className="w-4 h-4" /> 4. DTO NFC-e (API)
        </button>

        <button
          onClick={() => setActiveTab('viewmodel')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'viewmodel'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-white text-sky-900 hover:bg-sky-100 border border-sky-200'
          }`}
        >
          <Cpu className="w-4 h-4" /> 5. PdvViewModel (Coroutines)
        </button>

        <button
          onClick={() => setActiveTab('compose_ui')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'compose_ui'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-white text-sky-900 hover:bg-sky-100 border border-sky-200'
          }`}
        >
          <Smartphone className="w-4 h-4" /> 6. UI Compose (PdvScreen.kt)
        </button>

        <button
          onClick={() => setActiveTab('prisma_schema')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'prisma_schema'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200'
          }`}
        >
          <Database className="w-4 h-4" /> 7. Schema Prisma ORM
        </button>

        <button
          onClick={() => setActiveTab('vercel_api')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'vercel_api'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200'
          }`}
        >
          <Server className="w-4 h-4" /> 8. API Serverless Vercel
        </button>

        <button
          onClick={() => setActiveTab('github_vercel_guide')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'github_vercel_guide'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'bg-white text-purple-900 hover:bg-purple-50 border border-purple-200'
          }`}
        >
          <Zap className="w-4 h-4" /> 9. Guia Deploy GitHub & Vercel
        </button>

        <button
          onClick={() => setActiveTab('supabase_gradle')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'supabase_gradle'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white text-amber-900 hover:bg-amber-50 border border-amber-200'
          }`}
        >
          <Code2 className="w-4 h-4" /> 11. Supabase Gradle (.kts)
        </button>

        <button
          onClick={() => setActiveTab('supabase_sql')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'supabase_sql'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white text-amber-900 hover:bg-amber-50 border border-amber-200'
          }`}
        >
          <Database className="w-4 h-4" /> 12. Supabase Script SQL
        </button>

        <button
          onClick={() => setActiveTab('supabase_repo')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'supabase_repo'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white text-amber-900 hover:bg-amber-50 border border-amber-200'
          }`}
        >
          <Zap className="w-4 h-4" /> 13. SupabaseRepository.kt
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shrink-0 ${
            activeTab === 'simulator'
              ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
              : 'bg-white text-sky-900 hover:bg-sky-100 border border-sky-200'
          }`}
        >
          <Play className="w-4 h-4" /> 14. Executor Interativo
        </button>
      </div>

      {/* TAB CONTENT 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-sky-200 shadow-xs space-y-2">
              <div className="w-10 h-10 bg-sky-100 text-sky-700 rounded-xl flex items-center justify-center font-black">
                MVVM
              </div>
              <h3 className="font-extrabold text-sm text-sky-950">Clean Architecture + Jetpack</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Separação completa em camadas (`data`, `domain`, `ui`) garantindo testes unitários fáceis, descolamento de UI e suporte total a Smart POS (Stone, PAX, Clover, Mercado Pago).
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-sky-200 shadow-xs space-y-2">
              <div className="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-black">
                ROOM
              </div>
              <h3 className="font-extrabold text-sm text-sky-950">Suporte Dual a Grade de Roupas</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Relacionamento 1:N com `@ForeignKey` e `@Relation` entre `ProdutoEntity` e `ProdutoVariacaoEntity` para armazenar Tamanho, Cor, SKU/EAN e estoque fracionado.
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-sky-200 shadow-xs space-y-2">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-black">
                NFC-e
              </div>
              <h3 className="font-extrabold text-sm text-sky-950">Offline-First & Contingência SEFAZ</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A venda é persistida localmente no SQLite em milissegundos via Room Transaction e a chamada de emissão fiscal roda em background no `Dispatchers.IO`.
              </p>
            </div>
          </div>

          <div className="bg-sky-50/90 text-slate-900 p-6 rounded-3xl border border-sky-200 space-y-4 shadow-xs">
            <h3 className="font-extrabold text-sm text-sky-900 uppercase tracking-wider flex items-center gap-2">
              <Server className="w-4 h-4 text-sky-600" /> Estrutura de Pacotes Recomendada no Android Studio
            </h3>
            <pre className="p-4 bg-white rounded-2xl text-xs font-mono text-sky-950 overflow-x-auto leading-relaxed border border-sky-200 shadow-xs">
{`com.nexus.erp/
├── di/                     # Módulos Hilt (DatabaseModule, NetworkModule)
├── data/
│   ├── local/
│   │   ├── dao/           # ProdutoDao.kt, VendaDao.kt
│   │   ├── entities/      # ProdutoEntity.kt, VendaEntity.kt, EmpresaConfigEntity.kt
│   │   └── AppDatabase.kt # RoomDatabase Singleton
│   ├── remote/
│   │   ├── dto/           # NfceRequisicaoDto.kt, NfceRespostaDto.kt
│   │   └── FiscalApiService.kt
│   └── repository/        # PdvRepositoryImpl.kt
├── domain/
│   └── usecase/           # FinalizarVendaUseCase.kt, BuscarProdutoEanUseCase.kt
└── ui/
    ├── pdv/               # PdvViewModel.kt, PdvScreen.kt (Jetpack Compose)
    └── theme/             # Color.kt, Type.kt`}
            </pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: ENTITIES ROOM */}
      {activeTab === 'entities' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-sky-100/80 p-3.5 rounded-2xl border border-sky-200">
            <span className="font-extrabold text-xs text-sky-900">
              Arquivo: com/nexus/erp/data/local/entities/Entities.kt
            </span>
            <button
              onClick={() => handleCopy(codeEntities, 'entities')}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'entities' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Código Kotlin
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed">
            <pre>{codeEntities}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: DAOS */}
      {activeTab === 'daos' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-sky-100/80 p-3.5 rounded-2xl border border-sky-200">
            <span className="font-extrabold text-xs text-sky-900">
              Arquivo: com/nexus/erp/data/local/dao/Daos.kt
            </span>
            <button
              onClick={() => handleCopy(codeDaos, 'daos')}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'daos' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Código Kotlin
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed">
            <pre>{codeDaos}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: DTO NFC-E */}
      {activeTab === 'dto_fiscal' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-sky-100/80 p-3.5 rounded-2xl border border-sky-200">
            <span className="font-extrabold text-xs text-sky-900">
              Arquivo: com/nexus/erp/data/remote/dto/NfceDtos.kt
            </span>
            <button
              onClick={() => handleCopy(codeDto, 'dto')}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'dto' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Código Kotlin
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed">
            <pre>{codeDto}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: VIEWMODEL */}
      {activeTab === 'viewmodel' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-sky-100/80 p-3.5 rounded-2xl border border-sky-200">
            <span className="font-extrabold text-xs text-sky-900">
              Arquivo: com/nexus/erp/ui/pdv/PdvViewModel.kt
            </span>
            <button
              onClick={() => handleCopy(codeViewModel, 'vm')}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'vm' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Código Kotlin
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed">
            <pre>{codeViewModel}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 6: COMPOSE UI */}
      {activeTab === 'compose_ui' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-sky-100/80 p-3.5 rounded-2xl border border-sky-200">
            <span className="font-extrabold text-xs text-sky-900">
              Arquivo: com/nexus/erp/ui/pdv/PdvScreen.kt (Interface Jetpack Compose PDV Frente de Caixa)
            </span>
            <button
              onClick={() => handleCopy(codeComposeUi, 'compose')}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'compose' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Código Kotlin (PdvScreen.kt)
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px] overflow-y-auto">
            <pre>{codeComposeUi}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 7: PRISMA SCHEMA */}
      {activeTab === 'prisma_schema' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200">
            <span className="font-extrabold text-xs text-emerald-900">
              Arquivo: prisma/schema.prisma (PostgreSQL / Supabase / Neon)
            </span>
            <button
              onClick={() => handleCopy(codePrismaSchema, 'prisma')}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'prisma' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Prisma Schema
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px] overflow-y-auto">
            <pre>{codePrismaSchema}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 8: VERCEL SERVERLESS API */}
      {activeTab === 'vercel_api' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200">
            <span className="font-extrabold text-xs text-emerald-900">
              Arquivo: src/pages/api/pdv.ts (Serverless REST API Vercel)
            </span>
            <button
              onClick={() => handleCopy(codeVercelApi, 'vercel')}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'vercel' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Endpoints Vercel
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px] overflow-y-auto">
            <pre>{codeVercelApi}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 9: GITHUB & VERCEL DEPLOY GUIDE */}
      {activeTab === 'github_vercel_guide' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-purple-50 p-3.5 rounded-2xl border border-purple-200">
            <span className="font-extrabold text-xs text-purple-900">
              Guia Passo a Passo: Estrutura de Pastas, GitHub e Vercel
            </span>
            <button
              onClick={() => handleCopy(codeGithubVercelGuide, 'guide')}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'guide' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Instruções
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-purple-200 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px] overflow-y-auto">
            <pre>{codeGithubVercelGuide}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 11: SUPABASE GRADLE (.KTS) */}
      {activeTab === 'supabase_gradle' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-amber-50 p-3.5 rounded-2xl border border-amber-200">
            <span className="font-extrabold text-xs text-amber-900">
              Dependências do Supabase SDK para Android (app/build.gradle.kts)
            </span>
            <button
              onClick={() => handleCopy(codeGradleKts, 'supabase_gradle')}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'supabase_gradle' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Gradle KTS
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-amber-200 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px] overflow-y-auto">
            <pre>{codeGradleKts}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 12: SUPABASE SCRIPT SQL */}
      {activeTab === 'supabase_sql' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-amber-50 p-3.5 rounded-2xl border border-amber-200">
            <span className="font-extrabold text-xs text-amber-900">
              Script SQL para criar Tabelas, Relacionamentos e RLS no Painel Supabase
            </span>
            <button
              onClick={() => handleCopy(codeSupabaseSql, 'supabase_sql')}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'supabase_sql' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar Script SQL
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-amber-200 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px] overflow-y-auto">
            <pre>{codeSupabaseSql}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 13: SUPABASE REPOSITORY KOTLIN */}
      {activeTab === 'supabase_repo' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-amber-50 p-3.5 rounded-2xl border border-amber-200">
            <span className="font-extrabold text-xs text-amber-900">
              SupabaseRepository.kt - Classe Kotlin Coroutines para Sincronização Local-para-Nuvem
            </span>
            <button
              onClick={() => handleCopy(codeSupabaseRepo, 'supabase_repo')}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            >
              {copiedSection === 'supabase_repo' ? (
                <>
                  <Check className="w-4 h-4" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar SupabaseRepository.kt
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-amber-200 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed max-h-[600px] overflow-y-auto">
            <pre>{codeSupabaseRepo}</pre>
          </div>
        </div>
      )}

      {/* TAB CONTENT 6: SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-sky-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-sky-950 flex items-center gap-2">
              <Play className="w-4 h-4 text-amber-500" /> Teste Prático da Lógica Kotlin Coroutines & Room
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Simular Leitura de Código de Barras (EAN):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={simEan}
                    onChange={(e) => setSimEan(e.target.value)}
                    className="flex-1 p-2.5 bg-sky-50/50 border border-sky-200 rounded-xl font-mono text-sky-900"
                  />
                  <button
                    onClick={handleSimulateAddByEan}
                    className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl transition"
                  >
                    Bipar EAN
                  </button>
                </div>
              </div>

              {/* Cart Items */}
              <div className="border border-sky-100 rounded-2xl p-3 bg-sky-50/30 space-y-2">
                <span className="font-bold text-sky-900 block text-[11px] uppercase tracking-wider">
                  Itens no Carrinho (StateFlow MutableStateFlow):
                </span>
                {simCart.map((item, i) => (
                  <div
                    key={i}
                    className="p-2.5 bg-white border border-sky-200 rounded-xl flex justify-between items-center"
                  >
                    <div>
                      <p className="font-extrabold text-sky-950 text-xs">{item.name}</p>
                      <p className="text-[10px] text-sky-700 font-medium">{item.variation}</p>
                    </div>
                    <span className="font-black text-emerald-700">
                      R$ {(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Payment selector */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Forma de Pagamento:</label>
                <select
                  value={simPaymentMethod}
                  onChange={(e) => setSimPaymentMethod(e.target.value)}
                  className="w-full p-2.5 bg-sky-50/50 border border-sky-200 rounded-xl font-bold text-sky-900"
                >
                  <option value="PIX">PIX (Código 17)</option>
                  <option value="CARTAO_CREDITO">Cartão de Crédito (Código 03)</option>
                  <option value="CARTAO_DEBITO">Cartão de Débito (Código 04)</option>
                  <option value="DINHEIRO">Dinheiro (Código 01)</option>
                </select>
              </div>

              <button
                onClick={handleSimulateFinishSale}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" /> Executar PdvViewModel.finalizarVenda()
              </button>
            </div>
          </div>

          {/* Execution Log */}
          <div className="bg-slate-950 text-slate-100 p-6 rounded-3xl border border-slate-800 space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="font-bold text-amber-400 text-[11px] uppercase tracking-wider">
                Console Android Logcat (Dispatchers.IO)
              </span>
              <span className="text-[10px] text-slate-500">Android Studio Emulator</span>
            </div>

            <div className="h-80 overflow-y-auto space-y-2 text-[11px]">
              {simLog.length === 0 ? (
                <p className="text-slate-600 italic">Nenhuma ação executada ainda. Bipe um EAN para iniciar.</p>
              ) : (
                simLog.map((log, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-slate-900/90 rounded-lg border border-slate-800/80 text-sky-300 leading-relaxed"
                  >
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
