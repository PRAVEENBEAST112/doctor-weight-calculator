import { WeightStatusType } from '../types'

export interface HealthTipTopic {
  id: string
  title: string
  tips: string[]
  url: string
  source: 'myhealthfinder' | 'offline'
}

const KEYWORD_BY_STATUS: Record<WeightStatusType, string[]> = {
  Overweight: ['healthy weight', 'physical activity', 'healthy eating'],
  Underweight: ['healthy eating', 'nutrition', 'muscle'],
  'Ideal Range': ['physical activity', 'sleep', 'heart healthy'],
}

const FALLBACK_TOPICS: Record<WeightStatusType, HealthTipTopic> = {
  Overweight: {
    id: 'fallback-overweight',
    title: 'Aim for a Healthy Weight',
    tips: [
      'Fill half your plate with vegetables and fruits and choose whole grains over refined carbs.',
      'Aim for at least 150 minutes of moderate aerobic activity per week, such as brisk walking.',
      'Swap sugary drinks for water and track portion sizes consistently.',
    ],
    url: 'https://odphp.health.gov/myhealthfinder',
    source: 'offline',
  },
  Underweight: {
    id: 'fallback-underweight',
    title: 'Build Healthy Nutrition & Strength',
    tips: [
      'Eat smaller, nutrient-dense meals more often, including nuts, seeds, dairy, and lean protein.',
      'Add resistance or strength-training exercises 2 days a week to support healthy muscle mass.',
      'Pair balanced meals with adequate hydration and 7–9 hours of sleep.',
    ],
    url: 'https://odphp.health.gov/myhealthfinder',
    source: 'offline',
  },
  'Ideal Range': {
    id: 'fallback-ideal',
    title: 'Maintain Your Healthy Routine',
    tips: [
      'Keep up 150 minutes of weekly moderate movement plus 2 days of muscle-strengthening activity.',
      'Prioritize 7–9 hours of quality sleep nightly to support metabolism and recovery.',
      'Stay hydrated and schedule routine preventive health checkups.',
    ],
    url: 'https://odphp.health.gov/myhealthfinder',
    source: 'offline',
  },
}

/** Extracts plain-text list items or sentences from MyHealthfinder HTML section content. */
function extractPlainTips(htmlContent: string): string[] {
  if (!htmlContent) return []
  const liMatches = Array.from(htmlContent.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi))
  const rawItems = liMatches.length > 0
    ? liMatches.map((m) => m[1])
    : htmlContent.split(/<\/p>/i)

  const cleaned = rawItems
    .map((chunk) =>
      chunk
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((text) => text.length >= 24 && text.length <= 180)

  return cleaned.slice(0, 3)
}

/**
 * Fetches free, evidence-based health improvement tips from the
 * U.S. ODPHP MyHealthfinder API v4 (no API key required) via the Vite proxy,
 * falling back to curated clinical guidance if offline.
 */
export async function fetchHealthImprovementTips(
  status: WeightStatusType,
  topicOffset = 0,
  signal?: AbortSignal
): Promise<HealthTipTopic> {
  const keywords = KEYWORD_BY_STATUS[status]
  const keyword = keywords[topicOffset % keywords.length]

  try {
    const res = await fetch(
      `/api/healthfinder/topicsearch.json?keyword=${encodeURIComponent(keyword)}`,
      { signal }
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const resources: any[] = data?.Result?.Resources?.Resource ?? []

    // Pick a resource that has non-empty section tips
    const candidates = resources.filter((r) => {
      const sections: any[] = r?.Sections?.section ?? []
      return sections.some((s) => extractPlainTips(s?.Content ?? '').length > 0)
    })

    if (candidates.length === 0) {
      return FALLBACK_TOPICS[status]
    }

    const chosen = candidates[topicOffset % candidates.length]
    const sections: any[] = chosen?.Sections?.section ?? []
    const takeAction =
      sections.find((s) =>
        String(s?.Title ?? '')
          .toLowerCase()
          .includes('take action')
      ) ?? sections[0]

    const tips = extractPlainTips(takeAction?.Content ?? '')
    if (tips.length === 0) {
      return FALLBACK_TOPICS[status]
    }

    return {
      id: String(chosen.Id ?? keyword),
      title: String(chosen.Title ?? 'Health Improvement Guide'),
      tips,
      url: String(
        chosen.AccessibleVersion ?? 'https://odphp.health.gov/myhealthfinder'
      ),
      source: 'myhealthfinder',
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err
    return FALLBACK_TOPICS[status]
  }
}
