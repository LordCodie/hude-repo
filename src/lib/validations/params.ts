import { z } from "zod";

export const cuidSchema = z.string().cuid();

export const idParamSchema = z.strictObject({
  id: cuidSchema,
});

export const forumReplyParamsSchema = z.strictObject({
  id: cuidSchema,
  replyId: cuidSchema,
});
