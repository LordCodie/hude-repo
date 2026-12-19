import { z } from "zod";

import { cuidSchema } from "./params";

const optionalCuid = cuidSchema.optional();

export const problemListQuerySchema = z.strictObject({
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  completed: z.enum(["true", "false"]).optional(),
  q: z.string().trim().max(160).optional(),
});

export const submissionListQuerySchema = z.strictObject({
  userId: optionalCuid,
  limit: z
    .string()
    .optional()
    .transform((value, context) => {
      if (value === undefined) {
        return 50;
      }
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) {
        context.addIssue({
          code: "custom",
          message: "limit must be a number",
        });
        return z.NEVER;
      }
      return Math.min(Math.max(Math.trunc(parsed), 1), 100);
    }),
});

export const contributionListQuerySchema = z.strictObject({
  tutorId: optionalCuid,
  studentId: optionalCuid,
  problemId: optionalCuid,
});

export const contributionSheetQuerySchema = z.strictObject({
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .optional(),
});

export const leaderboardQuerySchema = z.strictObject({
  role: z
    .enum(["STUDENT", "PEER_TUTOR", "LEAD_TUTOR", "ADMIN"])
    .optional(),
  timeframe: z.enum(["all", "7d", "30d"]).default("all"),
});

export const forumListQuerySchema = z.strictObject({
  problemId: optionalCuid,
  q: z.string().trim().max(160).optional(),
});
