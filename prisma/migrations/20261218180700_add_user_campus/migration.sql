-- CreateEnum
CREATE TYPE "Campus" AS ENUM (
    'ROSEBANK',
    'CENTRAL_JOHANNESBURG',
    'EKHURULENI_TVET',
    'OTHER'
);

-- AlterTable
ALTER TABLE "User"
ADD COLUMN "campus" "Campus",
ADD COLUMN "campusOther" TEXT;

-- Keep the optional custom campus name consistent with the selected campus.
ALTER TABLE "User"
ADD CONSTRAINT "User_campus_other_check"
CHECK (
    ("campus" IS NULL AND "campusOther" IS NULL)
    OR (
        "campus" IS NOT NULL
        AND
        "campus" = 'OTHER'
        AND "campusOther" IS NOT NULL
        AND length(btrim("campusOther")) BETWEEN 1 AND 120
    )
    OR (
        "campus" IS NOT NULL
        AND
        "campus" IN (
            'ROSEBANK',
            'CENTRAL_JOHANNESBURG',
            'EKHURULENI_TVET'
        )
        AND "campusOther" IS NULL
    )
);
