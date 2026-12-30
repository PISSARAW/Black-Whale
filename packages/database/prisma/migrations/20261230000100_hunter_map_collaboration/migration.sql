ALTER TABLE "HunterMap"
  ADD COLUMN "restricted" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "archived" TIMESTAMP(3),
  ADD COLUMN "lastAuthor" TEXT;

CREATE TABLE "HunterMapGrant" (
  "mapId" TEXT NOT NULL REFERENCES "HunterMap"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "hunterId" TEXT NOT NULL REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "editor" BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY ("mapId", "hunterId")
);
CREATE INDEX "HunterMapGrant_hunterId_idx" ON "HunterMapGrant"("hunterId");

CREATE TABLE "HunterMapVisit" (
  "mapId" TEXT NOT NULL REFERENCES "HunterMap"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "hunterId" TEXT NOT NULL REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "seen" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("mapId", "hunterId")
);
CREATE TABLE "HunterMapSnapshot" (
  "mapId" TEXT NOT NULL REFERENCES "HunterMap"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "revision" INTEGER NOT NULL,
  "created" TIMESTAMP(3) NOT NULL,
  "author" TEXT,
  "chapter" INTEGER NOT NULL,
  "document" JSONB NOT NULL,
  PRIMARY KEY ("mapId", "revision")
);
