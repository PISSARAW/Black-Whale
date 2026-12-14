-- CreateTable
CREATE TABLE "TheoryCandidate" (
    "key" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "published" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TheoryCandidate_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "TheoryScan" (
    "slot" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "report" TEXT NOT NULL DEFAULT 'running',

    CONSTRAINT "TheoryScan_pkey" PRIMARY KEY ("slot")
);

-- CreateIndex
CREATE INDEX "TheoryCandidate_state_createdAt_idx" ON "TheoryCandidate"("state", "createdAt");
