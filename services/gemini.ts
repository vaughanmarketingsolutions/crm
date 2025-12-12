import { GoogleGenAI } from "@google/genai";
import { Lead } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateEmailDraft = async (lead: Lead, context: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Error: API Key missing.";

  const prompt = `
    You are an assistant for a roofing company called "RoofReady".
    Write a professional, friendly email to a customer.
    
    Customer Name: ${lead.name}
    Address: ${lead.address}
    Roof Type: ${lead.roofType}
    Current Status: ${lead.status}
    Context for email: ${context}
    
    Keep it concise (under 150 words). Include a placeholder for a signature.
    Do not include subject line in the body, just the body text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Could not generate email.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating draft. Please check your API key.";
  }
};

export const analyzeLeadNotes = async (notes: string): Promise<{ summary: string, sentiment: string, nextAction: string }> => {
  const ai = getAiClient();
  if (!ai) return { summary: "API Key missing", sentiment: "Neutral", nextAction: "Check Config" };

  const prompt = `
    Analyze these raw notes from a roofing sales call:
    "${notes}"

    Return a JSON object with:
    1. "summary": A clean, bulleted summary of the roof issues.
    2. "sentiment": One word (Positive, Neutral, Negative, Urgent).
    3. "nextAction": A recommended next step (e.g., "Send Estimate", "Schedule Inspection").
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return { summary: "Error processing notes.", sentiment: "Unknown", nextAction: "Manual Review" };
  }
};

export const estimateRoofJob = async (sqFt: number, type: string, damage: string): Promise<string> => {
    const ai = getAiClient();
    if (!ai) return "API Key missing";

    const prompt = `
      Provide a *rough* estimation range for a roofing job.
      
      Size: ${sqFt} sq ft
      Material: ${type}
      Damage Description: ${damage}
      
      Provide a low-end and high-end price range in USD based on standard US national averages. 
      Explain the primary cost drivers briefly.
      Disclaimer: State clearly this is an AI estimate and requires on-site inspection.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "Could not generate estimate.";
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Error generating estimate.";
    }
}
