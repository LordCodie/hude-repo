import { z } from "zod";

import { isWeThinkCodeEmail } from "@/lib/auth/email";
import { parseClockTime } from "@/lib/contributions/session-time";
import { AVATAR_KEYS } from "@/lib/profile/avatars";
import { CAMPUS_KEYS, type CampusKey } from "@/lib/profile/campuses";

const campusOtherSchema = z.string().trim().max(120).optional();
const interestingFactSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? null : value,
  z.string().trim().max(200).nullable(),
);
const linkedinUrlSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? null : value,
  z
    .string()
    .trim()
    .max(2048)
    .url()
    .refine(isLinkedInProfileUrl, {
      message: "Enter a valid LinkedIn profile URL",
    })
    .nullable(),
);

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
    campus: z.enum(CAMPUS_KEYS).optional(),
    campusOther: campusOtherSchema,
    linkedinUrl: linkedinUrlSchema.optional(),
    interestingFact: interestingFactSchema.optional(),
  })
  .superRefine((value, context) => {
    if (value.campus !== undefined || value.campusOther !== undefined) {
      validateCampusSelection(value, context);
    }
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export const avatarUpdateSchema = z.strictObject({
  avatarKey: z.enum(AVATAR_KEYS),
});

function validateCampusSelection(
  value: { campus?: CampusKey; campusOther?: string },
  context: z.RefinementCtx,
) {
  if (value.campus === undefined) {
    if (value.campusOther !== undefined) {
      context.addIssue({
        code: "custom",
        path: ["campus"],
        message: "Choose a campus",
      });
    }
    return;
  }
  if (value.campus === "OTHER" && !value.campusOther) {
    context.addIssue({
      code: "custom",
      path: ["campusOther"],
      message: "Enter your campus name",
    });
  } else if (value.campus !== "OTHER" && value.campusOther !== undefined) {
    context.addIssue({
      code: "custom",
      path: ["campusOther"],
      message: "A custom campus name is only allowed for Other",
    });
  }
}

export const campusSelectionSchema = z
  .strictObject({
    campus: z.enum(CAMPUS_KEYS),
    campusOther: campusOtherSchema,
  })
  .superRefine(validateCampusSelection);

export const onboardingSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  avatarKey: z.enum(AVATAR_KEYS),
  campus: z.enum(CAMPUS_KEYS),
  campusOther: campusOtherSchema,
  linkedinUrl: linkedinUrlSchema.optional(),
  interestingFact: interestingFactSchema.optional(),
}).superRefine(validateCampusSelection);

function isLinkedInProfileUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      ["linkedin.com", "www.linkedin.com"].includes(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port &&
      /^\/in\/[^/]+(?:\/.*)?$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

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

export const contributionCreateSchema = z
  .strictObject({
    studentId: z.string().cuid(),
    problemId: z.string().cuid().optional(),
    sessionDate: z.iso.date(),
    timeIn: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
    timeOut: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
    summary: z.string().trim().min(10).max(5_000),
    proof: z.string().trim().max(2_000).optional(),
  })
  .superRefine((value, context) => {
    const [year, month, day] = value.sessionDate.split("-").map(Number);
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    if (weekday === 0 || weekday === 6) {
      context.addIssue({
        code: "custom",
        path: ["sessionDate"],
        message: "Tutoring hours may only be logged Monday to Friday",
      });
    }

    const timeInMinutes = parseClockTime(value.timeIn);
    const timeOutMinutes = parseClockTime(value.timeOut);
    if (timeInMinutes !== null && timeInMinutes < 8 * 60) {
      context.addIssue({
        code: "custom",
        path: ["timeIn"],
        message: "Tutoring may not start before 08:00 South African time",
      });
    }
    if (timeOutMinutes !== null && timeOutMinutes > 17 * 60) {
      context.addIssue({
        code: "custom",
        path: ["timeOut"],
        message: "Tutoring may not end after 17:00 South African time",
      });
    }
    if (
      timeInMinutes !== null &&
      timeOutMinutes !== null &&
      timeOutMinutes - timeInMinutes < 5
    ) {
      context.addIssue({
        code: "custom",
        path: ["timeOut"],
        message: "A tutoring session must last at least 5 minutes",
      });
    }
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
