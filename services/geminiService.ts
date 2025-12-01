import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize client only if key exists to prevent immediate crashes in environments without keys
// though the prompt says assume it's valid.
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const refineMessage = async (originalMessage: string, tone: 'professional' | 'urgent' | 'casual' | 'promotional'): Promise<string> => {
  if (!ai) {
    throw new Error("API Key not found in environment");
  }

  const model = ai.models;
  const prompt = `Rewrite the following message for a Zalo community chat. 
  Tone: ${tone}. 
  Keep it concise but impactful. 
  Original message: "${originalMessage}"
  
  Return ONLY the rewritten message, no explanations.`;

  try {
    const response = await model.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || originalMessage;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return originalMessage; // Fallback
  }
};
