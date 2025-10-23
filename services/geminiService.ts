
import { GoogleGenAI, Type } from "@google/genai";
import type { ShootIdea } from '../types';

// Fix: Adhere to Gemini API coding guidelines for initialization.
// The API key is sourced directly from environment variables, and manual checks are removed
// as the guidelines state to assume the key is always available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const shootIdeaSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A catchy, short title for the photoshoot concept." },
    concept: { type: Type.STRING, description: "A detailed, imaginative paragraph describing the overall concept, mood, and story." },
    lighting: { type: Type.STRING, description: "Specific lighting suggestions (e.g., 'dramatic Rembrandt lighting', 'soft natural light')." },
    posing: { type: Type.STRING, description: "Creative posing ideas and directions for the model." },
    props: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of 3-5 key props to enhance the scene."
    }
  },
  required: ['title', 'concept', 'lighting', 'posing', 'props']
};

export async function generateShootIdeas(prompt: string): Promise<ShootIdea> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a single, creative, and detailed photoshoot idea based on the following theme: "${prompt}". Please be imaginative and provide practical suggestions.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: shootIdeaSchema,
        temperature: 0.8,
        topP: 0.9,
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Received an empty response from the Gemini API.");
    }
    const idea: ShootIdea = JSON.parse(jsonText.trim());
    return idea;

  } catch (error) {
    console.error("Error generating shoot ideas:", error);
    throw new Error("Failed to generate ideas from Gemini. The model may be unavailable or the request was invalid.");
  }
}
