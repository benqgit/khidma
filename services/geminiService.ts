// @google/genai guidelines followed: Using process.env.API_KEY directly for initialization.
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartServiceInterpretation = async (prompt: string, lang: 'fr' | 'ar') => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: `Tu es un assistant expert pour la plateforme marocaine Khidma.ma. 
        Ta mission est d'extraire la catégorie de service et la ville d'une requête utilisateur en Arabe ou en Français. 
        Retourne uniquement un JSON valide.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: "La catégorie de service identifiée (ex: plomberie, ménage, tech)" },
            city: { type: Type.STRING, description: "La ville marocaine mentionnée" },
            isUrgent: { type: Type.BOOLEAN, description: "Si la demande semble urgente" },
            confidence: { type: Type.NUMBER, description: "Score de confiance entre 0 et 1" }
          },
          required: ["category", "city"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini interpretation error:", error);
    return null;
  }
};
