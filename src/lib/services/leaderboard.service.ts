import { prisma } from "../db/prisma";

export type LeaderboardRole =
  | "STUDENT"
  | "PEER_TUTOR"
  | "LEAD_TUTOR"
  | "ADMIN";

export type LeaderboardTimeframe = "all" | "7d" | "30d";

function cutoffFor(timeframe: LeaderboardTimeframe) {
  if (timeframe === "all") {
    return undefined;
  }
  const days = timeframe === "7d" ? 7 : 30;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

export async function calculateLeaderboard(
  role?: LeaderboardRole,
  timeframe: LeaderboardTimeframe = "all",
) {
  const users = await prisma.user.findMany({
    where: role ? { role } : undefined,
    select: {
      id: true,
      name: true,
      role: true,
      passPoints: true,
      contributionPoints: true,
    },
  });
  const cutoff = cutoffFor(timeframe);

  if (!cutoff) {
    return users
      .map((user) => ({
        id: user.id,
        name: user.name,
        role: user.role,
        points: user.passPoints + user.contributionPoints,
      }))
      .sort((left, right) => right.points - left.points)
      .map((entry, index) => ({ rank: index + 1, ...entry }));
  }

  const userIds = users.map((user) => user.id);
  const [passes, contributions] = await Promise.all([
    prisma.problemPass.findMany({
      where: {
        userId: { in: userIds },
        createdAt: { gte: cutoff },
      },
      select: {
        userId: true,
        pointsAwarded: true,
      },
    }),
    prisma.contributionLog.findMany({
      where: {
        tutorId: { in: userIds },
        status: "VERIFIED",
        verifiedAt: { gte: cutoff },
      },
      select: {
        tutorId: true,
        pointsAwarded: true,
      },
    }),
  ]);

  const pointsByUser = new Map(
    users.map((user) => [user.id, 0]),
  );
  for (const pass of passes) {
    pointsByUser.set(
      pass.userId,
      (pointsByUser.get(pass.userId) ?? 0) + pass.pointsAwarded,
    );
  }
  for (const contribution of contributions) {
    pointsByUser.set(
      contribution.tutorId,
      (pointsByUser.get(contribution.tutorId) ?? 0) +
        contribution.pointsAwarded,
    );
  }

  return users
    .map((user) => ({
      id: user.id,
      name: user.name,
      role: user.role,
      points: pointsByUser.get(user.id) ?? 0,
    }))
    .sort((left, right) => right.points - left.points)
    .map((entry, index) => ({ rank: index + 1, ...entry }));
}
