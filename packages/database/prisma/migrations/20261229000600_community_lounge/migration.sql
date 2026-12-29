-- CreateTable
CREATE TABLE "CommunityPost" (
    "id" TEXT NOT NULL,
    "hunterId" TEXT NOT NULL,
    "room" TEXT NOT NULL,
    "chapter" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startsAt" TIMESTAMP(3),
    "parentId" TEXT,

    CONSTRAINT "CommunityPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityReaction" (
    "postId" TEXT NOT NULL,
    "hunterId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,

    CONSTRAINT "CommunityReaction_pkey" PRIMARY KEY ("postId","hunterId","kind")
);

-- CreateIndex
CREATE INDEX "CommunityPost_room_createdAt_idx" ON "CommunityPost"("room", "createdAt");

-- CreateIndex
CREATE INDEX "CommunityPost_parentId_createdAt_idx" ON "CommunityPost"("parentId", "createdAt");

-- CreateIndex
CREATE INDEX "CommunityPost_startsAt_idx" ON "CommunityPost"("startsAt");

-- AddForeignKey
ALTER TABLE "CommunityPost" ADD CONSTRAINT "CommunityPost_hunterId_fkey" FOREIGN KEY ("hunterId") REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityPost" ADD CONSTRAINT "CommunityPost_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "CommunityPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityReaction" ADD CONSTRAINT "CommunityReaction_postId_fkey" FOREIGN KEY ("postId") REFERENCES "CommunityPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityReaction" ADD CONSTRAINT "CommunityReaction_hunterId_fkey" FOREIGN KEY ("hunterId") REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

