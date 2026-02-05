
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION, NPC_KNOWLEDGE_BASE } from "../constants";
import { Message } from "../types";

const API_KEY = process.env.API_KEY || "";

/**
 * Sends a message to Gemini.
 * @param userMessage The message text from the user.
 * @param history The previous conversation turns.
 * @param forceImage Whether to explicitly use an image generation model.
 */
export const sendMessageToGemini = async (userMessage: string, history: Message[], forceImage: boolean = false) => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is configured.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Detection logic: Explicit toggle or keyword based
  const isImageRequest = forceImage || /generate (an )?image|draw|create (a )?picture|visualize|show me a diagram|blueprint|schematic/i.test(userMessage);
  
  const modelToUse = isImageRequest ? "gemini-2.5-flash-image" : "gemini-3-flash-preview";

  // Format history for Gemini
  const contents = history.map(msg => ({
    role: msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: msg.text }]
  }));

  // Enhanced prompt for visual requests
  let finalPrompt = userMessage;
  if (isImageRequest) {
    // Quality modifiers for technical/engineering focus
    finalPrompt = `TECHNICAL VISUALIZATION: ${userMessage}. 
    Style: Professional engineering schematic, highly detailed, clean lines, high resolution, 4k. 
    Ensure technical accuracy where applicable.`;
  }

  contents.push({
    role: 'user',
    parts: [{ text: finalPrompt }]
  });

  const result = await ai.models.generateContent({
    model: modelToUse,
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION + "\n\nContext:\n" + NPC_KNOWLEDGE_BASE + 
        (isImageRequest ? "\n\nIMAGE MODE: You are now generating a visual engineering artifact. Focus on clarity and technical aesthetics." : ""),
      temperature: isImageRequest ? 1.0 : 0.7,
      topK: 40,
      topP: 0.95,
      ...(isImageRequest ? { imageConfig: { aspectRatio: "1:1" } } : {})
    },
  });

  let text = "";
  let imageUrl = undefined;

  if (result.candidates?.[0]?.content?.parts) {
    for (const part of result.candidates[0].content.parts) {
      if (part.text) {
        text += part.text;
      }
      if (part.inlineData) {
        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }

  return { text, imageUrl };
};
