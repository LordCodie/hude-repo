import { json } from "@/lib/api/http";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import { checkDatabaseConnection } from "@/lib/db/health";

export const GET = withApiErrorHandling(async function GET() {
  await checkDatabaseConnection();
  return json({ status: "ok" });
});
