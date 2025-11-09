import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function queryWithText(prompt: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
        });

        const text = response.text;
        if (text) {
            return text;
        } else {
            throw new Error("API returned an empty response.");
        }

    } catch (error) {
        console.error("Error querying Gemini API:", error);
        throw new Error("Failed to get a response from the AI. Please check the console for more details.");
    }
}