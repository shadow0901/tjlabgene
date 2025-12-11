import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FilterCategory, SearchResponse } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    filters: {
      type: Type.OBJECT,
      properties: {
        [FilterCategory.ORGANISM]: { type: Type.ARRAY, items: { type: Type.STRING } },
        [FilterCategory.TISSUE]: { type: Type.ARRAY, items: { type: Type.STRING } },
        [FilterCategory.DISEASE]: { type: Type.ARRAY, items: { type: Type.STRING } },
        [FilterCategory.ASSAY]: { type: Type.ARRAY, items: { type: Type.STRING } },
        [FilterCategory.SEX]: { type: Type.ARRAY, items: { type: Type.STRING } },
        [FilterCategory.ETHNICITY]: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      description: "The filters to apply based on the user's request. Map common terms to standard scientific terms (e.g., 'human' -> 'Homo sapiens', 'mice' -> 'Mus musculus')."
    },
    explanation: {
      type: Type.STRING,
      description: "A brief explanation of how the query was interpreted."
    }
  },
  required: ["filters", "explanation"]
};

export const interpretQuery = async (query: string): Promise<SearchResponse> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key found");
    return { filters: {}, explanation: "API Key missing. Cannot process AI query." };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Translate this biological data query into a set of filters: "${query}".
      
      Available Filter Values (Strictly map to these if possible):
      Organisms: Homo sapiens, Mus musculus, Sus scrofa.
      Tissues: Lung, Brain, Blood, Kidney, Heart, Liver, Pancreas, Spleen.
      Diseases: Normal, COVID-19, Lung Adenocarcinoma, Alzheimer's disease, Type 2 Diabetes, Influenza.
      Assays: 10x 3' v3, 10x 3' v2, Smart-seq2, Sci-RNA-seq.
      Sex: Male, Female.
      
      Example: "Show me human lung cancer" -> { organism: ["Homo sapiens"], tissue: ["Lung"], disease: ["Lung Adenocarcinoma"] }
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as SearchResponse;

  } catch (error) {
    console.error("Gemini Error:", error);
    return { filters: {}, explanation: "Sorry, I couldn't understand that query." };
  }
};
