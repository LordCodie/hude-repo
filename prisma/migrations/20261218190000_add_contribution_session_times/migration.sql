ALTER TABLE "ContributionLog"
ADD COLUMN "sessionDate" DATE,
ADD COLUMN "timeIn" VARCHAR(5),
ADD COLUMN "timeOut" VARCHAR(5);

CREATE INDEX "ContributionLog_tutorId_sessionDate_idx"
ON "ContributionLog"("tutorId", "sessionDate");
