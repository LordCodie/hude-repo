import { json } from "@/lib/api/http";
import { withApiErrorHandling } from "@/lib/api/error-handler";
import {
  calculateLeaderboard,
  type LeaderboardRole,
  type LeaderboardTimeframe,
} from "@/lib/services/leaderboard.service";
import { parseQueryRequest } from "@/lib/validations/request";
import { leaderboardQuerySchema } from "@/lib/validations/query";

export const GET = withApiErrorHandling(async function GET(
  request: Request,
) {
  const parsedQuery = parseQueryRequest(
    request,
    leaderboardQuerySchema,
  );
  if ("response" in parsedQuery) {
    return parsedQuery.response;
  }
  const { role, timeframe } = parsedQuery.data;

  const ranking = await calculateLeaderboard(
    role as LeaderboardRole | undefined,
    timeframe as LeaderboardTimeframe,
  );
  return json(ranking);
});
