-- DropForeignKey
ALTER TABLE "ProblemPass"
DROP CONSTRAINT "ProblemPass_problemId_fkey";

-- DropForeignKey
ALTER TABLE "Submission"
DROP CONSTRAINT "Submission_problemId_fkey";

-- AddForeignKey
ALTER TABLE "ProblemPass"
ADD CONSTRAINT "ProblemPass_problemId_fkey"
FOREIGN KEY ("problemId") REFERENCES "Problem"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission"
ADD CONSTRAINT "Submission_problemId_fkey"
FOREIGN KEY ("problemId") REFERENCES "Problem"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
