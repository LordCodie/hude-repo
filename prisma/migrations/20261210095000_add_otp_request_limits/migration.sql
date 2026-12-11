-- CreateEnum
CREATE TYPE "OtpRequestScope" AS ENUM ('EMAIL', 'IP');

-- CreateTable
CREATE TABLE "OtpRequestLimit" (
    "id" TEXT NOT NULL,
    "scope" "OtpRequestScope" NOT NULL,
    "key" TEXT NOT NOT NULL,
    "count" INTEGER NOT NOT NULL DEFAULT 0,
    "windowStartedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OtpRequestLimit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OtpRequestLimit_scope_key_key"
ON "OtpRequestLimit"("scope", "key");

-- CreateIndex
CREATE INDEX "OtpRequestLimit_windowStartedAt_idx"
ON "OtpRequestLimit"("windowStartedAt");
