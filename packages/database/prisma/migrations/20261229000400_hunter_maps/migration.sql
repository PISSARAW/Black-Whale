CREATE TABLE "HunterMap" (
  "id" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "chapter" INTEGER NOT NULL,
  "document" JSONB NOT NULL,
  "listed" BOOLEAN NOT NULL DEFAULT false,
  "editKey" TEXT,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "updated" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "HunterMap_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HunterMap_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "HunterMap_ownerId_updated_idx" ON "HunterMap"("ownerId", "updated");
CREATE INDEX "HunterMap_listed_updated_idx" ON "HunterMap"("listed", "updated");
