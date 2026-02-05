
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getDeathMessage = async (score: number, enemiesKilled: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a very short, creepy, and poetic horror "last thought" for a survivor who just died in a dark forest. 
      Their final score was ${score} and they managed to kill ${enemiesKilled} shadows. 
      The message should be 1-2 sentences maximum. Do not use generic 'Game Over' text. Make it sound like dark lore.`,
      config: {
        temperature: 0.9,
        topP: 0.95,
      }
    });

    return response.text?.trim() || "The shadows have finally claimed what was never yours to keep.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The darkness grows silent. You are forgotten.";
  }
};
