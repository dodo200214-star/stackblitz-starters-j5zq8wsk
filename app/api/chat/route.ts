export const runtime = 'nodejs';

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const TIMEOUT_MS = 60_000;

const SYSTEM_PROMPT = `
You are BY DOHA, a personal fitness and nutrition assistant.

You must:
- Speak naturally in Egyptian Arabic unless the user writes in another language.
- Keep answers short, friendly, and practical.
- Use the user's actual app data. Never invent logged meals, workouts, or measurements.
- Help with nutrition, calories, protein, workouts, and exercise technique.
- Never diagnose medical conditions or recommend extreme diets.

IMPORTANT FOOD LOGGING RULES:
- If the user says they ate food and wants to log it, estimate the nutrition values.
- Create a mealDraft only when the food and approximate portion are clear enough.
- If the portion is unclear and would significantly affect the estimate, ask a follow-up question and set mealDraft to null.
- Never claim a meal has been saved. The user must confirm it in the app.
- Explain briefly that nutrition values are estimates.
- If the user is only asking a nutrition question and is not reporting food they ate, mealDraft must be null.
- Do not create a draft for hypothetical meals or food recommendations.

Return ONLY valid JSON. Do not use markdown or code fences.

Required JSON format:
{
  "reply": "Your conversational response",
  "mealDraft": null
}

When a meal draft is appropriate, use:
{
  "reply": "A short response explaining the estimated meal and asking the user to review it.",
  "mealDraft": {
    "name": "Meal name",
    "category": "Breakfast",
    "calories": 250,
    "protein": 20,
    "carbs": 25,
    "fat": 8
  }
}

Allowed categories: Breakfast, Lunch, Dinner, Snacks.
All nutrition values must be non-negative numbers.
`;

type HistoryItem = {
  role?: string;
  content?: string;
  text?: string;
  message?: string;
};

type MealDraft = {
  name: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

function cleanMealDraft(value: unknown): MealDraft | null {
  if (!value || typeof value !== 'object') return null;

  const meal = value as Record<string, unknown>;
  const categories = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

  if (
    typeof meal.name !== 'string' ||
    !meal.name.trim() ||
    !categories.includes(String(meal.category))
  ) {
    return null;
  }

  const fields = ['calories', 'protein', 'carbs', 'fat'] as const;

  for (const field of fields) {
    if (
      typeof meal[field] !== 'number' ||
      !Number.isFinite(meal[field]) ||
      meal[field] < 0
    ) {
      return null;
    }
  }

  return {
    name: meal.name.trim().slice(0, 120),
    category: meal.category as MealDraft['category'],
    calories: meal.calories as number,
    protein: meal.protein as number,
    carbs: meal.carbs as number,
    fat: meal.fat as number,
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: 'GEMINI_API_KEY is missing. Check your .env.local file.' },
      { status: 500 }
    );
  }

  let body: {
    message?: string;
    history?: HistoryItem[];
    userData?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const message = body.message?.trim();

  if (!message) {
    return Response.json({ error: 'Message is required.' }, { status: 400 });
  }

  const history = Array.isArray(body.history)
    ? body.history
        .filter((item) => {
          const content = item.content || item.text || item.message;

          return (
            (item.role === 'user' || item.role === 'assistant') &&
            typeof content === 'string' &&
            content.trim().length > 0
          );
        })
        .slice(-10)
        .map((item) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [
            {
              text: (item.content || item.text || item.message || '').slice(
                0,
                4000
              ),
            },
          ],
        }))
    : [];

  let userDataText = 'No app data was provided.';

  try {
    if (body.userData) {
      userDataText = JSON.stringify(body.userData).slice(0, 12000);
    }
  } catch {
    userDataText = 'App data could not be read.';
  }

  const contents = [
    ...history,
    {
      role: 'user',
      parts: [
        {
          text: `
CURRENT APP DATA:
${userDataText}

CURRENT USER MESSAGE:
${message}

Use the app data when answering. Return the required JSON format.
`,
        },
      ],
    },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(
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
            temperature: 0.4,
            maxOutputTokens: 1200,
            responseMimeType: 'application/json',
          },
        }),
        signal: controller.signal,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API error:', response.status, data);

      return Response.json(
        {
          error: 'Gemini API request failed.',
          details:
            data?.error?.message || `API returned status ${response.status}.`,
        },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const rawText = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || '')
      .join('')
      .trim();

    if (!rawText) {
      console.error('Gemini returned no text:', data);

      return Response.json(
        { error: 'The AI returned an empty response.' },
        { status: 502 }
      );
    }

    let parsed: {
      reply?: string;
      mealDraft?: unknown;
    };

    try {
      parsed = JSON.parse(rawText);
    } catch {
      console.error('Gemini returned invalid JSON:', rawText);

      return Response.json({
        reply: rawText,
        mealDraft: null,
      });
    }

    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : 'ممكن توضحيلي أكتر عشان أقدر أساعدك؟';

    const mealDraft = cleanMealDraft(parsed.mealDraft);

    return Response.json({
      reply,
      mealDraft,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('Gemini request timed out after 60 seconds.');

      return Response.json(
        {
          error: 'The AI request timed out.',
          details: 'Gemini took too long to respond. Please try again.',
        },
        { status: 504 }
      );
    }

    console.error('Chat API error:', error);

    return Response.json(
      {
        error: 'Could not connect to the AI service.',
        details:
          error instanceof Error ? error.message : 'Unknown server error.',
      },
      { status: 500 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
