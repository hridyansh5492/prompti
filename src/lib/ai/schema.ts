import { z } from "zod";
import { MODELS, TASKS } from "../pricing/catalog";
import { QUALITY_REQUIREMENTS, validateWorkload } from "../engine/workload";

export const MAX_DESCRIPTION_LENGTH = 3000;
export const MAX_INTAKE_LINES = 5;

export const INFERRED_FIELDS = [
  "name", "modelId", "requestsPerMonth", "inputTokens", "outputTokens",
  "task", "quality", "repeatedPrefixPercent", "batchPercent",
] as const;

export type IntakeField = (typeof INFERRED_FIELDS)[number];

export const FIELD_LABELS: Record<IntakeField, string> = {
  name: "Workload name",
  modelId: "Provider / model",
  requestsPerMonth: "Monthly requests",
  inputTokens: "Input tokens",
  outputTokens: "Output tokens",
  task: "Task",
  quality: "Quality",
  repeatedPrefixPercent: "Repeated prefix",
  batchPercent: "Batch eligible",
};

const fieldSchema = z.enum(INFERRED_FIELDS);
const taskSchema = z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]);
const qualitySchema = z.enum(["frontier", "good", "cheapest"]);
const integer = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const percent = z.number().min(0).max(100);

export const intakeLineSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  modelId: z.string().refine(id => MODELS.some(model => model.id === id), "Unsupported model"),
  requestsPerMonth: integer,
  inputTokens: integer,
  outputTokens: integer,
  task: taskSchema,
  quality: qualitySchema,
  repeatedPrefixPercent: percent,
  batchPercent: percent,
  inferredFields: z.array(fieldSchema).max(INFERRED_FIELDS.length)
    .refine(fields => new Set(fields).size === fields.length, "Duplicate inferred fields"),
}).superRefine((line, ctx) => {
  for (const message of validateWorkload({ ...line, id: "intake-review" })) {
    ctx.addIssue({ code: "custom", message });
  }
});

export const intakeResponseSchema = z.strictObject({
  workloads: z.array(intakeLineSchema).min(1).max(MAX_INTAKE_LINES),
});

export type IntakeLine = z.infer<typeof intakeLineSchema>;
export type IntakeResponse = z.infer<typeof intakeResponseSchema>;

export const intakeRequestSchema = z.strictObject({
  description: z.string().trim().min(10).max(MAX_DESCRIPTION_LENGTH),
});

export const GEMINI_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    workloads: {
      type: "array",
      minItems: 1,
      maxItems: MAX_INTAKE_LINES,
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          modelId: { type: "string" },
          requestsPerMonth: { type: "integer" },
          inputTokens: { type: "integer" },
          outputTokens: { type: "integer" },
          task: { type: "string", enum: Object.keys(TASKS) },
          quality: { type: "string", enum: Object.keys(QUALITY_REQUIREMENTS) },
          repeatedPrefixPercent: { type: "number" },
          batchPercent: { type: "number" },
          inferredFields: { type: "array", items: { type: "string" } },
        },
        required: [...INFERRED_FIELDS, "inferredFields"],
        additionalProperties: false,
      },
    },
  },
  required: ["workloads"],
  additionalProperties: false,
} as const;

const geminiEnvelope = z.object({
  candidates: z.array(z.object({
    finishReason: z.literal("STOP"),
    content: z.object({
      parts: z.array(z.object({
        text: z.string().optional(),
        thought: z.boolean().optional(),
      })),
    }),
  })).length(1),
});

export function parseGeminiResponse(raw: unknown): IntakeResponse {
  const envelope = geminiEnvelope.parse(raw);
  const candidate = envelope.candidates[0];
  const json = candidate.content.parts
    .filter(part => !part.thought)
    .map(part => part.text ?? "")
    .join("");
  return intakeResponseSchema.parse(JSON.parse(json));
}
