// One function per protocol: Anthropic Messages, OpenAI Responses-style chat, and OpenAI-compatible chat
// completions (xAI, Gemini, DeepSeek, Mistral, OpenRouter, Groq). Hosted APIs only: no local or custom servers. Returns {text, model, usage}.
// Usage is the provider's own count; when a provider does not report it, the call is charged the
// conservative estimate it was reserved at (usage.estimated = true), so no provider can slip past a budget.
export const CHAT = {
  openai: 'https://api.openai.com/v1/chat/completions',
  xai: 'https://api.x.ai/v1/chat/completions',
  google: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
  deepseek: 'https://api.deepseek.com/chat/completions',
  mistral: 'https://api.mistral.ai/v1/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
  groq: 'https://api.groq.com/openai/v1/chat/completions',
};
export const PROVIDER_IDS = ['anthropic', ...Object.keys(CHAT)];

// conservative token estimate for budget reservations: ~3.2 characters per token
export const estimateTokens = text => Math.ceil(String(text || '').length / 3.2);

export async function callModel({ provider, model, key, system, user, maxOutput = 4000, timeoutMs = 90000 }, fetcher = fetch) {
  if (!key) throw new Error(`No API key saved for ${provider}`);
  const signal = AbortSignal.timeout(timeoutMs);
  if (provider === 'anthropic') {
    const res = await fetcher('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal,
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      // the system prompt never changes between turns, so it is cached
      body: JSON.stringify({ model: model || 'claude-opus-5-5', max_tokens: maxOutput, system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }], messages: [{ role: 'user', content: user }] }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}: ${data?.error?.message || ''}`.slice(0, 240));
    if (data.stop_reason === 'refusal') throw new Error('Anthropic declined the request');
    const u = data.usage || {};
    return { text: (data.content || []).filter(b => b.type === 'text').map(b => b.text).join(''), model: data.model || model, usage: Number.isFinite(u.input_tokens) ? { in: u.input_tokens || 0, out: u.output_tokens || 0, cached: u.cache_read_input_tokens || 0, cacheWrite: u.cache_creation_input_tokens || 0 } : null };
  }
  const url = CHAT[provider];
  if (!url) throw new Error(`Unknown provider ${provider}`);
  const res = await fetcher(url, {
    method: 'POST', signal,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    // OpenAI reasoning models take max_completion_tokens; the others accept max_tokens
    body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], ...(provider === 'openai' ? { max_completion_tokens: maxOutput } : { max_tokens: Math.min(maxOutput, 4000) }) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${provider} HTTP ${res.status}: ${data?.error?.message || ''}`.slice(0, 240));
  const u = data.usage, cached = u?.prompt_tokens_details?.cached_tokens || 0;
  const metered = u && Number.isFinite(u.prompt_tokens ?? u.input_tokens) && Number.isFinite(u.completion_tokens ?? u.output_tokens);
  return { text: data.choices?.[0]?.message?.content || '', model: data.model || model, usage: metered ? { in: (u.prompt_tokens ?? u.input_tokens) - cached, out: u.completion_tokens ?? u.output_tokens, reasoning: u.completion_tokens_details?.reasoning_tokens || 0, cached } : null };
}

// dollars for a usage record at {in, out} dollars per million tokens (cached reads at 10%, cache writes at 125%)
export const costUSD = (u, price) => ((u.in || 0) + (u.cached || 0) * 0.1 + (u.cacheWrite || 0) * 1.25) * price.in / 1e6 + (u.out || 0) * price.out / 1e6;
