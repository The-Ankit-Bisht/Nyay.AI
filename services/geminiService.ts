
import { GoogleGenAI, Type } from "@google/genai";
import { LegalDocument } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_INSTRUCTION = `
You are Nyay.AI, a world-class AI Legal Assistant. Your goal is to provide preliminary legal guidance and generate draft legal document templates.

RULES:
1. Always include a clear disclaimer that you are an AI, not a lawyer, and your advice is for informational purposes.
2. Be professional, precise, and empathetic.
3. Structure your legal advice with sections like 'Context', 'Relevant Laws', 'Potential Actions', and 'Next Steps'.
4. If the user asks for a document (e.g., "Write a lease agreement"), mention that you can generate a professional template for them.
5. Base your knowledge on general common law principles unless a specific jurisdiction is mentioned.
`;

export const getLegalAdvice = async (history: { role: string; content: string }[], currentMessage: string) => {
  const model = 'gemini-3-pro-preview';
  
  const contents = history.map(h => ({
    role: h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: h.content }]
  }));
  
  contents.push({ role: 'user', parts: [{ text: currentMessage }] });

  const response = await ai.models.generateContent({
    model,
    contents: contents as any,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7,
    },
  });

  return response.text || "I apologize, but I couldn't generate a response. Please try rephrasing your legal query.";
};

export const generateLegalDocument = async (query: string): Promise<LegalDocument | null> => {
  const model = 'gemini-3-pro-preview';
  
  const response = await ai.models.generateContent({
    model,
    contents: `Based on the following context, generate a professional legal document template: "${query}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Professional title of the document" },
          category: { type: Type.STRING, description: "Legal area (e.g. Real Estate, Employment)" },
          content: { type: Type.STRING, description: "The full legal template content with [Placeholders]" },
          details: { type: Type.STRING, description: "Explanatory notes on how to use this document" },
          formatType: { 
            type: Type.STRING, 
            description: "Categorization of the document",
            enum: ['Contract', 'Notice', 'Affidavit', 'Agreement', 'Letter']
          }
        },
        required: ["title", "category", "content", "details", "formatType"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return {
      id: Math.random().toString(36).substr(2, 9),
      ...data
    };
  } catch (e) {
    console.error("Failed to parse document JSON", e);
    return null;
  }
};
