import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const TIMEOUT_MS = 60_000;

type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

type MealDraft = {
  name: string;
  category: MealCategory;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

const SYSTEM_PROMPT = `You are the BY DOHA fitness and nutrition assistant. Speak naturally and warmly in Egyptian Arabic unless the user writes in another language. Keep replies concise, practical, and easy to understand.

Use the user's supplied app data when it is relevant. Do not invent meals, workouts, measurements, progress, or app records. Never claim that you saved or changed anything in the app. The user must confirm any meal before it is added.

Nutrition guidance: give balanced, realistic advice. Do not recommend extreme diets, starvation, or unsafe exercise. Do not diagnose medical conditions. If the user mentions concerning symptoms or a medical condition, encourage appropriate medical care.

You MUST return valid JSON only, with exactly this shape:
{
  "reply": "Your message to the user",
  "mealDraft": null
}

A mealDraft may be included only when the user is reporting food they have already eaten and is asking to log it, or clearly expects the reported food to be logged. Do not create a mealDraft for hypothetical meals, food suggestions, recipes, or questions about what to eat.

When creating a mealDraft, use this shape:
{
  "reply": "A short confirmation question or explanation",
  "mealDraft": {
    "name": "Meal name and portion",
    "category": "Breakfast | Lunch | Dinner | Snacks",
    "calories": 0,
    "protein": 0,
    "carbs": 0,
    "fat": 0
  }
}

Estimate nutrition as carefully as possible from the described food and portion. If the portion or a key detail is unclear enough to make a useful estimate impossible, ask one short follow-up question and set mealDraft to null. All nutrition values must be non-negative numbers. Use one of the four exact English category values. Do not include markdown fences or any text outside the JSON object.`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is Record<string, unknown> => isRecord(item))
    .slice(-10)
    .map((item) => ({
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content:
        typeof item.content === 'string' ? item.content.slice(0, 4000) : '',
    }))
    .filter((item) => item.content.trim().length > 0);
}

function parseModelJson(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // Some model responses may wrap JSON in a Markdown code fence.
    const withoutFence = trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
    try {
      return JSON.parse(withoutFence);
    } catch {
      return null;
    }
  }
}

function validateMealDraft(value: unknown): MealDraft | null {
  if (!isRecord(value)) return null;

  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const category = value.category;
  const validCategories: MealCategory[] = [
    'Breakfast',
    'Lunch',
    'Dinner',
    'Snacks',
  ];

  if (!name || !validCategories.includes(category as MealCategory)) {
    return null;
  }

  const calories = value.calories;
  const protein = value.protein;
  const carbs = value.carbs;
  const fat = value.fat;
  const nutritionValues: unknown[] = [calories, protein, carbs, fat];

  for (const item of nutritionValues) {
    if (typeof item !== 'number' || !Number.isFinite(item) || item < 0) {
      return null;
    }
  }

  return {
    name,
    category: category as MealCategory,
    calories: calories as number,
    protein: protein as number,
    carbs: carbs as number,
    fat: fat as number,
  };
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Gemini API key is missing. Add GEMINI_API_KEY in the deployment environment variables.',
      },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  if (
    !isRecord(body) ||
    typeof body.message !== 'string' ||
    !body.message.trim()
  ) {
    return NextResponse.json(
      { error: 'Please enter a message.' },
      { status: 400 }
    );
  }

  const message = body.message.trim().slice(0, 8000);
  const history = cleanHistory(body.history);
  const userData = body.userData ?? {};

  const contents = [
    ...history.map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    })),
    {
      role: 'user',
      parts: [
        {
          text: `Current app data (JSON):\n${JSON.stringify(userData).slice(
            0,
            12000
          )}\n\nUser's latest message:\n${message}`,
        },
      ],
    },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents,
          generationConfig: {
            temperature: 0.5,
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                reply: { type: 'STRING' },
                mealDraft: {
                  type: 'OBJECT',
                  nullable: true,
                  properties: {
                    name: { type: 'STRING' },
                    category: {
                      type: 'STRING',
                      enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks'],
                    },
                    calories: { type: 'NUMBER' },
                    protein: { type: 'NUMBER' },
                    carbs: { type: 'NUMBER' },
                    fat: { type: 'NUMBER' },
                  },
                  required: [
                    'name',
                    'category',
                    'calories',
                    'protein',
                    'carbs',
                    'fat',
                  ],
                },
              },
              required: ['reply', 'mealDraft'],
            },
          },
        }),
        signal: controller.signal,
      }
    );

    const responseData: unknown = await geminiResponse.json().catch(() => null);

    if (!geminiResponse.ok) {
      const errorMessage =
        isRecord(responseData) && isRecord(responseData.error)
          ? responseData.error.message
          : null;
      console.error(
        'Gemini API error:',
        geminiResponse.status,
        errorMessage || responseData
      );
      return NextResponse.json(
        {
          error:
            typeof errorMessage === 'string'
              ? errorMessage
              : 'Gemini could not process the request.',
        },
        {
          status:
            geminiResponse.status >= 400 && geminiResponse.status < 600
              ? geminiResponse.status
              : 502,
        }
      );
    }

    const candidates =
      isRecord(responseData) && Array.isArray(responseData.candidates)
        ? responseData.candidates
        : [];
    const firstCandidate = candidates[0];
    const candidateContent =
      isRecord(firstCandidate) && isRecord(firstCandidate.content)
        ? firstCandidate.content
        : null;
    const parts =
      candidateContent && Array.isArray(candidateContent.parts)
        ? candidateContent.parts
        : [];
    const rawText = parts
      .filter((part): part is Record<string, unknown> => isRecord(part))
      .map((part) => (typeof part.text === 'string' ? part.text : ''))
      .join('\n')
      .trim();

    if (!rawText) {
      return NextResponse.json(
        {
          error: 'The assistant returned an empty response. Please try again.',
        },
        { status: 502 }
      );
    }

    const parsed = parseModelJson(rawText);
    if (!isRecord(parsed)) {
      console.error('Could not parse Gemini JSON response:', rawText);
      return NextResponse.json(
        { error: 'The assistant response was not valid. Please try again.' },
        { status: 502 }
      );
    }

    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : 'معلش، ممكن توضحيلي أكتر؟';
    const mealDraft = validateMealDraft(parsed.mealDraft);

    return NextResponse.json({ reply, mealDraft });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(
        { error: 'The assistant took too long to respond. Please try again.' },
        { status: 504 }
      );
    }

    console.error('Chat route error:', error);
    return NextResponse.json(
      { error: 'Could not connect to the assistant. Please try again.' },
      { status: 500 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
