import { z } from "zod";

import { isWeThinkCodeEmail } from "@/lib/auth/email";

export const otpRequestSchema = z.strictObject({
  email: z
    .email()
    .trim()
    .toLowerCase()
    .refine(isWeThinkCodeEmail, {
      message: "Use a WeThinkCode_ student or staff email",
    }),
});

export const otpVerifySchema = z.strictObject({
  email: otpRequestSchema.shape.email,
  otp: z.string().trim().regex(/^\d{6}$/, "Use a six-digit OTP"),
});

export const profileUpdateSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(100).optional(),
    onboardingComplete: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export const avatarUpdateSchema = z.strictObject({
  avatarKey: z.string().trim().min(1).max(100),
});

export const onboardingSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  avatarKey: z.string().trim().min(1).max(100),
});

export const roleUpdateSchema = z.strictObject({
  role: z.enum(["STUDENT", "PEER_TUTOR", "LEAD_TUTOR", "ADMIN"]),
});

export const tutorApplicationSchema = z.strictObject({
  statement: z.string().trim().min(30).max(2000),
});

export const tutorApplicationReviewSchema = z.strictObject({
  status: z.enum(["APPROVED", "REJECTED"]),
});

export const problemCreateSchema = z.strictObject({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(20_000),
  starterCode: z.string().max(50_000),
  hiddenTestCode: z.string().trim().min(10).max(100_000),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  pointValue: z.number().int().min(1).max(1000),
});

export const problemUpdateSchema = problemCreateSchema
  .partial()
  .extend({ archived: z.boolean().optional() })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export const submissionSchema = z.strictObject({
  code: z.string().trim().min(1).max(50_000),
});

export const contributionCreateSchema = z.strictObject({
  studentId: z.string().cuid(),
  problemId: z.string().cuid().optional(),
  durationMinutes: z.number().int().min(5).max(480),
  summary: z.string().trim().min(10).max(5_000),
  proof: z.string().trim().max(2_000).optional(),
});

export const contributionVerifySchema = z.strictObject({
  status: z.enum(["VERIFIED", "REJECTED"]),
});

export const forumPostCreateSchema = z.strictObject({
  title: z.string().trim().min(3).max(160),
  content: z.string().trim().min(10).max(20_000),
  problemId: z.string().cuid().optional(),
});

export const forumPostUpdateSchema = z
  .strictObject({
    title: z.string().trim().min(3).max(160).optional(),
    content: z.string().trim().min(10).max(20_000).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export const forumReplySchema = z.strictObject({
  content: z.string().trim().min(10).max(20_000),
});
