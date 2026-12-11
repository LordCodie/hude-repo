-- CreateEnum
CREATE TYPE "AuthorizationDecision" AS ENUM ('ALLOWED', 'DENIED');

-- AlterTable
ALTER TABLE "User"
ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "AuthorizationAudit" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "targetId" TEXT,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "decision" "AuthorizationDecision" NOT NULL,
    "oldValue" TEXT,
    "newValue" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuthorizationAudit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuthorizationAudit_actorId_createdAt_idx"
ON "AuthorizationAudit"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "AuthorizationAudit_targetId_createdAt_idx"
ON "AuthorizationAudit"("targetId", "createdAt");

-- AddForeignKey
ALTER TABLE "AuthorizationAudit"
ADD CONSTRAINT "AuthorizationAudit_actorId_fkey"
FOREIGN KEY ("actorId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
