
import { GoogleGenAI, Type } from "@google/genai";
import { AITaskResponse } from "../types";

// Initialize the Google GenAI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getTaskAdvice = async (taskTitle: string, dueDate: string): Promise<AITaskResponse | null> => {
  try {
    const prompt = `
      I have a task: "${taskTitle}" due on ${new Date(dueDate).toLocaleDateString()}.
      Please provide:
      1. A list of 3-5 small, actionable sub-steps to complete this task efficiently.
      2. A very short, encouraging sentence in Thai language to motivate me.
    `;

    // Always use gemini-3-flash-preview for basic text tasks
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Actionable steps to complete the task"
            },
            motivation: {
              type: Type.STRING,
              description: "A short motivational quote in Thai"
            }
          },
          required: ["steps", "motivation"]
        }
      }
    });

    // Directly access the .text property from the response
    const text = response.text?.trim();
    if (!text) return null;
    
    // Parse the JSON output from the model
    return JSON.parse(text) as AITaskResponse;

  } catch (error) {
    console.error("Error generating AI advice:", error);
    return null;
  }
};
