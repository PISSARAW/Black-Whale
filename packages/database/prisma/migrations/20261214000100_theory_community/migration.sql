-- CreateTable
CREATE TABLE "TheoryVote" (
    "visitor" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "support" BOOLEAN NOT NULL,

    CONSTRAINT "TheoryVote_pkey" PRIMARY KEY ("visitor","edition")
);

-- CreateTable
CREATE TABLE "TheoryFollow" (
    "visitor" TEXT NOT NULL,
    "target" TEXT NOT NULL,

    CONSTRAINT "TheoryFollow_pkey" PRIMARY KEY ("visitor","target")
);

-- CreateTable
CREATE TABLE "TheoryClaim" (
    "id" TEXT NOT NULL,
    "visitor" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "challenge" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'pending',
    "approved" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "TheoryClaim_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TheoryVote_edition_support_idx" ON "TheoryVote"("edition", "support");

-- CreateIndex
CREATE UNIQUE INDEX "TheoryClaim_challenge_key" ON "TheoryClaim"("challenge");

-- CreateIndex
CREATE UNIQUE INDEX "TheoryClaim_approved_key" ON "TheoryClaim"("approved");

-- CreateIndex
CREATE INDEX "TheoryClaim_edition_state_idx" ON "TheoryClaim"("edition", "state");

-- CreateIndex
CREATE UNIQUE INDEX "TheoryClaim_visitor_edition_key" ON "TheoryClaim"("visitor", "edition");
