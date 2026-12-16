/**
 * Crawlers named one by one in robots.txt, so the policy is explicit for each. Search and answer engines fetch
 * pages to answer and cite; model-training crawlers collect text for models. Both are welcome: reaching people
 * is the site's purpose (decided 2026-12-14).
 */
export const SEARCH_AND_ANSWER_CRAWLERS = [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'Claude-SearchBot',
  'Claude-User',
  'Applebot',
  'DuckDuckBot',
]

export const MODEL_TRAINING_CRAWLERS = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Meta-ExternalAgent']
