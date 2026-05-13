
import { GoogleGenAI, Type } from "@google/genai";
import { OCRReceiptResult, Message, StockPrediction, PricingAnalysis } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const predictStockNeeds = async (salesHistory: string): Promise<StockPrediction[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyse cet historique de ventes et l'état actuel du stock pour prédire les besoins de réapprovisionnement : "${salesHistory}". 
    Prédis la date de rupture estimée et suggère une quantité à commander.
    Réponds en FRANÇAIS.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            produitId: { type: Type.STRING },
            nom: { type: Type.STRING },
            dateRuptureEstimee: { type: Type.STRING },
            quantiteSuggeree: { type: Type.NUMBER },
            confiance: { type: Type.NUMBER }
          },
          required: ["produitId", "nom", "dateRuptureEstimee", "quantiteSuggeree"]
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};

export const scanReceipt = async (base64Image: string): Promise<OCRReceiptResult> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: "Extrais les informations de cette facture fournisseur ou ticket de caisse : Nom du fournisseur, Date, Total, et la liste des produits avec quantité et prix unitaire. Retourne en JSON." }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fournisseur: { type: Type.STRING },
          date: { type: Type.STRING },
          total: { type: Type.NUMBER },
          produits: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nom: { type: Type.STRING },
                quantite: { type: Type.NUMBER },
                prix: { type: Type.NUMBER }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const analyzePricing = async (productData: string): Promise<PricingAnalysis[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyse les prix de ces produits en fonction de la demande, de la saisonnalité et des marges : "${productData}". 
    Suggère des optimisations de prix (hausse ou baisse) avec une justification claire.
    Réponds en FRANÇAIS. Les prix sont en FCFA.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            produitId: { type: Type.STRING },
            nom: { type: Type.STRING },
            prixActuel: { type: Type.NUMBER },
            prixSuggere: { type: Type.NUMBER },
            raison: { type: Type.STRING },
            impactEstime: { type: Type.STRING }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};

export const getBusinessAssistantResponse = async (history: Message[], message: string, context: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      ...history.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ],
    config: {
      systemInstruction: `Tu es l'Expert Business de Smart Retail OS. Tu aides le gérant de la boutique à analyser ses performances, gérer son stock et optimiser ses ventes. 
      Voici le contexte actuel de la boutique : ${context}.
      Réponds de manière concise, professionnelle et basée sur les données. Utilise le français. Les prix sont en FCFA.`,
    }
  });

  return response.text || "Désolé, je ne peux pas analyser cela pour le moment.";
};
