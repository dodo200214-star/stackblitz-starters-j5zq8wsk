'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: string;
};

type Day = {
  id: string;
  name: string;
  focus: string;
  exercises: Exercise[];
};

type SetLog = {
  weight: string;
  reps: string;
  done: boolean;
};

type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

type Meal = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
  category: MealCategory;
};

type SavedMeal = {
  id: string;
  name: string;
  ingredients: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type ProgressEntry = {
  id: string;
  date: string;
  weight: number;
  waist: number;
  hips: number;
  notes: string;
};

type Goals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

const STORAGE = {
  workout: 'by-doha-final-workout',
  meals: 'by-doha-meals',
  savedMeals: 'by-doha-saved-meals',
  progress: 'by-doha-progress',
  goals: 'by-doha-goals',
};

const initialGoals: Goals = {
  calories: 2000,
  protein: 130,
  carbs: 220,
  fat: 65,
};

const workoutDays: Day[] = [
  {
    id: 'lower-a',
    name: 'Lower A',
    focus: 'Glutes & Quads',
    exercises: [
      {
        id: 'hip-thrust-a',
        name: 'Hip Thrust',
        sets: 4,
        reps: '8–12',
        rest: '90 sec',
      },
      {
        id: 'rdl-a',
        name: 'Romanian Deadlift',
        sets: 3,
        reps: '10–12',
        rest: '90 sec',
      },
      {
        id: 'leg-press-a',
        name: 'Leg Press',
        sets: 3,
        reps: '10–12',
        rest: '90 sec',
      },
      {
        id: 'extension-a',
        name: 'Leg Extension',
        sets: 3,
        reps: '12–15',
        rest: '60 sec',
      },
      {
        id: 'kickback-a',
        name: 'Cable Kickback',
        sets: 3,
        reps: '12–15',
        rest: '60 sec',
      },
    ],
  },
  {
    id: 'upper-a',
    name: 'Upper A',
    focus: 'Shoulders & Arms',
    exercises: [
      {
        id: 'shoulder-press-a',
        name: 'Shoulder Press',
        sets: 3,
        reps: '8–12',
        rest: '90 sec',
      },
      {
        id: 'lateral-a',
        name: 'Lateral Raises',
        sets: 3,
        reps: '12–15',
        rest: '60 sec',
      },
      {
        id: 'chest-a',
        name: 'Chest Press',
        sets: 3,
        reps: '10–12',
        rest: '90 sec',
      },
      {
        id: 'curl-a',
        name: 'Bicep Curl',
        sets: 3,
        reps: '10–12',
        rest: '60 sec',
      },
      {
        id: 'triceps-a',
        name: 'Triceps Pushdown',
        sets: 3,
        reps: '10–12',
        rest: '60 sec',
      },
    ],
  },
  {
    id: 'lower-b',
    name: 'Lower B',
    focus: 'Glutes & Hamstrings',
    exercises: [
      {
        id: 'hip-thrust-b',
        name: 'Hip Thrust',
        sets: 4,
        reps: '8–12',
        rest: '90 sec',
      },
      {
        id: 'rdl-b',
        name: 'Romanian Deadlift',
        sets: 3,
        reps: '10–12',
        rest: '90 sec',
      },
      {
        id: 'curl-b',
        name: 'Leg Curl',
        sets: 3,
        reps: '10–12',
        rest: '60 sec',
      },
      {
        id: 'kickback-b',
        name: 'Cable Kickback',
        sets: 3,
        reps: '12–15',
        rest: '60 sec',
      },
      {
        id: 'abduction-b',
        name: 'Hip Abduction',
        sets: 3,
        reps: '15–20',
        rest: '60 sec',
      },
    ],
  },
  {
    id: 'upper-b',
    name: 'Upper B',
    focus: 'Shoulders & Upper Body',
    exercises: [
      {
        id: 'lateral-b',
        name: 'Lateral Raises',
        sets: 3,
        reps: '12–15',
        rest: '60 sec',
      },
      {
        id: 'rear-delt-b',
        name: 'Rear Delt Fly',
        sets: 3,
        reps: '12–15',
        rest: '60 sec',
      },
      {
        id: 'row-b',
        name: 'Seated Cable Row',
        sets: 3,
        reps: '10–12',
        rest: '90 sec',
      },
      {
        id: 'chest-b',
        name: 'Chest Press',
        sets: 3,
        reps: '10–12',
        rest: '90 sec',
      },
      {
        id: 'arms-b',
        name: 'Arm Superset',
        sets: 3,
        reps: '12–15',
        rest: '60 sec',
      },
    ],
  },
];

const foodExamples = [
  {
    name: 'Egg',
    aliases: ['egg', 'eggs', 'بيض', 'بيضة'],
    calories: 72,
    protein: 6.3,
    carbs: 0.4,
    fat: 4.8,
  },
  {
    name: 'Banana',
    aliases: ['banana', 'bananas', 'موز', 'موزة'],
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.4,
  },
  {
    name: 'Apple',
    aliases: ['apple', 'تفاح', 'تفاحة'],
    calories: 95,
    protein: 0.5,
    carbs: 25,
    fat: 0.3,
  },
  {
    name: 'Chicken breast',
    aliases: ['chicken', 'chicken breast', 'فراخ', 'صدور فراخ', 'دجاج'],
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
  },
  {
    name: 'Cooked rice',
    aliases: ['rice', 'رز', 'أرز'],
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
  },
  {
    name: 'Oats',
    aliases: ['oats', 'شوفان'],
    calories: 150,
    protein: 5,
    carbs: 27,
    fat: 3,
  },
  {
    name: 'Milk',
    aliases: ['milk', 'لبن', 'حليب'],
    calories: 61,
    protein: 3.2,
    carbs: 4.8,
    fat: 3.3,
  },
  {
    name: 'Greek yogurt',
    aliases: ['yogurt', 'زبادي', 'زبادي يوناني'],
    calories: 100,
    protein: 10,
    carbs: 6,
    fat: 3,
  },
  {
    name: 'Bread',
    aliases: ['bread', 'عيش', 'خبز', 'توست'],
    calories: 80,
    protein: 3,
    carbs: 15,
    fat: 1,
  },
  {
    name: 'Olive oil',
    aliases: ['olive oil', 'زيت زيتون'],
    calories: 119,
    protein: 0,
    carbs: 0,
    fat: 13.5,
  },
  {
    name: 'Cheese',
    aliases: ['cheese', 'جبنة', 'جبن'],
    calories: 80,
    protein: 5,
    carbs: 1,
    fat: 6,
  },
  {
    name: 'Potato',
    aliases: ['potato', 'potatoes', 'بطاطس', 'بطاطا'],
    calories: 130,
    protein: 3,
    carbs: 30,
    fat: 0.2,
  },
  {
    name: 'Tuna',
    aliases: ['tuna', 'تونة'],
    calories: 116,
    protein: 26,
    carbs: 0,
    fat: 1,
  },
];

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const formatDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

function Panel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-[#754052] bg-[#511326] p-4 shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}

function ProgressBar({
  value,
  goal,
  color = 'bg-[#754052]',
}: {
  value: number;
  goal: number;
  color?: string;
}) {
  const percent = goal > 0 ? Math.min((value / goal) * 100, 100) : 0;

  return (
    <div className="h-2 overflow-hidden rounded-full bg-[#320B18]">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
}: {
  label: string;
  value: string | number;
  unit?: string;
}) {
  return (
    <div className="rounded-xl bg-[#511326] p-3">
      <p className="text-xs text-[#B994A0]">{label}</p>
      <p className="mt-1 text-xl font-semibold text-[#F5F0E8]">
        {value}
        {unit && (
          <span className="ml-1 text-xs font-normal text-[#B994A0]">
            {unit}
          </span>
        )}
      </p>
    </div>
  );
}

export default function Home() {
  const [tab, setTab] = useState('Home');
  const [activeDay, setActiveDay] = useState('lower-a');

  const [logs, setLogs] = useState<Record<string, SetLog[]>>({});
  const [meals, setMeals] = useState<Meal[]>([]);
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>([]);
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [goals, setGoals] = useState<Goals>(initialGoals);
  const [loaded, setLoaded] = useState(false);

  const [mealName, setMealName] = useState('');
  const [mealCategory, setMealCategory] = useState<MealCategory>('Breakfast');
  const [mealCalories, setMealCalories] = useState('');
  const [mealProtein, setMealProtein] = useState('');
  const [mealCarbs, setMealCarbs] = useState('');
  const [mealFat, setMealFat] = useState('');
  const [editingMeal, setEditingMeal] = useState<string | null>(null);

  const [presetName, setPresetName] = useState('');
  const [presetIngredients, setPresetIngredients] = useState('');
  const [showPresetForm, setShowPresetForm] = useState(false);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hi! I can help you understand nutrition and your fitness routine. Tell me what you need.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [suggestion, setSuggestion] = useState<{
    name: string;
    category: MealCategory;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  } | null>(null);

  const [recording, setRecording] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const recognitionRef = useRef<any>(null);

  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    try {
      const storedWorkout = localStorage.getItem(STORAGE.workout);
      const storedMeals = localStorage.getItem(STORAGE.meals);
      const storedSavedMeals = localStorage.getItem(STORAGE.savedMeals);
      const storedProgress = localStorage.getItem(STORAGE.progress);
      const storedGoals = localStorage.getItem(STORAGE.goals);

      if (storedWorkout) setLogs(JSON.parse(storedWorkout));
      if (storedMeals) setMeals(JSON.parse(storedMeals));
      if (storedSavedMeals) setSavedMeals(JSON.parse(storedSavedMeals));
      if (storedProgress) setProgress(JSON.parse(storedProgress));
      if (storedGoals)
        setGoals({ ...initialGoals, ...JSON.parse(storedGoals) });
    } catch (error) {
      console.error('Could not load saved data:', error);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE.workout, JSON.stringify(logs));
  }, [logs, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE.meals, JSON.stringify(meals));
  }, [meals, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE.savedMeals, JSON.stringify(savedMeals));
  }, [savedMeals, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE.progress, JSON.stringify(progress));
  }, [progress, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE.goals, JSON.stringify(goals));
  }, [goals, loaded]);

  const todaysMeals = useMemo(
    () => meals.filter((meal) => meal.time.startsWith(today())),
    [meals]
  );

  const totals = useMemo(
    () =>
      todaysMeals.reduce(
        (acc, meal) => ({
          calories: acc.calories + Number(meal.calories || 0),
          protein: acc.protein + Number(meal.protein || 0),
          carbs: acc.carbs + Number(meal.carbs || 0),
          fat: acc.fat + Number(meal.fat || 0),
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [todaysMeals]
  );

  const remaining = {
    calories: Math.max(goals.calories - totals.calories, 0),
    protein: Math.max(goals.protein - totals.protein, 0),
    carbs: Math.max(goals.carbs - totals.carbs, 0),
    fat: Math.max(goals.fat - totals.fat, 0),
  };

  const activeWorkout =
    workoutDays.find((day) => day.id === activeDay) || workoutDays[0];

  const workoutStats = useMemo(() => {
    let completed = 0;
    let total = 0;
    let exercisesStarted = 0;

    workoutDays.forEach((day) => {
      day.exercises.forEach((exercise) => {
        const exerciseLogs = logs[exercise.id] || [];
        total += exercise.sets;

        const done = exerciseLogs.filter((set) => set.done).length;
        completed += done;

        if (exerciseLogs.some((set) => set.weight || set.reps || set.done)) {
          exercisesStarted += 1;
        }
      });
    });

    return { completed, total, exercisesStarted };
  }, [logs]);

  const latestProgress = progress.length
    ? [...progress].sort((a, b) => b.date.localeCompare(a.date))[0]
    : null;

  const updateSet = (
    exerciseId: string,
    setIndex: number,
    field: keyof SetLog,
    value: string | boolean
  ) => {
    setLogs((current) => {
      const existing = [...(current[exerciseId] || [])];

      while (existing.length <= setIndex) {
        existing.push({ weight: '', reps: '', done: false });
      }

      existing[setIndex] = {
        ...existing[setIndex],
        [field]: value,
      };

      return { ...current, [exerciseId]: existing };
    });
  };

  const resetMealForm = () => {
    setMealName('');
    setMealCalories('');
    setMealProtein('');
    setMealCarbs('');
    setMealFat('');
    setMealCategory('Breakfast');
    setEditingMeal(null);
  };

  const submitMeal = () => {
    if (!mealName.trim()) return;

    const meal: Meal = {
      id: editingMeal || makeId(),
      name: mealName.trim(),
      category: mealCategory,
      calories: Number(mealCalories) || 0,
      protein: Number(mealProtein) || 0,
      carbs: Number(mealCarbs) || 0,
      fat: Number(mealFat) || 0,
      time: editingMeal
        ? meals.find((item) => item.id === editingMeal)?.time ||
          new Date().toISOString()
        : new Date().toISOString(),
    };

    if (editingMeal) {
      setMeals((current) =>
        current.map((item) => (item.id === editingMeal ? meal : item))
      );
    } else {
      setMeals((current) => [meal, ...current]);
    }

    resetMealForm();
  };

  const editMeal = (meal: Meal) => {
    setMealName(meal.name);
    setMealCategory(meal.category || 'Breakfast');
    setMealCalories(String(meal.calories));
    setMealProtein(String(meal.protein));
    setMealCarbs(String(meal.carbs));
    setMealFat(String(meal.fat));
    setEditingMeal(meal.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteMeal = (id: string) => {
    setMeals((current) => current.filter((meal) => meal.id !== id));
  };

  const saveMealPreset = () => {
    if (!presetName.trim() || !mealName.trim()) return;

    setSavedMeals((current) => [
      {
        id: makeId(),
        name: presetName.trim(),
        ingredients: presetIngredients.trim(),
        calories: Number(mealCalories) || 0,
        protein: Number(mealProtein) || 0,
        carbs: Number(mealCarbs) || 0,
        fat: Number(mealFat) || 0,
      },
      ...current,
    ]);

    setPresetName('');
    setPresetIngredients('');
    setShowPresetForm(false);
  };

  const addPresetToDiary = (preset: SavedMeal) => {
    setMeals((current) => [
      {
        id: makeId(),
        name: preset.name,
        category: 'Snacks',
        calories: preset.calories,
        protein: preset.protein,
        carbs: preset.carbs,
        fat: preset.fat,
        time: new Date().toISOString(),
      },
      ...current,
    ]);
  };

  const saveProgress = () => {
    if (!weight && !waist && !hips) return;

    const entry: ProgressEntry = {
      id: makeId(),
      date: today(),
      weight: Number(weight) || 0,
      waist: Number(waist) || 0,
      hips: Number(hips) || 0,
      notes,
    };

    setProgress((current) => [entry, ...current]);
    setWeight('');
    setWaist('');
    setHips('');
    setNotes('');
  };

  const deleteProgress = (id: string) => {
    setProgress((current) => current.filter((entry) => entry.id !== id));
  };

  const findFood = (query: string) => {
    const normalized = query.toLowerCase().trim();

    return foodExamples.find((food) =>
      food.aliases.some((alias) => normalized.includes(alias.toLowerCase()))
    );
  };

  const sendChat = async (message?: string) => {
    const text = (message || chatInput).trim();
    if (!text || isSending) return;

    const history = chatMessages.slice(-10).map((item) => ({
      role: item.role,
      content: item.text,
    }));

    setChatMessages((current) => [...current, { role: 'user', text }]);
    setChatInput('');
    setSuggestion(null);
    setSpeechError('');
    setIsSending(true);

    const userData = {
      goals,
      todayNutrition: {
        calories: totals.calories,
        protein: totals.protein,
        carbs: totals.carbs,
        fat: totals.fat,
        remaining,
        meals: todaysMeals,
      },
      workoutStats,
      workoutPlan: workoutDays,
      workoutLogs: logs,
      latestProgress,
      recentProgress: progress.slice(0, 5),
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history, userData }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.');
      }

      setChatMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text:
            data.reply || 'I could not generate a response. Please try again.',
        },
      ]);

      const draft = data.mealDraft;
      const validCategories: MealCategory[] = [
        'Breakfast',
        'Lunch',
        'Dinner',
        'Snacks',
      ];

      if (
        draft &&
        typeof draft.name === 'string' &&
        draft.name.trim() &&
        validCategories.includes(draft.category) &&
        [draft.calories, draft.protein, draft.carbs, draft.fat].every(
          (value) =>
            typeof value === 'number' && Number.isFinite(value) && value >= 0
        )
      ) {
        setSuggestion({
          name: draft.name.trim(),
          category: draft.category,
          calories: draft.calories,
          protein: draft.protein,
          carbs: draft.carbs,
          fat: draft.fat,
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      setChatMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: 'Sorry, I could not connect right now. Please try again in a moment.',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const addSuggestionToDiary = () => {
    if (!suggestion) return;

    setMeals((current) => [
      {
        id: makeId(),
        name: suggestion.name,
        category: suggestion.category,
        calories: suggestion.calories,
        protein: suggestion.protein,
        carbs: suggestion.carbs,
        fat: suggestion.fat,
        time: new Date().toISOString(),
      },
      ...current,
    ]);

    setChatMessages((current) => [
      ...current,
      {
        role: 'assistant',
        text: `${suggestion.name} has been added to your diary.`,
      },
    ]);

    setSuggestion(null);
  };

  const startRecording = () => {
    setSpeechError('');

    const SpeechRecognition =
      typeof window !== 'undefined'
        ? (window as any).SpeechRecognition ||
          (window as any).webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      setSpeechError('Voice recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-EG';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setChatInput(transcript);
      setRecording(false);
    };

    recognition.onerror = () => {
      setSpeechError('Could not recognize your voice. Please try again.');
      setRecording(false);
    };

    recognition.onend = () => setRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setRecording(true);
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setRecording(false);
  };

  const renderExercise = (exercise: Exercise) => {
    const exerciseLogs = logs[exercise.id] || [];

    return (
      <Panel key={exercise.id} className="mb-3">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-[#F5F0E8]">{exercise.name}</h3>
            <p className="mt-1 text-xs text-[#B994A0]">
              {exercise.sets} sets · {exercise.reps} reps · Rest {exercise.rest}
            </p>
          </div>
          <span className="rounded-full bg-[#754052] px-3 py-1 text-xs text-[#D8C5B2]">
            {exerciseLogs.filter((set) => set.done).length}/{exercise.sets}
          </span>
        </div>

        <div className="grid grid-cols-[40px_1fr_1fr_42px] items-center gap-2 text-xs text-[#B994A0]">
          <span>Set</span>
          <span>Weight (kg)</span>
          <span>Reps</span>
          <span className="text-center">Done</span>
        </div>

        {Array.from({ length: exercise.sets }).map((_, index) => {
          const set = exerciseLogs[index] || {
            weight: '',
            reps: '',
            done: false,
          };

          return (
            <div
              key={index}
              className="mt-2 grid grid-cols-[40px_1fr_1fr_42px] items-center gap-2"
            >
              <span className="text-sm text-[#B994A0]">{index + 1}</span>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={set.weight}
                onChange={(e) =>
                  updateSet(exercise.id, index, 'weight', e.target.value)
                }
                className="min-w-0 rounded-lg border border-[#754052] bg-[#511326] px-2 py-2 text-sm text-[#F5F0E8] outline-none focus:border-[#D8C5B2]"
              />
              <input
                type="number"
                min="0"
                placeholder="0"
                value={set.reps}
                onChange={(e) =>
                  updateSet(exercise.id, index, 'reps', e.target.value)
                }
                className="min-w-0 rounded-lg border border-[#754052] bg-[#511326] px-2 py-2 text-sm text-[#F5F0E8] outline-none focus:border-[#D8C5B2]"
              />
              <button
                onClick={() => updateSet(exercise.id, index, 'done', !set.done)}
                className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full border text-sm ${
                  set.done
                    ? 'border-[#754052] bg-[#754052] text-white'
                    : 'border-[#754052] text-transparent'
                }`}
                aria-label="Mark set complete"
              >
                ✓
              </button>
            </div>
          );
        })}
      </Panel>
    );
  };

  const NavButton = ({ name, symbol }: { name: string; symbol: string }) => (
    <button
      onClick={() => setTab(name)}
      className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[10px] ${
        tab === name ? 'font-semibold text-[#D8C5B2]' : 'text-[#B994A0]'
      }`}
    >
      <span className="text-lg">{symbol}</span>
      <span>{name}</span>
    </button>
  );

  const MacroCard = ({
    label,
    value,
    goal,
    color,
  }: {
    label: string;
    value: number;
    goal: number;
    color: string;
  }) => (
    <div className="rounded-xl bg-[#511326] p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-[#B994A0]">{label}</span>
        <span className="text-xs font-semibold text-[#F5F0E8]">
          {Math.round(value)} / {goal}g
        </span>
      </div>
      <ProgressBar value={value} goal={goal} color={color} />
      <p className="mt-2 text-[11px] text-[#B994A0]">
        {Math.round(Math.max(goal - value, 0))}g remaining
      </p>
    </div>
  );

  const HomeScreen = () => (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#754052] p-5 text-white">
        <p className="text-xs tracking-[0.2em] text-[#D8C5B2]">
          YOUR PERSONAL SPACE
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-wide">BY DOHA</h1>
        <p className="mt-2 text-sm text-[#F5F0E8]">
          Small steps. Stronger habits.
        </p>
        <p className="mt-5 text-xs text-[#D8C5B2]">{formatDate(today())}</p>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F0E8]">
            Today&apos;s overview
          </h2>
          <p className="text-xs text-[#B994A0]">Your daily check-in</p>
        </div>
        <button
          onClick={() => setTab('Nutrition')}
          className="text-xs font-semibold text-[#D8C5B2]"
        >
          View nutrition →
        </button>
      </div>

      <Panel>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#F5F0E8]">Calories</p>
            <p className="mt-1 text-xs text-[#B994A0]">
              Based on meals you logged today
            </p>
          </div>
          <span className="rounded-full bg-[#754052] px-3 py-1 text-xs text-[#D8C5B2]">
            {todaysMeals.length} meals
          </span>
        </div>

        <div className="my-4 flex items-end justify-between">
          <div>
            <p className="text-3xl font-semibold text-[#F5F0E8]">
              {Math.round(totals.calories)}
            </p>
            <p className="text-xs text-[#B994A0]">kcal consumed</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-semibold text-[#D8C5B2]">
              {Math.round(remaining.calories)}
            </p>
            <p className="text-xs text-[#B994A0]">kcal remaining</p>
          </div>
        </div>

        <ProgressBar value={totals.calories} goal={goals.calories} />
        <p className="mt-2 text-right text-xs text-[#B994A0]">
          Daily goal: {goals.calories} kcal
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#511326] p-2">
            <p className="text-xs text-[#B994A0]">Protein</p>
            <p className="mt-1 font-semibold text-[#F5F0E8]">
              {Math.round(totals.protein)}g
            </p>
            <p className="text-[10px] text-[#B994A0]">
              {Math.round(remaining.protein)}g left
            </p>
          </div>
          <div className="rounded-xl bg-[#511326] p-2">
            <p className="text-xs text-[#B994A0]">Carbs</p>
            <p className="mt-1 font-semibold text-[#F5F0E8]">
              {Math.round(totals.carbs)}g
            </p>
            <p className="text-[10px] text-[#B994A0]">
              {Math.round(remaining.carbs)}g left
            </p>
          </div>
          <div className="rounded-xl bg-[#511326] p-2">
            <p className="text-xs text-[#B994A0]">Fat</p>
            <p className="mt-1 font-semibold text-[#F5F0E8]">
              {Math.round(totals.fat)}g
            </p>
            <p className="text-[10px] text-[#B994A0]">
              {Math.round(remaining.fat)}g left
            </p>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setTab('Nutrition')}
          className="rounded-2xl border border-[#754052] bg-[#511326] p-4 text-left shadow-sm"
        >
          <span className="text-xl">＋</span>
          <p className="mt-2 font-semibold text-[#F5F0E8]">Log a meal</p>
          <p className="mt-1 text-xs text-[#B994A0]">Add your food & macros</p>
        </button>
        <button
          onClick={() => setTab('Workout')}
          className="rounded-2xl border border-[#754052] bg-[#511326] p-4 text-left shadow-sm"
        >
          <span className="text-xl">↗</span>
          <p className="mt-2 font-semibold text-[#F5F0E8]">Start workout</p>
          <p className="mt-1 text-xs text-[#B994A0]">Track weights & reps</p>
        </button>
      </div>

      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[#F5F0E8]">Workout log</h3>
            <p className="text-xs text-[#B994A0]">
              Your saved training records
            </p>
          </div>
          <button
            onClick={() => setTab('Workout')}
            className="text-xs text-[#D8C5B2]"
          >
            Open →
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Completed sets" value={workoutStats.completed} />
          <Stat label="Total sets" value={workoutStats.total} />
          <Stat
            label="Exercises logged"
            value={workoutStats.exercisesStarted}
          />
        </div>
        <p className="mt-3 text-[10px] text-[#B994A0]">
          Counts are from your saved workout records, not only today&apos;s
          session.
        </p>
      </Panel>

      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[#F5F0E8]">Latest progress</h3>
            <p className="text-xs text-[#B994A0]">
              Your most recent measurements
            </p>
          </div>
          <button
            onClick={() => setTab('Progress')}
            className="text-xs text-[#D8C5B2]"
          >
            View all →
          </button>
        </div>

        {latestProgress ? (
          <>
            <p className="mb-3 text-xs text-[#B994A0]">
              {formatDate(latestProgress.date)}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <Stat
                label="Weight"
                value={latestProgress.weight || '—'}
                unit="kg"
              />
              <Stat
                label="Waist"
                value={latestProgress.waist || '—'}
                unit="cm"
              />
              <Stat label="Hips" value={latestProgress.hips || '—'} unit="cm" />
            </div>
          </>
        ) : (
          <div className="rounded-xl bg-[#511326] p-4 text-center">
            <p className="text-sm text-[#B994A0]">No measurements yet.</p>
            <button
              onClick={() => setTab('Progress')}
              className="mt-2 text-xs font-semibold text-[#D8C5B2]"
            >
              Add your first check-in →
            </button>
          </div>
        )}
      </Panel>

      <p className="pb-2 text-center text-xs text-[#B994A0]">
        Your journey, your pace.
      </p>
    </div>
  );

  const WorkoutScreen = () => (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#F5F0E8]">Workout</h1>
        <p className="mt-1 text-sm text-[#B994A0]">
          Track every set, weight and rep.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {workoutDays.map((day) => (
          <button
            key={day.id}
            onClick={() => setActiveDay(day.id)}
            className={`rounded-xl px-2 py-3 text-xs font-semibold ${
              activeDay === day.id
                ? 'bg-[#754052] text-white'
                : 'border border-[#754052] bg-[#511326] text-[#D8C5B2]'
            }`}
          >
            {day.name}
          </button>
        ))}
      </div>

      <Panel>
        <h2 className="text-lg font-semibold text-[#F5F0E8]">
          {activeWorkout.name}
        </h2>
        <p className="mt-1 text-sm text-[#B994A0]">{activeWorkout.focus}</p>
        <div className="mt-3">
          <ProgressBar
            value={activeWorkout.exercises.reduce(
              (sum, exercise) =>
                sum +
                (logs[exercise.id] || []).filter((set) => set.done).length,
              0
            )}
            goal={activeWorkout.exercises.reduce(
              (sum, exercise) => sum + exercise.sets,
              0
            )}
          />
        </div>
      </Panel>

      {activeWorkout.exercises.map(renderExercise)}

      <Panel>
        <h3 className="font-semibold text-[#F5F0E8]">Weekly schedule</h3>
        <div className="mt-3 space-y-2">
          {workoutDays.map((day, index) => (
            <button
              key={day.id}
              onClick={() => setActiveDay(day.id)}
              className="flex w-full items-center justify-between rounded-xl bg-[#511326] p-3 text-left"
            >
              <div>
                <p className="text-sm font-medium text-[#F5F0E8]">
                  Day {index + 1} · {day.name}
                </p>
                <p className="text-xs text-[#B994A0]">{day.focus}</p>
              </div>
              <span className="text-[#D8C5B2]">→</span>
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );

  const NutritionScreen = () => (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#F5F0E8]">Nutrition</h1>
        <p className="mt-1 text-sm text-[#B994A0]">
          Your food diary and daily macros.
        </p>
      </div>

      <Panel>
        <h2 className="font-semibold text-[#F5F0E8]">Daily calories</h2>
        <div className="my-3 flex items-end justify-between">
          <div>
            <p className="text-3xl font-semibold text-[#F5F0E8]">
              {Math.round(totals.calories)}
            </p>
            <p className="text-xs text-[#B994A0]">Consumed today</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-semibold text-[#D8C5B2]">
              {Math.round(remaining.calories)}
            </p>
            <p className="text-xs text-[#B994A0]">Remaining</p>
          </div>
        </div>
        <ProgressBar value={totals.calories} goal={goals.calories} />
        <p className="mt-2 text-right text-xs text-[#B994A0]">
          Goal: {goals.calories} kcal
        </p>

        <div className="mt-4 space-y-3">
          <MacroCard
            label="Protein"
            value={totals.protein}
            goal={goals.protein}
            color="bg-[#754052]"
          />
          <MacroCard
            label="Carbs"
            value={totals.carbs}
            goal={goals.carbs}
            color="bg-[#B58A70]"
          />
          <MacroCard
            label="Fat"
            value={totals.fat}
            goal={goals.fat}
            color="bg-[#9B777F]"
          />
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-3 font-semibold text-[#F5F0E8]">Daily goals</h2>
        <p className="mb-3 text-xs text-[#B994A0]">
          These are editable placeholders, not prescribed nutrition targets.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ['calories', 'Calories (kcal)'],
              ['protein', 'Protein (g)'],
              ['carbs', 'Carbs (g)'],
              ['fat', 'Fat (g)'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="text-xs text-[#B994A0]">
              {label}
              <input
                type="number"
                min="0"
                value={goals[key]}
                onChange={(e) =>
                  setGoals((current) => ({
                    ...current,
                    [key]: Number(e.target.value),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-[#754052] bg-[#511326] px-3 py-2 text-sm text-[#F5F0E8] outline-none focus:border-[#D8C5B2]"
              />
            </label>
          ))}
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-3 font-semibold text-[#F5F0E8]">
          {editingMeal ? 'Edit meal' : 'Add a meal'}
        </h2>

        <div className="space-y-3">
          <label className="block text-xs text-[#B994A0]">
            Meal name
            <input
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              placeholder="e.g. Eggs and toast"
              className="mt-1 w-full rounded-lg border border-[#754052] bg-[#511326] px-3 py-3 text-sm text-[#F5F0E8] outline-none focus:border-[#D8C5B2]"
            />
          </label>

          <label className="block text-xs text-[#B994A0]">
            Category
            <select
              value={mealCategory}
              onChange={(e) => setMealCategory(e.target.value as MealCategory)}
              className="mt-1 w-full rounded-lg border border-[#754052] bg-[#511326] px-3 py-3 text-sm text-[#F5F0E8] outline-none"
            >
              {(
                ['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as MealCategory[]
              ).map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ['calories', 'Calories (kcal)', mealCalories, setMealCalories],
                ['protein', 'Protein (g)', mealProtein, setMealProtein],
                ['carbs', 'Carbs (g)', mealCarbs, setMealCarbs],
                ['fat', 'Fat (g)', mealFat, setMealFat],
              ] as const
            ).map(([key, label, value, setter]) => (
              <label key={key} className="text-xs text-[#B994A0]">
                {label}
                <input
                  type="number"
                  min="0"
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  placeholder="0"
                  className="mt-1 w-full rounded-lg border border-[#754052] bg-[#511326] px-3 py-3 text-sm text-[#F5F0E8] outline-none focus:border-[#D8C5B2]"
                />
              </label>
            ))}
          </div>

          <button
            onClick={submitMeal}
            disabled={!mealName.trim()}
            className="w-full rounded-xl bg-[#754052] py-3 text-sm font-semibold text-white disabled:opacity-40"
          >
            {editingMeal ? 'Save changes' : 'Add to today’s diary'}
          </button>

          {editingMeal && (
            <button
              onClick={resetMealForm}
              className="w-full py-2 text-xs text-[#D8C5B2]"
            >
              Cancel editing
            </button>
          )}

          {!editingMeal && mealName.trim() && (
            <button
              onClick={() => setShowPresetForm((current) => !current)}
              className="w-full rounded-xl border border-[#754052] py-2 text-xs font-medium text-[#D8C5B2]"
            >
              Save this meal as a template
            </button>
          )}

          {showPresetForm && (
            <div className="space-y-2 rounded-xl bg-[#511326] p-3">
              <input
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Template name"
                className="w-full rounded-lg border border-[#754052] bg-[#511326] px-3 py-2 text-sm outline-none"
              />
              <input
                value={presetIngredients}
                onChange={(e) => setPresetIngredients(e.target.value)}
                placeholder="Ingredients (optional)"
                className="w-full rounded-lg border border-[#754052] bg-[#511326] px-3 py-2 text-sm outline-none"
              />
              <button
                onClick={saveMealPreset}
                disabled={!presetName.trim()}
                className="w-full rounded-lg bg-[#754052] py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                Save template
              </button>
            </div>
          )}
        </div>
      </Panel>

      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-[#F5F0E8]">
            Today&apos;s food diary
          </h2>
          <span className="text-xs text-[#B994A0]">
            {todaysMeals.length} entries
          </span>
        </div>

        {todaysMeals.length === 0 ? (
          <p className="rounded-xl bg-[#511326] p-4 text-center text-sm text-[#B994A0]">
            No meals logged yet. Add your first meal above.
          </p>
        ) : (
          <div className="space-y-3">
            {todaysMeals.map((meal) => (
              <div key={meal.id} className="rounded-xl bg-[#511326] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-[#F5F0E8]">{meal.name}</p>
                    <p className="mt-1 text-xs text-[#B994A0]">
                      {meal.category}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#D8C5B2]">
                    {meal.calories} kcal
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#B994A0]">
                  <span>P {meal.protein}g</span>
                  <span>C {meal.carbs}g</span>
                  <span>F {meal.fat}g</span>
                </div>
                <div className="mt-3 flex gap-4 border-t border-[#754052] pt-2">
                  <button
                    onClick={() => editMeal(meal)}
                    className="text-xs font-medium text-[#D8C5B2]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteMeal(meal.id)}
                    className="text-xs text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel>
        <h2 className="mb-3 font-semibold text-[#F5F0E8]">
          Saved meal templates
        </h2>
        {savedMeals.length === 0 ? (
          <p className="text-sm text-[#B994A0]">
            Save meals you eat often to add them quickly next time.
          </p>
        ) : (
          <div className="space-y-2">
            {savedMeals.map((preset) => (
              <div key={preset.id} className="rounded-xl bg-[#511326] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-[#F5F0E8]">{preset.name}</p>
                    {preset.ingredients && (
                      <p className="mt-1 text-xs text-[#B994A0]">
                        {preset.ingredients}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-[#D8C5B2]">
                      {preset.calories} kcal · P {preset.protein}g · C{' '}
                      {preset.carbs}g · F {preset.fat}g
                    </p>
                  </div>
                  <button
                    onClick={() => addPresetToDiary(preset)}
                    className="rounded-lg bg-[#754052] px-3 py-2 text-xs font-medium text-white"
                  >
                    Add
                  </button>
                </div>
                <button
                  onClick={() =>
                    setSavedMeals((current) =>
                      current.filter((item) => item.id !== preset.id)
                    )
                  }
                  className="mt-2 text-xs text-red-700"
                >
                  Delete template
                </button>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );

  const AssistantScreen = () => (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#F5F0E8]">Assistant</h1>
        <p className="mt-1 text-sm text-[#B994A0]">Your nutrition helper.</p>
      </div>

      <Panel>
        <div className="space-y-3">
          {chatMessages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                  message.role === 'user'
                    ? 'bg-[#754052] text-white'
                    : 'bg-[#754052] text-[#F5F0E8]'
                }`}
              >
                {message.text}
              </div>
            </div>
          ))}
        </div>

        {suggestion && (
          <div className="mt-4 rounded-xl border border-[#754052] bg-[#511326] p-3">
            <p className="font-semibold text-[#F5F0E8]">{suggestion.name}</p>
            <p className="mt-1 text-xs text-[#B994A0]">{suggestion.category}</p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[#D8C5B2]">
              <span>{suggestion.calories} kcal</span>
              <span>Protein: {suggestion.protein}g</span>
              <span>Carbs: {suggestion.carbs}g</span>
              <span>Fat: {suggestion.fat}g</span>
            </div>
            <p className="mt-2 text-[10px] text-[#B994A0]">
              Review the serving and values before adding.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={addSuggestionToDiary}
                className="rounded-lg bg-[#754052] py-2 text-xs font-semibold text-white"
              >
                Confirm & add
              </button>
              <button
                onClick={() => setSuggestion(null)}
                className="rounded-lg border border-[#754052] py-2 text-xs font-semibold text-[#F5F0E8]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {speechError && (
          <p className="mt-3 text-xs text-red-700">{speechError}</p>
        )}

        <div className="mt-4 flex gap-2">
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendChat()}
            placeholder="Type a food or question..."
            className="min-w-0 flex-1 rounded-xl border border-[#754052] bg-[#511326] px-3 py-3 text-sm text-[#F5F0E8] outline-none focus:border-[#D8C5B2]"
          />
          <button
            onClick={recording ? stopRecording : startRecording}
            className={`rounded-xl px-3 text-sm ${
              recording
                ? 'bg-red-700 text-white'
                : 'border border-[#754052] text-[#D8C5B2]'
            }`}
          >
            {recording ? 'Stop' : '🎙'}
          </button>
          <button
            onClick={() => sendChat()}
            disabled={isSending || !chatInput.trim()}
            className="rounded-xl bg-[#754052] px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isSending ? 'Thinking...' : 'Send'}
          </button>
        </div>
      </Panel>

      <Panel>
        <h3 className="font-semibold text-[#F5F0E8]">Try asking</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            'How much protein is in eggs?',
            'banana',
            'chicken breast',
            'rice',
          ].map((example) => (
            <button
              key={example}
              onClick={() => sendChat(example)}
              className="rounded-full border border-[#754052] px-3 py-2 text-xs text-[#D8C5B2]"
            >
              {example}
            </button>
          ))}
        </div>
        <p className="mt-4 text-[11px] leading-5 text-[#B994A0]">
          BY DOHA AI can answer fitness and nutrition questions using the
          information you have logged in this app. Nutrition values are
          estimates and can vary with portions and preparation.
        </p>
      </Panel>
    </div>
  );

  const ProgressScreen = () => (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#F5F0E8]">Progress</h1>
        <p className="mt-1 text-sm text-[#B994A0]">
          Your measurements over time.
        </p>
      </div>

      <Panel>
        <h2 className="mb-3 font-semibold text-[#F5F0E8]">New check-in</h2>
        <div className="grid grid-cols-3 gap-2">
          <label className="text-xs text-[#B994A0]">
            Weight (kg)
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="70"
              className="mt-1 w-full rounded-lg border border-[#754052] bg-[#511326] px-2 py-3 text-sm outline-none"
            />
          </label>
          <label className="text-xs text-[#B994A0]">
            Waist (cm)
            <input
              type="number"
              step="0.1"
              value={waist}
              onChange={(e) => setWaist(e.target.value)}
              placeholder="—"
              className="mt-1 w-full rounded-lg border border-[#754052] bg-[#511326] px-2 py-3 text-sm outline-none"
            />
          </label>
          <label className="text-xs text-[#B994A0]">
            Hips (cm)
            <input
              type="number"
              step="0.1"
              value={hips}
              onChange={(e) => setHips(e.target.value)}
              placeholder="—"
              className="mt-1 w-full rounded-lg border border-[#754052] bg-[#511326] px-2 py-3 text-sm outline-none"
            />
          </label>
        </div>

        <label className="mt-3 block text-xs text-[#B994A0]">
          Notes
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How are you feeling? Any changes?"
            rows={3}
            className="mt-1 w-full rounded-lg border border-[#754052] bg-[#511326] px-3 py-3 text-sm outline-none"
          />
        </label>

        <button
          onClick={saveProgress}
          disabled={!weight && !waist && !hips}
          className="mt-3 w-full rounded-xl bg-[#754052] py-3 text-sm font-semibold text-white disabled:opacity-40"
        >
          Save check-in
        </button>
      </Panel>

      {latestProgress && (
        <Panel>
          <h2 className="mb-3 font-semibold text-[#F5F0E8]">
            Latest measurements
          </h2>
          <p className="mb-3 text-xs text-[#B994A0]">
            {formatDate(latestProgress.date)}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Stat
              label="Weight"
              value={latestProgress.weight || '—'}
              unit="kg"
            />
            <Stat label="Waist" value={latestProgress.waist || '—'} unit="cm" />
            <Stat label="Hips" value={latestProgress.hips || '—'} unit="cm" />
          </div>
        </Panel>
      )}

      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-[#F5F0E8]">Measurement history</h2>
          <span className="text-xs text-[#B994A0]">
            {progress.length} entries
          </span>
        </div>

        {progress.length === 0 ? (
          <p className="rounded-xl bg-[#511326] p-4 text-center text-sm text-[#B994A0]">
            Your check-ins will appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {[...progress]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((entry) => (
                <div key={entry.id} className="rounded-xl bg-[#511326] p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#F5F0E8]">
                      {formatDate(entry.date)}
                    </p>
                    <button
                      onClick={() => deleteProgress(entry.id)}
                      className="text-xs text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <Stat
                      label="Weight"
                      value={entry.weight || '—'}
                      unit="kg"
                    />
                    <Stat label="Waist" value={entry.waist || '—'} unit="cm" />
                    <Stat label="Hips" value={entry.hips || '—'} unit="cm" />
                  </div>
                  {entry.notes && (
                    <p className="mt-3 text-xs leading-5 text-[#B994A0]">
                      {entry.notes}
                    </p>
                  )}
                </div>
              ))}
          </div>
        )}
      </Panel>
    </div>
  );

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#3B0D1C]">
        <p className="text-sm text-[#D8C5B2]">Loading BY DOHA...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#3B0D1C] pb-24">
      <div className="mx-auto max-w-xl px-4 pb-6 pt-5">
        {tab === 'Home' && <HomeScreen />}
        {tab === 'Workout' && <WorkoutScreen />}
        {tab === 'Nutrition' && <NutritionScreen />}
        {tab === 'Assistant' && <AssistantScreen />}
        {tab === 'Progress' && <ProgressScreen />}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#754052] bg-[#320B18]/95 px-2 pb-safe shadow-[0_-4px_18px_rgba(0,0,0,0.25)] backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-around">
          <NavButton name="Home" symbol="⌂" />
          <NavButton name="Workout" symbol="↗" />
          <NavButton name="Nutrition" symbol="◉" />
          <NavButton name="Assistant" symbol="✧" />
          <NavButton name="Progress" symbol="▥" />
        </div>
      </nav>
    </main>
  );
}
