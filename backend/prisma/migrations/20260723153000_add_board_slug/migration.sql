-- AlterTable
ALTER TABLE "Board" ADD COLUMN "slug" TEXT;

UPDATE "Board"
SET "slug" = LOWER(
  REGEXP_REPLACE(
    REGEXP_REPLACE(TRIM("title"), '[^a-zA-Z0-9]+', '-', 'g'),
    '(^-|-$)',
    '',
    'g'
  )
)
WHERE "slug" IS NULL;

UPDATE "Board" SET "slug" = 'board' WHERE "slug" IS NULL OR "slug" = '';

UPDATE "Board" b
SET "slug" = b."slug" || '-' || SUBSTRING(b."id", 1, 6)
WHERE b."id" IN (
  SELECT "id" FROM (
    SELECT "id", ROW_NUMBER() OVER (PARTITION BY "slug" ORDER BY "createdAt") AS rn
    FROM "Board"
  ) dup
  WHERE dup.rn > 1
);

ALTER TABLE "Board" ALTER COLUMN "slug" SET NOT NULL;

CREATE UNIQUE INDEX "Board_slug_key" ON "Board"("slug");
