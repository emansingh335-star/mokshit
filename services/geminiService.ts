
import { GoogleGenAI, Type } from "@google/genai";
import { ArchitectureResponse, FeedbackSubmission, TrendData, Task } from "../types";

// Use process.env.API_KEY directly as per guidelines
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateArchitecture = async (description: string, previousResponse?: ArchitectureResponse, feedback?: string): Promise<ArchitectureResponse> => {
  const ai = getAI();
  const prompt = feedback 
    ? `Based on the previous architecture: ${JSON.stringify(previousResponse)}, apply the following changes/optimizations: "${feedback}". Return the full updated architecture in the same JSON format.`
    : `Design a technical architecture for the following requirement: "${description}". Provide a detailed stack and a summary.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          projectName: { type: Type.STRING },
          summary: { type: Type.STRING },
          stack: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                name: { type: Type.STRING },
                reasoning: { type: Type.STRING },
                alternatives: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["category", "name", "reasoning"]
            }
          },
          diagramDescription: { type: Type.STRING, description: "A text description of the architecture flow" }
        },
        required: ["projectName", "summary", "stack", "diagramDescription"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const generateImage = async (prompt: string, aspectRatio: "1:1" | "16:9" | "9:16" = "1:1", referenceImage?: { data: string, mimeType: string }): Promise<string> => {
  const ai = getAI();
  const technicalPrompt = `Professional technical concept art: ${prompt}. Isometric 3D, high-detail render, tech aesthetic, clean lines, ambient occlusion, futuristic lighting. ${referenceImage ? "Use the provided image as a structural and compositional reference, maintaining its core layout while applying these stylistic changes." : ""}`;
  
  const parts: any[] = [{ text: technicalPrompt }];
  
  if (referenceImage) {
    parts.push({
      inlineData: {
        data: referenceImage.data,
        mimeType: referenceImage.mimeType,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: parts,
    },
    config: {
      imageConfig: {
        aspectRatio,
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to extract image data from response.");
};

export const generateVideo = async (prompt: string, aspectRatio: '16:9' | '9:16' = '16:9'): Promise<string> => {
  // Create a fresh instance to ensure it uses the latest selected API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `Professional high-tech cinematic video: ${prompt}. Futuristic aesthetic, clean minimalist design, high-quality rendering, 4k detail.`,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed or link missing.");

  // Fetch from the download link with the API key appended
  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!response.ok) {
    if (response.status === 404) throw new Error("Requested entity was not found.");
    throw new Error("Failed to download generated video.");
  }
  
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

export const createChatSession = (systemInstruction: string = "You are Nexus AI, a helpful technology architect assistant.") => {
  const ai = getAI();
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: { systemInstruction }
  });
};

export const getExecutiveBriefing = async (trends: TrendData[]): Promise<string> => {
  const ai = getAI();
  const trendSummary = trends.map(t => `${t.name} (${t.value}%)`).join(", ");
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these current tech adoption trends: ${trendSummary}. Provide a concise, 2-sentence executive briefing on what a CTO should prioritize today.`,
  });
  return response.text || "Systems operational. Awaiting further data points for synthesis.";
};

export const suggestNextTask = async (tasks: Task[]): Promise<string> => {
  const ai = getAI();
  const taskList = tasks.map(t => t.text).join(", ");
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on these active tasks: [${taskList}], what is one logical next step for this developer? Provide only the task text, max 10 words.`,
  });
  return response.text?.replace(/"/g, '') || "Review documentation for new modules.";
};

export const fetchTechNews = async (query: string = "Latest breakthrough technology news today") => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: query,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  return {
    text: response.text,
    sources: sources.map((chunk: any) => ({
      title: chunk.web?.title || 'Tech Source',
      url: chunk.web?.uri || '#'
    }))
  };
};

export const analyzeTrends = async (): Promise<TrendData[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Identify top 12 trending software technologies in 2024. Return only valid JSON array of objects with 'name', 'value' (0-100 score), and 'category' which must be one of: Frontend, Backend, Database, DevOps, AI/ML, Cloud, Language.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            value: { type: Type.NUMBER },
            category: { 
              type: Type.STRING,
              description: "One of: Frontend, Backend, Database, DevOps, AI/ML, Cloud, Language"
            }
          },
          required: ["name", "value", "category"]
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};

export const processFeedback = async (feedback: FeedbackSubmission): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `The user submitted feedback: Type: ${feedback.type}, Subject: ${feedback.subject}, Message: ${feedback.message}. 
               Generate a very short, professional, and tech-savvy "Thank You" message acknowledging their specific feedback. 
               Maximum 2 sentences.`,
  });

  return response.text || "Thank you for your valuable feedback. Our engineers have been notified.";
};
