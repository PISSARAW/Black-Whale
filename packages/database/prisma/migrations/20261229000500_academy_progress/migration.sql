CREATE TABLE "AcademyProgress" (
  "hunterId" TEXT NOT NULL,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "data" JSONB NOT NULL,
  CONSTRAINT "AcademyProgress_pkey" PRIMARY KEY ("hunterId"),
  CONSTRAINT "AcademyProgress_hunterId_fkey" FOREIGN KEY ("hunterId") REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
