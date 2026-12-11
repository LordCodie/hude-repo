import type { ZodType } from "zod";

import { errorResponse, validationError } from "../api/http";

export async function parseJsonRequest<T>(
  request: Request,
  schema: ZodType<T>,
) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      response: errorResponse("Invalid request", 400),
    };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      response: validationError(parsed.error),
    };
  }
  return { data: parsed.data };
}

export function parseQueryRequest<T>(
  request: Request,
  schema: ZodType<T>,
) {
  const searchParams = new URL(request.url).searchParams;
  const seen = new Set<string>();
  for (const key of searchParams.keys()) {
    if (seen.has(key)) {
      return {
        response: errorResponse("Invalid request", 400),
      };
    }
    seen.add(key);
  }
  const values = Object.fromEntries(
    searchParams,
  );
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return {
      response: validationError(parsed.error),
    };
  }
  return { data: parsed.data };
}

export async function parseParamsRequest<T>(
  context: { params: Promise<Record<string, string>> },
  schema: ZodType<T>,
) {
  const parsed = schema.safeParse(await context.params);
  if (!parsed.success) {
    return {
      response: validationError(parsed.error),
    };
  }
  return { data: parsed.data };
}
