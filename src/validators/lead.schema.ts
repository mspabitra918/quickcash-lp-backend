import { z } from "zod";

const purposeValues = [
  "rent_utilities",
  "vehicle_repair",
  "medical_bills",
  "debt_consolidation",
  "moving",
  "other",
] as const;
const employmentValues = [
  "full_time",
  "part_time",
  "self_employed",
  "retired",
  "benefits_disability",
  "not_employed",
] as const;
const housingValues = ["rent", "own"] as const;

export const leadSchema = z
  .object({
    first_name: z.string().trim().min(1).max(80),
    last_name: z.string().trim().min(1).max(80),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().min(10).max(20),
    zip: z.string().regex(/^\d{5}$/, "ZIP code must contain 5 digits"),
    loan_purpose: z.enum(purposeValues),
    dob: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date of birth must use YYYY-MM-DD"),
    monthly_income: z.number().int().min(0).max(1_000_000),
    employment_type: z.enum(employmentValues),
    housing_status: z.enum(housingValues),
    terms_privacy_consent: z.literal(true),
    email_consent: z.literal(true),
    tcpa_consent: z.boolean(),
    consent_text: z.object({
      terms_privacy: z.string().min(1).max(10000),
      email: z.string().min(1).max(10000),
      tcpa: z.string().max(10000).optional().default(""),
    }),
    consent_version: z.string().min(1).max(100),
    page_url: z.string().url().max(2000).optional(),
    referrer: z.string().max(2000).optional().default(""),
    utm_source: z.string().max(250).optional().default(""),
    utm_medium: z.string().max(250).optional().default(""),
    utm_campaign: z.string().max(250).optional().default(""),
    list_id: z.string().max(250).optional().default(""),
    sid: z.string().max(250).optional().default(""),
    cid: z.string().max(250).optional().default(""),
    form_version: z.string().max(100).optional().default("v1"),
    turnstile_token: z.string().optional().default(""),
    website: z.string().max(500).optional().default(""),
  })
  .strict();
export type LeadInput = z.infer<typeof leadSchema>;
