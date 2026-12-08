const env = require('../config/env');

const CATEGORY_KEYWORDS = {
  'Road Damage & Potholes': {
    keywords: ['pothole', 'road', 'asphalt', 'crack', 'pavement', 'crater', 'bump', 'highway', 'street surface', 'tar', 'footpath', 'sidewalk'],
    priorityHint: 'High',
  },
  'Garbage Accumulation': {
    keywords: ['garbage', 'trash', 'waste', 'bin', 'overflowing', 'litter', 'rubbish', 'smell', 'stink', 'collection', 'sanitation', 'dustbin'],
    priorityHint: 'Medium',
  },
  'Water Leakage & Supply': {
    keywords: ['water', 'leak', 'pipe', 'burst', 'supply', 'tap', 'pressure', 'contaminated', 'drinking', 'pipeline', 'valve', 'flooding'],
    priorityHint: 'High',
  },
  'Drainage & Sewage': {
    keywords: ['drain', 'sewage', 'sewer', 'manhole', 'clogged', 'blocked', 'overflow', 'gutter', 'stormwater', 'stagnant', 'mosquito'],
    priorityHint: 'High',
  },
  'Broken Streetlights': {
    keywords: ['streetlight', 'lamp', 'light', 'dark', 'bulb', 'pole', 'flickering', 'unlit', 'electric pole', 'lighting', 'night'],
    priorityHint: 'Medium',
  },
  'Traffic Signal Malfunction': {
    keywords: ['traffic', 'signal', 'light', 'junction', 'intersection', 'red light', 'blinking', 'crossing', 'signage', 'congestion'],
    priorityHint: 'Critical',
  },
  'Public Property Damage': {
    keywords: ['bench', 'vandalism', 'graffiti', 'wall', 'bus stop', 'shelter', 'railing', 'fence', 'public toilet', 'broken', 'property'],
    priorityHint: 'Medium',
  },
  'Illegal Waste Dumping': {
    keywords: ['illegal', 'dumping', 'debris', 'construction', 'toxic', 'hazardous', 'dumped', 'vacant lot', 'industrial waste', 'rubble'],
    priorityHint: 'High',
  },
  'Park Maintenance': {
    keywords: ['park', 'garden', 'tree', 'branch', 'playground', 'swing', 'grass', 'lawn', 'fallen tree', 'recreation', 'trim'],
    priorityHint: 'Low',
  },
};

function localClassify(title = '', description = '', availableCategories = []) {
  const text = `${title} ${description}`.toLowerCase();
  let bestCategory = availableCategories[0] || 'Road Damage & Potholes';
  let bestScore = 0;
  let suggestedPriority = 'Medium';
  const matchedKeywords = [];

  for (const [category, config] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    const hits = [];
    for (const kw of config.keywords) {
      if (text.includes(kw)) {
        score += kw.includes(' ') ? 2 : 1;
        hits.push(kw);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
      suggestedPriority = config.priorityHint;
      matchedKeywords.splice(0, matchedKeywords.length, ...hits);
    }
  }

  // Escalate priority if urgent keywords appear
  if (/(emergency|accident|danger|hazard|school|hospital|live wire|burst|collapsed|critical)/i.test(text)) {
    suggestedPriority = 'Critical';
  } else if (/(severe|major|days|blocked|overflowing|broken)/i.test(text) && suggestedPriority === 'Low') {
    suggestedPriority = 'Medium';
  }

  const confidence = bestScore === 0 ? 0.35 : Math.min(0.96, 0.55 + bestScore * 0.1);

  return {
    category: bestCategory,
    suggestedPriority,
    confidence: Number(confidence.toFixed(2)),
    matchedKeywords,
    method: 'built-in-nlp',
  };
}

async function suggestCategory(title, description, availableCategories = []) {
  const localResult = localClassify(title, description, availableCategories);

  // Optional external Gemini API enhancement if configured
  if (env.geminiApiKey && typeof fetch === 'function') {
    try {
      const categoriesList = availableCategories.length > 0
        ? availableCategories
        : Object.keys(CATEGORY_KEYWORDS);

      const prompt = `Classify this civic issue into exactly one of these categories: ${categoriesList.join(', ')}. Also pick priority from Low, Medium, High, Critical. Respond strictly in JSON {"category":"...","priority":"..."}.\nTitle: ${title}\nDescription: ${description}`;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.category && categoriesList.includes(parsed.category)) {
            return {
              category: parsed.category,
              suggestedPriority: ['Low', 'Medium', 'High', 'Critical'].includes(parsed.priority)
                ? parsed.priority
                : localResult.suggestedPriority,
              confidence: 0.92,
              matchedKeywords: localResult.matchedKeywords,
              method: 'gemini-ai',
            };
          }
        }
      }
    } catch {
      // Fallback silently to built-in NLP engine
    }
  }

  return localResult;
}

module.exports = { suggestCategory, CATEGORY_KEYWORDS };
