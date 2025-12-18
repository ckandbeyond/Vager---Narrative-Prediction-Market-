import { GoogleGenAI } from "@google/genai";

// Helper to ensure API key is present
const getClient = (): GoogleGenAI => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please select an API key.");
  }
  return new GoogleGenAI({ apiKey });
};

export const checkApiKey = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    return await (window as any).aistudio.hasSelectedApiKey();
  }
  return false;
};

export const promptApiKey = async (): Promise<void> => {
    if (typeof window !== 'undefined' && (window as any).aistudio) {
        await (window as any).aistudio.openSelectKey();
    }
}

export const generateVideo = async (prompt: string): Promise<string> => {
  const run = async (retryCount = 0): Promise<string> => {
    try {
      const client = getClient();
      
      // Using veo-3.1-fast-generate-preview for speed in this demo
      let operation = await client.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '9:16' // Mobile portrait format
        }
      });

      // Poll for completion
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
        operation = await client.operations.getVideosOperation({ operation: operation });
      }

      if (operation.error) {
          throw new Error(operation.error.message || "Video generation failed");
      }

      const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!videoUri) {
        throw new Error("No video URI returned");
      }

      // Fetch the actual video blob
      const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
      if (!response.ok) {
          throw new Error("Failed to download video blob");
      }
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    } catch (e: any) {
      // Handle "Requested entity was not found" error by re-prompting for API key
      if (retryCount < 1 && (e.message?.includes("Requested entity was not found") || JSON.stringify(e).includes("Requested entity was not found"))) {
        console.warn("Caught 404 Entity Not Found. Prompting for API Key re-selection...");
        await promptApiKey();
        return run(retryCount + 1);
      }
      throw e;
    }
  };

  return run();
};

export const generateMarketQuestion = async (context: string): Promise<{question: string, optionA: string, optionB: string}> => {
    const client = getClient();
    const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Based on this video description: "${context}", generate a short, engaging 2-option prediction market question.
        Return JSON format with keys: question, optionA, optionB. Keep it short and punchy.`,
        config: {
            responseMimeType: 'application/json'
        }
    });
    
    const text = response.text;
    if(!text) throw new Error("Failed to generate text");
    return JSON.parse(text);
}