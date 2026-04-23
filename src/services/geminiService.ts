import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("Gemini API Key is niet geconfigureerd. Voeg deze toe aan de Secrets.");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category: 'product' | 'installation' | 'other';
}

export interface Comparison {
  provider: string;
  price: number;
  notes: string;
}

export interface Quote {
  title: string;
  summary: string;
  items: LineItem[];
  comparisons: Comparison[];
  subtotal: number;
  taxAmount: number;
  total: number;
  competitiveDiscount: number;
  finalPrice: number;
  reasoning: string;
}

export async function generateQuote(description: string): Promise<Quote> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.error("API Key missing or placeholder found");
    throw new Error("De Gemini API Key ontbreekt. Klik op het tandwiel (instellingen) of het 'Secrets' icoon linksonder en zorg dat de GEMINI_API_KEY is ingevuld.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  console.log("Starten van AI offerte generatie voor:", description);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Je bent een expert in het maken van offertes. 
              De gebruiker geeft een beschrijving van een klus of producten. 
              Jouw taken:
              1. Zoek actuele prijzen voor de genoemde artikelen/producten.
              2. Schat realistische installatiekosten in.
              3. Vind prijzen van andere aanbieders (benchmark).
              4. Bepaal een scherpe, competitieve prijs voor de offerte.
              
              Gebruik de 'googleSearch' tool om actuele prijzen en vergelijkingen te vinden in de Nederlandse markt.
              
              Beschrijving van de gebruiker: ${description}`
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unitPrice: { type: Type.NUMBER },
                  total: { type: Type.NUMBER },
                  category: { type: Type.STRING, enum: ['product', 'installation', 'other'] }
                },
                required: ['description', 'quantity', 'unitPrice', 'total', 'category']
              }
            },
            comparisons: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  provider: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  notes: { type: Type.STRING }
                },
                required: ['provider', 'price', 'notes']
              }
            },
            subtotal: { type: Type.NUMBER },
            taxAmount: { type: Type.NUMBER },
            total: { type: Type.NUMBER },
            competitiveDiscount: { type: Type.NUMBER },
            finalPrice: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ['title', 'summary', 'items', 'comparisons', 'subtotal', 'taxAmount', 'total', 'competitiveDiscount', 'finalPrice', 'reasoning']
        },
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true }
      }
    } as any); // Using 'any' to bypass strict TS issues with newer tools config while maintaining compatibility

    if (!response.text) {
      console.error("AI gaf een leeg antwoord terug.");
      throw new Error("De AI kon geen offerte genereren. Probeer het met een kortere beschrijving.");
    }

    console.log("AI antwoord succesvol ontvangen");
    return JSON.parse(response.text.trim());
  } catch (error: any) {
    console.error("Fout in generateQuote:", error);
    if (error.message?.includes("API key")) {
      throw new Error("De API-sleutel is ongeldig. Controleer je instellingen.");
    }
    throw error;
  }
}
