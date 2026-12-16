import "dotenv/config";

import { isWeThinkCodeEmail } from "../src/lib/auth/email";
import { prisma } from "../src/lib/db/prisma";

async function main() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  if (!email || !isWeThinkCodeEmail(email)) {
    throw new Error(
      "BOOTSTRAP_ADMIN_EMAIL must be a WeThinkCode staff or student email",
    );
  }

  await prisma.user.upsert({
    where: { email },
    create: {
      email,
      name: email.split("@")[0],
      role: "ADMIN",
      emailVerified: new Date(),
      onboardingComplete: true,
    },
    update: {
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  console.log(`Promoted ${email} to ADMIN.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Admin bootstrap failed", error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
