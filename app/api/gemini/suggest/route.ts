import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    const { destination, duration, existingItems } = await req.json();

    if (!destination || !duration) {
      return NextResponse.json({ error: "Destination and duration are required" }, { status: 400 });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide travel packing suggestions for a ${duration} trip to ${destination}. 
User already has these items (do not suggest them): ${existingItems ? existingItems.join(", ") : "None"}.
Identify missing essentials, standard items to pack, and any optional destination-specific items.`,
      config: {
        systemInstruction: "You are an expert travel assistant. Provide tailored suggestions based on the destination's climate, culture, and duration. Don't include items the user already has. Provide sensible defaults.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                  },
                  quantity: {
                    type: Type.INTEGER,
                  },
                  category: {
                    type: Type.STRING,
                  },
                  status: {
                    type: Type.STRING,
                    description: "Must be ONE OF: 'need_to_buy', 'missing_essentials', 'optional'.",
                  },
                  priority: {
                    type: Type.STRING,
                    description: "Must be ONE OF: 'low', 'medium', 'high'.",
                  },
                  notes: {
                    type: Type.STRING,
                    description: "Brief reason why this is recommended.",
                  }
                },
                required: ["name", "quantity", "category", "status", "priority", "notes"],
              },
            },
          },
          required: ["items"],
        },
      },
    });

    const parsedData = response.text ? JSON.parse(response.text) : { items: [] };

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error("Error generating suggestions:", error);
    if (error?.status === 429 || error?.response?.status === 429 || error?.message?.includes('429')) {
      return NextResponse.json({ error: "Rate limit reached", isRateLimit: true, retryAfter: 33 }, { status: 429 });
    }
    return NextResponse.json({ error: error?.message || "Failed to generate suggestions" }, { status: 500 });
  }
}
