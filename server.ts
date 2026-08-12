import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Initialize Gemini AI lazily
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
  };

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      system: "Nexus ERP Multi-Segmento",
      time: new Date().toISOString(),
      nodeEnv: process.env.NODE_ENV || "development",
    });
  });

  // Simulated NFC-e SEFAZ API Endpoint
  app.post("/api/nfce/emitir", (req, res) => {
    const { sale, cscId, cscToken, uf } = req.body;
    
    if (!sale || !sale.totalAmount) {
      return res.status(400).json({ success: false, message: "Dados da venda inválidos" });
    }

    // Generate realistic 44-digit NFC-e Key: [UF(2)][AAMM(4)][CNPJ(14)][MOD(2)][SERIE(3)][NUMERO(9)][TIPO(1)][CODIGO(8)][DV(1)]
    const now = new Date();
    const ufCode = uf === "SP" ? "35" : uf === "RJ" ? "33" : uf === "MG" ? "31" : "35";
    const yearMonth = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}`;
    const cnpj = "12345678000195";
    const mod = "65"; // 65 = NFC-e
    const serie = "001";
    const number = String(Math.floor(100000 + Math.random() * 900000)).padStart(9, "0");
    const tpEmis = "1"; // Normal
    const cNF = String(Math.floor(10000000 + Math.random() * 90000000));
    const randomDV = Math.floor(1 + Math.random() * 9);
    
    const key = `${ufCode}${yearMonth}${cnpj}${mod}${serie}${number}${tpEmis}${cNF}${randomDV}`;
    const protocol = `1352600${Math.floor(100000000 + Math.random() * 900000000)}`;

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
  <NFe>
    <infNFe Id="NFe${key}" versao="4.00">
      <ide>
        <cUF>${ufCode}</cUF>
        <cNF>${cNF}</cNF>
        <natOp>VENDA AO CONSUMIDOR DENTRO DO ESTADO</natOp>
        <mod>65</mod>
        <serie>1</serie>
        <nNF>${parseInt(number, 10)}</nNF>
        <dhEmi>${now.toISOString()}</dhEmi>
        <tpNF>1</tpNF>
        <idDest>1</idDest>
        <cMunFG>3550308</cMunFG>
        <tpImp>4</tpImp>
        <tpEmis>1</tpEmis>
        <cDV>${randomDV}</cDV>
        <tpAmb>2</tpAmb>
        <finNFe>1</finNFe>
        <indFinal>1</indFinal>
        <indPres>1</indPres>
      </ide>
      <emit>
        <CNPJ>${cnpj}</CNPJ>
        <xNome>NEXUS ERP COMERCIO E SERVICOS LTDA</xNome>
        <xFant>NEXUS ERP MULTI-SEGMENTO</xFant>
        <enderEmit>
          <xLgr>AVENIDA PRINCIPAL</xLgr>
          <nro>1000</nro>
          <xBairro>CENTRO</xBairro>
          <cMun>3550308</cMun>
          <xMun>SAO PAULO</xMun>
          <UF>SP</UF>
          <CEP>01001000</CEP>
        </enderEmit>
        <IE>123456789110</IE>
        <CRT>1</CRT>
      </emit>
      <total>
        <ICMSTot>
          <vBC>0.00</vBC>
          <vICMS>0.00</vICMS>
          <vPROD>${sale.totalAmount.toFixed(2)}</vPROD>
          <vNF>${sale.netAmount.toFixed(2)}</vNF>
        </ICMSTot>
      </total>
    </infNFe>
  </NFe>
  <protNFe versao="4.00">
    <infProt>
      <tpAmb>2</tpAmb>
      <verAplic>NEXUS_NFE_V1.0</verAplic>
      <chNFe>${key}</chNFe>
      <dhRecbto>${now.toISOString()}</dhRecbto>
      <nProt>${protocol}</nProt>
      <digVal>Ax9Z+kL8M1p9Q=</digVal>
      <cStat>100</cStat>
      <xMotivo>Autorizado o uso da NF-e / NFC-e</xMotivo>
    </infProt>
  </protNFe>
</nfeProc>`;

    res.json({
      success: true,
      status: "100 - Autorizado o uso da NFC-e",
      key,
      protocol,
      number: parseInt(number, 10),
      serie: "1",
      issuedAt: now.toISOString(),
      xml,
      qrCodeUrl: `https://www.sefaz.${uf?.toLowerCase() || "sp"}.gov.br/nfce/qrcode?p=${key}|2|2|1|${cscToken || "CSC123"}`
    });
  });

  // Simulated AI Purchase Suggestion Assistant Endpoint
  app.post("/api/ai/purchase-advice", async (req, res) => {
    try {
      const { lowStockProducts, segment } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          analysis: "Sugestão inteligente calculada localmente: priorize os produtos abaixo da margem de segurança de estoque mínimo.",
          recommendations: lowStockProducts?.map((p: { name: string; minStock: number; stock: number }) => ({
            productName: p.name,
            reason: `Estoque atual (${p.stock}) abaixo do mínimo (${p.minStock}).`,
            urgency: p.stock === 0 ? "crítica" : "alta"
          })) || []
        });
      }

      const prompt = `Você é um especialista em gestão de suprimentos e compras de ERP para o segmento ${segment || "comércio"}.
Analise estes produtos com estoque baixo ou em ponto de pedido:
${JSON.stringify(lowStockProducts, null, 2)}

Forneça em formato JSON breve:
1. "summary": Resumo estratégico da necessidade de compra.
2. "actionPlan": Dicas práticas para negociar prazos ou lotes econômicos.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      res.json({
        rawText: response.text,
        success: true
      });
    } catch (err: unknown) {
      const error = err as Error;
      res.status(500).json({ error: error.message || "Erro na análise de compras AI" });
    }
  });

  // Vite middleware for dev or static serving for prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Nexus ERP] Servidor rodando em http://localhost:${PORT}`);
  });
}

startServer();
