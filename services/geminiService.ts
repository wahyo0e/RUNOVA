
import { GoogleGenAI } from "@google/genai";

// Always use the named parameter for API key and exclusively use process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCoachAdvice = async (stats: { distance: number, points: number, runs: number }) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `I have run a total of ${stats.distance.toFixed(2)} km over ${stats.runs} sessions. I currently have ${stats.points} points in Runova. Provide a short, motivating 2-sentence piece of advice to improve my running performance or encourage me to earn more rewards. Keep it professional yet energetic.`,
      config: {
        systemInstruction: "You are Runova AI Coach, a friendly and expert running motivator.",
      }
    });
    // Use .text property directly as per GenerateContentResponse definition.
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Keep pushing your limits! Every kilometer brings you closer to your next reward.";
  }
};

export const chatWithCoach = async (message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
  try {
    // Initializing chat with history to maintain conversational context.
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      history: history,
      config: {
        systemInstruction: "You are Runova AI Coach. You help users with running tips, health advice, and how to maximize their Runova rewards. Keep responses concise.",
      }
    });
    
    // sendMessage only takes a string message in the message parameter.
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm having trouble connecting right now, but stay hydrated and keep running!";
  }
};
