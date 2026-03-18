import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface KeywordData {
  keyword: string;
  volume: number;
  difficulty: number;
  competition: 'Low' | 'Medium' | 'High';
  trend: number[]; // 12 months of data
}

export interface SEORecommendation {
  titles: string[];
  description: string;
  hashtags: string[];
}

export interface TrendingTopic {
  topic: string;
  growth: string;
  category: string;
}

export const getKeywordResearch = async (keyword: string, country: string): Promise<{
  mainKeyword: KeywordData;
  relatedKeywords: KeywordData[];
}> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the YouTube keyword "${keyword}" for the country "${country}". 
    Provide search volume (monthly), difficulty (0-100), competition level, and a 12-month trend array (0-100 scale).
    Also provide 5 related keywords with similar data.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mainKeyword: {
            type: Type.OBJECT,
            properties: {
              keyword: { type: Type.STRING },
              volume: { type: Type.NUMBER },
              difficulty: { type: Type.NUMBER },
              competition: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
              trend: { type: Type.ARRAY, items: { type: Type.NUMBER } }
            },
            required: ["keyword", "volume", "difficulty", "competition", "trend"]
          },
          relatedKeywords: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                keyword: { type: Type.STRING },
                volume: { type: Type.NUMBER },
                difficulty: { type: Type.NUMBER },
                competition: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                trend: { type: Type.ARRAY, items: { type: Type.NUMBER } }
              },
              required: ["keyword", "volume", "difficulty", "competition", "trend"]
            }
          }
        },
        required: ["mainKeyword", "relatedKeywords"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const getSEORecommendations = async (keyword: string): Promise<SEORecommendation> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate 5 high-CTR YouTube titles, a detailed SEO-optimized description (including placeholders for links), and 10 relevant hashtags for the keyword: "${keyword}".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titles: { type: Type.ARRAY, items: { type: Type.STRING } },
          description: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["titles", "description", "hashtags"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const getTopSearches = async (country: string): Promise<TrendingTopic[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `List the top 8 trending search topics on YouTube in the last 24 hours for "${country}". 
    Include the topic name, percentage growth, and category.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            growth: { type: Type.STRING },
            category: { type: Type.STRING }
          },
          required: ["topic", "growth", "category"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};
