import { z } from "zod";

export const CaseStatusSchema = z.looseObject({
  case_id: z.string(),
  has_documents: z.boolean(),
  doc_count: z.number().int().nonnegative(),
});

export const UploadResultSchema = z.looseObject({
  success: z.boolean(),
  case_id: z.string(),
  indexed: z.array(z.looseObject({ file: z.string(), chunks: z.number().int() })),
  skipped: z.array(z.string()),
  errors: z.array(z.string()),
  total_chunks: z.number().int(),
});

export const CitationVerifySchema = z.looseObject({
  case_name: z.string(),
  citation: z.string(),
  found_on_indian_kanoon: z.boolean(),
  confidence: z.enum(["HIGH", "LOW"]),
  recommendation: z.string(),
});

export const HealthSchema = z.looseObject({
  status: z.string(),
  openai_configured: z.boolean(),
  tavily_configured: z.boolean(),
  chroma_ready: z.boolean(),
  revision: z.string().optional(),
});
