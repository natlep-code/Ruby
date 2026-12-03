export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function* streamLLM(
  message: string,
  options: { model?: string; apiKey?: string; baseUrl?: string } = {}
): AsyncGenerator<string> {
  const baseUrl = options.baseUrl || process.env.LLM_BASE_URL || 'https://api.openai.com';
  const apiKey = options.apiKey || process.env.LLM_API_KEY || '';
  const model = options.model || process.env.LLM_MODEL || 'gpt-4o-mini';

  const res = await fetch(baseUrl + '/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + apiKey
    },
    body: JSON.stringify({
      model: model,
      stream: true,
      messages: [{ role: 'user', content: message }]
    })
  });

  if (!res.ok) {
    throw new Error('LLM API error: ' + res.status);
  }

  const reader = res.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const payload = line.slice(6);
        if (payload === '[DONE]') continue;
        try {
          const json = JSON.parse(payload);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) yield delta;
        } catch {}
      }
    }
  }
}

export async function streamLLMCallback(
  message: string,
  onChunk: (chunk: string) => void,
  options?: { model?: string; apiKey?: string; baseUrl?: string }
): Promise<void> {
  for await (const chunk of streamLLM(message, options)) {
    onChunk(chunk);
  }
}