/**
 * Hybrid AI Productivity Engine for TaskPulse AI.
 * Uses Google Gemini API when GEMINI_API_KEY is configured, and falls back
 * seamlessly to a deterministic local NLP & heuristic scoring engine.
 */

const CATEGORY_KEYWORDS = {
  Project: ['project', 'viva', 'thesis', 'capstone', 'report', 'slide', 'ppt', 'deploy', 'github', 'react', 'backend', 'api', 'database', 'code', 'bug', 'feature'],
  Study: ['study', 'exam', 'assignment', 'homework', 'lecture', 'notes', 'revise', 'quiz', 'lab', 'algorithm', 'math', 'ml', 'ai', 'read'],
  Work: ['meeting', 'client', 'sprint', 'standup', 'email', 'resume', 'interview', 'internship', 'portfolio', 'office', 'review'],
  Health: ['workout', 'gym', 'run', 'walk', 'sleep', 'water', 'hydrate', 'doctor', 'meditate', 'yoga', 'medicine'],
  Personal: ['groceries', 'buy', 'clean', 'bill', 'family', 'call', 'trip', 'bank', 'shopping', 'rent'],
};

const PRIORITY_PATTERNS = [
  { level: 'urgent', regex: /\b(urgent|asap|immediately|critical|emergency|right now|p0)\b/i },
  { level: 'high', regex: /\b(high priority|high|important|must|deadline|exam|viva|submit|p1)\b/i },
  { level: 'low', regex: /\b(low priority|low|later|whenever|optional|someday|p3)\b/i },
];

const PRIORITY_WEIGHTS = {
  urgent: 40,
  high: 28,
  medium: 16,
  low: 6,
};

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(base, days) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

function extractDateFromText(text) {
  const now = new Date();
  const isoMatch = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) {
    return { date: isoMatch[1], matched: isoMatch[0] };
  }

  if (/\btoday\b/i.test(text)) {
    return { date: toIsoDate(now), matched: text.match(/\btoday\b/i)[0] };
  }
  if (/\btomorrow\b/i.test(text)) {
    return { date: toIsoDate(addDays(now, 1)), matched: text.match(/\btomorrow\b/i)[0] };
  }
  const inDaysMatch = text.match(/\bin\s+(\d+)\s+days?\b/i);
  if (inDaysMatch) {
    return { date: toIsoDate(addDays(now, Number(inDaysMatch[1]))), matched: inDaysMatch[0] };
  }

  const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  for (let i = 0; i < weekdays.length; i++) {
    const regex = new RegExp(`\\b(?:next\\s+)?${weekdays[i]}\\b`, 'i');
    const m = text.match(regex);
    if (m) {
      const currentDay = now.getDay();
      let delta = (i - currentDay + 7) % 7;
      if (delta === 0) delta = 7;
      return { date: toIsoDate(addDays(now, delta)), matched: m[0] };
    }
  }

  return { date: toIsoDate(addDays(now, 1)), matched: null };
}

function extractEstimatedMinutes(text) {
  const hourMatch = text.match(/\b(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b/i);
  if (hourMatch) {
    return { minutes: Math.round(Number(hourMatch[1]) * 60), matched: hourMatch[0] };
  }
  const minMatch = text.match(/\b(\d+)\s*(?:minutes?|mins?|m)\b/i);
  if (minMatch) {
    return { minutes: Math.max(5, Number(minMatch[1])), matched: minMatch[0] };
  }
  return { minutes: 30, matched: null };
}

function inferCategory(text) {
  const tagMatch = text.match(/#([a-zA-Z0-9_-]+)/);
  if (tagMatch) {
    const raw = tagMatch[1].toLowerCase();
    const matchedCat = Object.keys(CATEGORY_KEYWORDS).find((c) => c.toLowerCase() === raw);
    return {
      category: matchedCat || raw.charAt(0).toUpperCase() + raw.slice(1),
      matched: tagMatch[0],
    };
  }

  const lower = text.toLowerCase();
  let bestCat = 'General';
  let bestScore = 0;
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestCat = category;
    }
  }
  return { category: bestCat, matched: null };
}

function localParseTask(inputText) {
  const original = String(inputText || '').trim();
  let cleaned = original;

  let priority = 'medium';
  for (const rule of PRIORITY_PATTERNS) {
    const m = cleaned.match(rule.regex);
    if (m) {
      priority = rule.level;
      cleaned = cleaned.replace(m[0], ' ');
      break;
    }
  }

  const { date: dueDate, matched: dateMatched } = extractDateFromText(cleaned);
  if (dateMatched) cleaned = cleaned.replace(dateMatched, ' ');

  const { minutes: estimatedMinutes, matched: timeMatched } = extractEstimatedMinutes(cleaned);
  if (timeMatched) cleaned = cleaned.replace(timeMatched, ' ');

  const { category, matched: catMatched } = inferCategory(cleaned);
  if (catMatched) cleaned = cleaned.replace(catMatched, ' ');

  cleaned = cleaned
    .replace(/\b(at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b/gi, ' ')
    .replace(/\b(by|on|for|with|priority)\b\s*$/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const title = cleaned.length >= 3
    ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
    : original.charAt(0).toUpperCase() + original.slice(1);

  return {
    title,
    description: `Parsed automatically from: "${original}"`,
    priority,
    category,
    due_date: dueDate,
    estimated_minutes: estimatedMinutes,
    confidence: 0.92,
    provider: 'local-ai',
  };
}

function localGenerateSubtasks(title, description = '', category = 'General') {
  const combined = `${title} ${description} ${category}`.toLowerCase();

  if (/(code|app|api|react|backend|database|project|build|feature|bug|deploy)/.test(combined)) {
    return {
      subtasks: [
        `Define requirements and edge cases for "${title}"`,
        'Design component / API / database schema changes',
        'Implement core logic with clean modular functions',
        'Write unit & integration tests and verify edge cases',
        'Run final build check and document changes',
      ],
      estimated_minutes: 90,
      provider: 'local-ai',
    };
  }

  if (/(study|exam|revise|assignment|notes|quiz|homework|lecture)/.test(combined)) {
    return {
      subtasks: [
        `Skim syllabus and key concepts for "${title}"`,
        'Summarize core formulas, definitions, and diagrams',
        'Solve 3–5 practice problems without looking at solutions',
        'Review mistakes and bookmark weak areas for quick recall',
      ],
      estimated_minutes: 60,
      provider: 'local-ai',
    };
  }

  if (/(viva|presentation|slide|report|thesis|document|demo)/.test(combined)) {
    return {
      subtasks: [
        `Create structured outline for "${title}"`,
        'Prepare architecture diagrams, metrics, and screenshots',
        'Draft clear concise content for each section',
        'Rehearse flow and prepare answers for expected questions',
      ],
      estimated_minutes: 75,
      provider: 'local-ai',
    };
  }

  if (/(workout|gym|health|walk|run|sleep|meditate)/.test(combined)) {
    return {
      subtasks: [
        '5-minute warm-up and mobility stretch',
        'Core 20-minute main activity session',
        'Cool down, hydrate, and log completion',
      ],
      estimated_minutes: 30,
      provider: 'local-ai',
    };
  }

  return {
    subtasks: [
      `Clarify exact outcome for "${title}"`,
      'Gather required resources, links, or prerequisites',
      'Complete the primary 25-minute focused execution block',
      'Review output and mark task complete',
    ],
    estimated_minutes: 45,
    provider: 'local-ai',
  };
}

function scoreTask(task) {
  let score = PRIORITY_WEIGHTS[task.priority] || 16;
  const reasons = [];

  if (task.priority === 'urgent' || task.priority === 'high') {
    reasons.push(`${task.priority.toUpperCase()} priority`);
  }

  if (task.due_date) {
    const today = new Date(toIsoDate(new Date()));
    const due = new Date(task.due_date);
    const diffDays = Math.round((due - today) / 86400000);
    if (diffDays < 0) {
      score += 45;
      reasons.push(`Overdue by ${Math.abs(diffDays)} day(s)`);
    } else if (diffDays === 0) {
      score += 35;
      reasons.push('Due today');
    } else if (diffDays === 1) {
      score += 22;
      reasons.push('Due tomorrow');
    } else if (diffDays <= 3) {
      score += 12;
      reasons.push(`Due in ${diffDays} days`);
    }
  }

  if (task.status === 'in_progress') {
    score += 10;
    reasons.push('Already in progress');
  }

  if ((task.estimated_minutes || 30) <= 30) {
    score += 6;
    reasons.push('Quick win (<= 30m)');
  }

  if (reasons.length === 0) {
    reasons.push('Scheduled backlog task');
  }

  return {
    task_id: task.id,
    title: task.title,
    priority: task.priority,
    due_date: task.due_date,
    category: task.category,
    estimated_minutes: task.estimated_minutes,
    ai_score: Math.min(100, score),
    reason: reasons.join(' • '),
  };
}

function localPrioritizeTasks(tasks) {
  const pending = tasks.filter((t) => t.status !== 'done');
  const ranked = pending.map(scoreTask).sort((a, b) => b.ai_score - a.ai_score);
  const topThree = ranked.slice(0, 3);
  const totalFocusMinutes = topThree.reduce((sum, t) => sum + (t.estimated_minutes || 30), 0);

  return {
    ranked,
    summary:
      ranked.length === 0
        ? 'All tasks are completed! Great momentum — add a new goal or review your analytics.'
        : `Focus first on "${topThree[0].title}" (AI Score ${topThree[0].ai_score}/100). Completing your top ${topThree.length} priority tasks requires ~${totalFocusMinutes} minutes.`,
    provider: 'local-ai',
  };
}

function localChatCoach(message, tasks) {
  const q = String(message || '').toLowerCase();
  const pending = tasks.filter((t) => t.status !== 'done');
  const completed = tasks.filter((t) => t.status === 'done');
  const { ranked } = localPrioritizeTasks(tasks);
  const todayStr = toIsoDate(new Date());
  const overdue = pending.filter((t) => t.due_date && t.due_date < todayStr);
  const dueToday = pending.filter((t) => t.due_date === todayStr);

  if (/(overdue|late|missed|behind)/.test(q)) {
    if (overdue.length === 0) {
      return {
        reply: `Good news! You have 0 overdue tasks right now. You have ${dueToday.length} task(s) due today and ${pending.length} pending overall.`,
        provider: 'local-ai',
      };
    }
    const list = overdue.map((t) => `• ${t.title} (due ${t.due_date})`).join('\n');
    return {
      reply: `You have ${overdue.length} overdue task(s):\n${list}\n\nTip: Tackle the shortest one first using a 25-minute Pomodoro timer to regain momentum.`,
      provider: 'local-ai',
    };
  }

  if (/(first|next|priority|prioritize|focus|plan|today|schedule|should i do)/.test(q)) {
    if (ranked.length === 0) {
      return {
        reply: 'Your queue is completely clear! Take a break or use the Smart Add bar to plan tomorrow.',
        provider: 'local-ai',
      };
    }
    const top = ranked.slice(0, 3);
    const lines = top
      .map((item, i) => `${i + 1}. **${item.title}** (Score ${item.ai_score}/100 — ${item.reason})`)
      .join('\n');
    return {
      reply: `Here is your AI-recommended action plan:\n${lines}\n\nStart a 25-minute Focus Session on #1 now.`,
      provider: 'local-ai',
    };
  }

  if (/(summary|status|progress|report|how am i)/.test(q)) {
    const rate = tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0;
    return {
      reply: `Productivity Snapshot: ${completed.length}/${tasks.length} tasks completed (${rate}%). You have ${dueToday.length} task(s) due today and ${overdue.length} overdue. ${ranked[0] ? `Top next step: "${ranked[0].title}".` : ''}`,
      provider: 'local-ai',
    };
  }

  if (/(quick|easy|short|5 min|15 min|30 min)/.test(q)) {
    const quickWins = pending.filter((t) => (t.estimated_minutes || 30) <= 30);
    if (quickWins.length === 0) {
      return {
        reply: 'No tasks under 30 minutes right now. Try breaking a large task down with the "AI Breakdown" button!',
        provider: 'local-ai',
      };
    }
    return {
      reply: `Quick wins you can knock out fast:\n${quickWins.slice(0, 4).map((t) => `• ${t.title} (~${t.estimated_minutes}m)`).join('\n')}`,
      provider: 'local-ai',
    };
  }

  return {
    reply: `I analyzed your ${tasks.length} tasks (${pending.length} pending, ${completed.length} done). ${ranked[0] ? `Your highest-impact task right now is "${ranked[0].title}" (${ranked[0].reason}).` : ''} Ask me things like "What should I do first?", "Show overdue tasks", or "Give me a quick win".`,
    provider: 'local-ai',
  };
}

async function callGemini(prompt, expectJson = false) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: expectJson
      ? { responseMimeType: 'application/json', temperature: 0.3 }
      : { temperature: 0.5 },
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return expectJson ? JSON.parse(text) : text;
  } catch {
    return null;
  }
}

async function parseNaturalLanguageTask(text) {
  const today = toIsoDate(new Date());
  const geminiPrompt = `Today is ${today}. Parse this natural language todo into JSON with exact keys: title (string), description (string), priority (one of: low, medium, high, urgent), category (string, e.g. Project, Study, Work, Health, Personal, General), due_date (YYYY-MM-DD), estimated_minutes (integer). Input: "${text}"`;

  const remote = await callGemini(geminiPrompt, true);
  if (remote && remote.title) {
    return {
      title: String(remote.title),
      description: String(remote.description || ''),
      priority: ['low', 'medium', 'high', 'urgent'].includes(remote.priority) ? remote.priority : 'medium',
      category: String(remote.category || 'General'),
      due_date: remote.due_date || today,
      estimated_minutes: Number(remote.estimated_minutes) || 30,
      confidence: 0.96,
      provider: 'gemini',
    };
  }
  return localParseTask(text);
}

async function generateSubtasks(title, description, category) {
  const geminiPrompt = `Break down this task into 4 to 6 concrete, actionable subtasks. Return JSON with keys: subtasks (array of strings) and estimated_minutes (integer). Task: "${title}". Description: "${description || ''}". Category: "${category || 'General'}".`;

  const remote = await callGemini(geminiPrompt, true);
  if (remote && Array.isArray(remote.subtasks) && remote.subtasks.length > 0) {
    return {
      subtasks: remote.subtasks.map(String).slice(0, 6),
      estimated_minutes: Number(remote.estimated_minutes) || 45,
      provider: 'gemini',
    };
  }
  return localGenerateSubtasks(title, description, category);
}

async function prioritizeTasks(tasks) {
  const localResult = localPrioritizeTasks(tasks);
  if (!process.env.GEMINI_API_KEY || localResult.ranked.length === 0) {
    return localResult;
  }

  const compact = localResult.ranked.slice(0, 10).map((t) => ({
    id: t.task_id,
    title: t.title,
    priority: t.priority,
    due_date: t.due_date,
    estimated_minutes: t.estimated_minutes,
  }));
  const geminiPrompt = `Given these pending tasks: ${JSON.stringify(compact)}, write a 2-sentence executive focus recommendation telling the user which task to start first and why.`;
  const remoteText = await callGemini(geminiPrompt, false);
  if (remoteText) {
    return { ...localResult, summary: remoteText.trim(), provider: 'gemini' };
  }
  return localResult;
}

async function chatCoach(message, tasks) {
  if ((process.env.GEMINI_API_KEY || '').trim()) {
    const compact = tasks.slice(0, 20).map((t) => ({
      title: t.title,
      status: t.status,
      priority: t.priority,
      category: t.category,
      due_date: t.due_date,
      estimated_minutes: t.estimated_minutes,
    }));
    const geminiPrompt = `You are TaskPulse AI, a concise student/developer productivity coach. User's tasks: ${JSON.stringify(compact)}. User question: "${message}". Answer concisely in under 120 words using bullet points if helpful.`;
    const remoteText = await callGemini(geminiPrompt, false);
    if (remoteText) {
      return { reply: remoteText.trim(), provider: 'gemini' };
    }
  }
  return localChatCoach(message, tasks);
}

module.exports = {
  parseNaturalLanguageTask,
  generateSubtasks,
  prioritizeTasks,
  chatCoach,
};
