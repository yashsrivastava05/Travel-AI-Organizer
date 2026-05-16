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
    const { notes } = await req.json();

    if (!notes) {
      return NextResponse.json({ error: "Notes are required" }, { status: 400 });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract travel packing items from the notes.

Return ONLY valid JSON.

Schema:
{
  "items": [
    {
      "name": "string",
      "status": "already_have | need_to_buy | packed | optional | missing_essentials",
      "quantity": number,
      "category": "string"
    }
  ]
}

Notes:
${notes}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsedData = response.text ? JSON.parse(response.text) : { items: [] };

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error("Error parsing notes:", error);
    if (error?.status === 429 || error?.response?.status === 429 || error?.message?.includes('429')) {
      return NextResponse.json({ error: "Rate limit reached", isRateLimit: true, retryAfter: 33 }, { status: 429 });
    }
    return NextResponse.json({ error: "Failed to parse notes" }, { status: 500 });
  }
}
