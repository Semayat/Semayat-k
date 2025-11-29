import { GoogleGenAI, Type } from "@google/genai";
import { AiMetadata } from "../types";

// Helper to convert file to base64 purely for the API call
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/png;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeImagesForMetadata = async (files: File[]): Promise<AiMetadata> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY");
  }

  // We limit analysis to the first 3 images to save bandwidth/tokens while getting enough context
  const filesToAnalyze = files.slice(0, 3);
  const imageParts = await Promise.all(
    filesToAnalyze.map(async (file) => ({
      inlineData: {
        data: await fileToGenerativePart(file),
        mimeType: file.type,
      },
    }))
  );

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: [
        ...imageParts,
        {
          text: `You are an expert document archivist. Analyze these images (which are pages of a document) and generate metadata for a PDF cover page.
                 Provide a concise, professional Title, a short Summary (max 50 words), and 3-5 keywords/tags.`,
        },
      ],
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "A professional title for the document" },
          summary: { type: Type.STRING, description: "A concise summary of the content" },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Keywords describing the document"
          }
        },
        required: ["title", "summary", "tags"]
      }
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as AiMetadata;
  }

  throw new Error("Failed to generate metadata from Gemini");
};