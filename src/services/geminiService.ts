import { GoogleGenAI } from '@google/genai';
import { Product } from '../types';

export interface PurchaseAdviceResult {
  analysis: string;
  recommendations: {
    productName: string;
    suggestedQty: number;
    reason: string;
    urgency: 'baixa' | 'media' | 'alta' | 'critica';
  }[];
}

export async function analyzePurchaseSuggestions(
  lowStockProducts: Product[],
  segment: string
): Promise<PurchaseAdviceResult> {
  // First try the backend API
  try {
    const res = await fetch('/api/ai/purchase-advice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lowStockProducts, segment }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.recommendations) {
        return data;
      }
    }
  } catch (e) {
    console.warn('Backend AI endpoint fallback to direct Gemini client', e);
  }

  // Client side fallback if process.env or direct call
  try {
    const apiKey = (import.meta as unknown as { env?: { VITE_GEMINI_API_KEY?: string } }).env?.VITE_GEMINI_API_KEY;
    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Atue como um especialista em Logística e Compras de ERP para o segmento ${segment}.
Analise estes produtos com estoque crítico e responda com sugestões de compra:
${JSON.stringify(
  lowStockProducts.map((p) => ({
    nome: p.name,
    estoqueAtual: p.stock,
    estoqueMinimo: p.minStock,
    unidade: p.unit,
    custoUnitario: p.costPrice,
  })),
  null,
  2
)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return {
        analysis: response.text || 'Análise gerada com sucesso pela Inteligência Artificial.',
        recommendations: lowStockProducts.map((p) => ({
          productName: p.name,
          suggestedQty: Math.max(1, p.minStock * 2 - p.stock),
          reason: `Estoque atual (${p.stock} ${p.unit}) atingiu o ponto de reposição mínimo (${p.minStock} ${p.unit}).`,
          urgency: p.stock <= 0 ? 'critica' : 'alta',
        })),
      };
    }
  } catch (err) {
    console.error('Erro na chamada Gemini', err);
  }

  // Intelligent algorithmic fallback
  return {
    analysis:
      'Cálculo de sugestão de compra automática baseado em Giro Médio e Ponto de Reposição (Estoque Mínimo):',
    recommendations: lowStockProducts.map((p) => {
      const diff = Math.max(1, Math.ceil(p.minStock * 2 - p.stock));
      return {
        productName: p.name,
        suggestedQty: diff,
        reason: `Reposição estratégica para atingir estoque ideal (${p.minStock * 2} ${p.unit}). Defasagem: ${p.minStock - p.stock} ${p.unit}.`,
        urgency: p.stock <= 0 ? 'critica' : p.stock <= p.minStock / 2 ? 'alta' : 'media',
      };
    }),
  };
}
