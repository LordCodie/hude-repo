import "dotenv/config";

import { prisma } from "../src/lib/db/prisma";

async function main() {
  const leadTutor = await prisma.user.upsert({
    where: { email: "lead.tutor@wethinkcode.co.za" },
    create: {
      id: "seed-lead-tutor",
      email: "lead.tutor@wethinkcode.co.za",
      name: "Lead Tutor",
      role: "LEAD_TUTOR",
      campus: "ROSEBANK",
      onboardingComplete: true,
      emailVerified: new Date(),
    },
    update: {
      name: "Lead Tutor",
      role: "LEAD_TUTOR",
      campus: "ROSEBANK",
      onboardingComplete: true,
      emailVerified: new Date(),
    },
  });

  const peerTutor = await prisma.user.upsert({
    where: { email: "peer.tutor@wethinkcode.co.za" },
    create: {
      id: "seed-peer-tutor",
      email: "peer.tutor@wethinkcode.co.za",
      name: "Peer Tutor",
      role: "PEER_TUTOR",
      campus: "CENTRAL_JOHANNESBURG",
      onboardingComplete: true,
      emailVerified: new Date(),
      contributionPoints: 0,
      points: 0,
    },
    update: {
      name: "Peer Tutor",
      role: "PEER_TUTOR",
      campus: "CENTRAL_JOHANNESBURG",
      onboardingComplete: true,
      emailVerified: new Date(),
      contributionPoints: 0,
      points: 0,
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "student@wethinkcode.co.za" },
    create: {
      id: "seed-student",
      email: "student@wethinkcode.co.za",
      name: "Student",
      role: "STUDENT",
      campus: "EKHURULENI_TVET",
      onboardingComplete: true,
      emailVerified: new Date(),
      passPoints: 10,
      points: 10,
    },
    update: {
      name: "Student",
      role: "STUDENT",
      campus: "EKHURULENI_TVET",
      onboardingComplete: true,
      emailVerified: new Date(),
      passPoints: 10,
      points: 10,
    },
  });

  const problem = await prisma.problem.upsert({
    where: { id: "seed-sum-two-values" },
    create: {
      id: "seed-sum-two-values",
      title: "Sum two values",
      description: "Return the sum of two integers.",
      starterCode: "def add(a, b):\n    pass\n",
      hiddenTestCode:
        "from solution import add\n\n" +
        "def test_add():\n" +
        "    assert add(2, 3) == 5\n",
      difficulty: "EASY",
      pointValue: 10,
      creatorId: leadTutor.id,
    },
    update: {
      title: "Sum two values",
      description: "Return the sum of two integers.",
      starterCode: "def add(a, b):\n    pass\n",
      hiddenTestCode:
        "from solution import add\n\n" +
        "def test_add():\n" +
        "    assert add(2, 3) == 5\n",
      difficulty: "EASY",
      pointValue: 10,
      creatorId: leadTutor.id,
    },
  });

  await prisma.problemPass.upsert({
    where: {
      userId_problemId: {
        userId: student.id,
        problemId: problem.id,
      },
    },
    create: {
      userId: student.id,
      problemId: problem.id,
      pointsAwarded: problem.pointValue,
    },
    update: {
      pointsAwarded: problem.pointValue,
    },
  });

  await prisma.contributionLog.upsert({
    where: { id: "seed-contribution" },
    create: {
      id: "seed-contribution",
      tutorId: peerTutor.id,
      studentId: student.id,
      problemId: problem.id,
      durationMinutes: 30,
      summary: "Guided the student through the sum-two-values problem.",
      status: "PENDING",
      verifierId: null,
      verifiedAt: null,
      pointsAwarded: 0,
    },
    update: {
      tutorId: peerTutor.id,
      studentId: student.id,
      problemId: problem.id,
      durationMinutes: 30,
      summary: "Guided the student through the sum-two-values problem.",
      status: "PENDING",
      verifierId: null,
      verifiedAt: null,
      pointsAwarded: 0,
    },
  });

  const post = await prisma.forumPost.upsert({
    where: { id: "seed-forum-post" },
    create: {
      id: "seed-forum-post",
      authorId: student.id,
      problemId: problem.id,
      title: "How should I approach the sum problem?",
      content: "I understand the inputs but am unsure how to structure the return.",
    },
    update: {
      authorId: student.id,
      problemId: problem.id,
      title: "How should I approach the sum problem?",
      content: "I understand the inputs but am unsure how to structure the return.",
    },
  });

  await prisma.discussionReply.upsert({
    where: { id: "seed-forum-reply" },
    create: {
      id: "seed-forum-reply",
      postId: post.id,
      authorId: peerTutor.id,
      content: "Try describing the result you need before writing the function.",
    },
    update: {
      postId: post.id,
      authorId: peerTutor.id,
      content: "Try describing the result you need before writing the function.",
    },
  });

  console.log("Database seed completed.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Database seed failed", error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
