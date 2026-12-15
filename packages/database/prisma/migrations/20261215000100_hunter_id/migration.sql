-- CreateTable
CREATE TABLE "Hunter" (
    "id" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "alias" TEXT NOT NULL,
    "chapter" INTEGER,
    "favorites" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "revision" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Hunter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HunterSession" (
    "tokenHash" TEXT NOT NULL,
    "hunterId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HunterSession_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateIndex
CREATE UNIQUE INDEX "Hunter_keyHash_key" ON "Hunter"("keyHash");

-- CreateIndex
CREATE INDEX "HunterSession_hunterId_idx" ON "HunterSession"("hunterId");

-- CreateIndex
CREATE INDEX "HunterSession_expiresAt_idx" ON "HunterSession"("expiresAt");

-- AddForeignKey
ALTER TABLE "HunterSession" ADD CONSTRAINT "HunterSession_hunterId_fkey" FOREIGN KEY ("hunterId") REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE;
