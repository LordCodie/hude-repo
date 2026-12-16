import { json } from "@/lib/api/http";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import { checkDatabaseConnection } from "@/lib/db/health";
import { AppError } from "@/lib/errors/app-error";

export const GET = withApiErrorHandling(async function GET() {
  try {
    await checkDatabaseConnection();
  } catch (error) {
    console.error("Database health check failed", {
      errorName: error instanceof Error ? error.name : typeof error,
    });
    throw new AppError(
      "Database unavailable",
      "DEPENDENCY_UNAVAILABLE",
      503,
    );
  }
  return json({ status: "ok" });
});
