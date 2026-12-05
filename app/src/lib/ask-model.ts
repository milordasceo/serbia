import { AI_KEY } from "./ai-key";

/** Taynik OpenAI-compatible chat. One key for the app, not for each person. */
const ENDPOINT = "https://taynik.store/v1/chat/completions";
const PRIMARY = "claude-haiku-5-5";
const BACKUP = "gpt-6-luna";

export type ModelVerdict = { ok: boolean; reason: string; model: string };

type StepAsk = { title: string; why: string; actions: string[] };

export async function askPhoto(step: StepAsk, imageBase64: string): Promise<ModelVerdict> {
  const clean = AI_KEY.trim();
  if (!clean) throw new Error("Ключ приложения не вшит.");
  const image = imageBase64.trim();
  if (image.length < 100) throw new Error("Фото не прочиталось.");
  try {
    return await once(clean, PRIMARY, step, image);
  } catch (error) {
    try {
      return await once(clean, BACKUP, step, image);
    } catch {
      throw error instanceof Error ? error : new Error("Модель не ответила.");
    }
  }
}

async function once(key: string, model: string, step: StepAsk, imageBase64: string): Promise<ModelVerdict> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0,
        messages: [
          {
            role: "system",
            content:
              "Проверь фото к одному шагу переезда в Сербию. Не выдумывай пошлины и законы. ok=true только если на снимке видно именно дело этого шага: нужные бумаги, папка, билет, чек, штамп, экран с этой датой. Селфи, пейзаж, мем, случайный предмет, скрин этого экрана — ok=false. Ответь одной строкой JSON: {\"ok\":true|false,\"reason\":\"одно предложение по-русски\"}.",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Шаг: ${step.title}\nЗачем: ${step.why}\nЧто должно быть на фото: ${step.actions.join(" ")}`,
              },
              { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
            ],
          },
        ],
      }),
      signal: ctrl.signal,
    });
    if (!response.ok) throw new Error(`Модель ${model} не ответила (${response.status}).`);
    const body = (await response.json()) as unknown;
    const verdict = readVerdict(contentOf(body));
    if (!verdict) throw new Error(`Модель ${model} ответила не тем форматом.`);
    return { ...verdict, model };
  } finally {
    clearTimeout(timer);
  }
}

function contentOf(body: unknown): string {
  if (!body || typeof body !== "object") return "";
  const choice = (body as { choices?: { message?: { content?: unknown } }[] }).choices?.[0]?.message?.content;
  if (typeof choice === "string") return choice;
  if (!Array.isArray(choice)) return "";
  return choice
    .map((part) => (part && typeof part === "object" && "text" in part && typeof part.text === "string" ? part.text : ""))
    .join("");
}

function readVerdict(text: string): { ok: boolean; reason: string } | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1)) as { ok?: unknown; reason?: unknown };
    if (typeof parsed.ok !== "boolean" || typeof parsed.reason !== "string") return null;
    const reason = parsed.reason.trim().slice(0, 400);
    if (!reason) return null;
    return { ok: parsed.ok, reason };
  } catch {
    return null;
  }
}
