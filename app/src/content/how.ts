export type Effort = "15min" | "1h" | "halfday" | "multiday";

export type QuestAction = { id: string; label: string; detail?: string };

export type OfficialLink = { label: string; url: string };

export function layerB(input: {
  why: string;
  prep: string;
  steps: string[];
  time: string;
  mistakes: string;
  done: string;
}): string {
  const numbered = input.steps.map((line, index) => `${index + 1}. ${line}`).join("\n");
  return [
    `Зачем это\n${input.why}`,
    `Что подготовить до начала\n${input.prep}`,
    `Пошагово\n${numbered}`,
    `Сколько занимает\n${input.time}`,
    `Частые ошибки\n${input.mistakes}`,
    `Что будет считаться «готово»\n${input.done}`,
  ].join("\n\n");
}
