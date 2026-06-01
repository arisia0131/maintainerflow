import OpenAI from 'openai';

export interface AiClient {
  complete(prompt: string): Promise<string>;
}

export class OpenAiClient implements AiClient {
  private readonly client: OpenAI | null;
  private readonly model: string;

  constructor(apiKey = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini') {
    this.client = apiKey ? new OpenAI({ apiKey }) : null;
    this.model = model;
  }

  async complete(prompt: string): Promise<string> {
    if (!this.client) return '';
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: 'You help open-source maintainers reduce repetitive maintenance work. Be concise and practical.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.2
    });
    return response.choices[0]?.message?.content ?? '';
  }
}
