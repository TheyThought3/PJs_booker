import { GoogleGenAI } from "@google/genai";
import { BookingState, User } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSchedule = async (
  query: string, 
  bookings: BookingState, 
  users: User[]
): Promise<string> => {
  try {
    const scheduleSummary = users.map(user => {
      const userBookings = bookings[user.id] || {};
      const bookingDetails = Object.entries(userBookings)
        .map(([date, status]) => {
           // Simplify for AI context
           if (status.isAvailable) return `${date} (Full Day)`;
           if (status.morning && status.night) return `${date} (Full Weekend)`;
           if (status.morning) return `${date} (Morning)`;
           if (status.night) return `${date} (Night)`;
           return null;
        })
        .filter(Boolean);
      
      return {
        name: user.name,
        role: user.role,
        availableSlots: bookingDetails
      };
    });

    const context = `
      Current Date: ${new Date().toISOString().split('T')[0]}
      Schedule Data: ${JSON.stringify(scheduleSummary, null, 2)}
      
      Task: You are an intelligent office assistant for the 'PJs' booking system. 
      Analyze the schedule data provided above and answer the user's question clearly and concisely.
      Note: 'Available' means they are working. On weekends, they might be available Morning, Night, or both.
      Keep the tone professional yet helpful.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { role: 'user', parts: [{ text: context }] },
        { role: 'user', parts: [{ text: query }] }
      ],
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "I couldn't analyze the schedule at this moment.";

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error while processing your request.";
  }
};
