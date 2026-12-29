-- CreateTable
CREATE TABLE "GamePlayer" (
    "code" TEXT NOT NULL,
    "hunterId" TEXT NOT NULL,
    "joined" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "seen" TIMESTAMP(3),
    "playing" TEXT,
    "presence" BOOLEAN NOT NULL DEFAULT true,
    "listed" BOOLEAN NOT NULL DEFAULT false,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "seconds" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "GamePlayer_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "GameBackup" (
    "code" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "data" JSONB NOT NULL,
    "updated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameBackup_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "GameDay" (
    "code" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "game" TEXT NOT NULL,
    "seconds" INTEGER NOT NULL,
    "xp" INTEGER NOT NULL,
    "bonus" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "GameDay_pkey" PRIMARY KEY ("code","day","game")
);

-- CreateTable
CREATE TABLE "GameContact" (
    "a" TEXT NOT NULL,
    "b" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "state" TEXT NOT NULL,

    CONSTRAINT "GameContact_pkey" PRIMARY KEY ("a","b")
);

-- CreateTable
CREATE TABLE "GameRoom" (
    "id" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "GameRoom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameMember" (
    "roomId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "joined" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameMember_pkey" PRIMARY KEY ("roomId","code")
);

-- CreateTable
CREATE TABLE "GamePost" (
    "id" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "recipient" TEXT,
    "roomId" TEXT,
    "sent" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "body" TEXT NOT NULL,
    "invite" TEXT,
    "read" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "GamePost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameReview" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "game" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "chapter" INTEGER NOT NULL,
    "updated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameReport" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "item" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GamePlayer_hunterId_key" ON "GamePlayer"("hunterId");

-- CreateIndex
CREATE INDEX "GamePlayer_listed_xp_idx" ON "GamePlayer"("listed", "xp");

-- CreateIndex
CREATE INDEX "GameDay_day_code_idx" ON "GameDay"("day", "code");

-- CreateIndex
CREATE INDEX "GameContact_b_state_idx" ON "GameContact"("b", "state");

-- CreateIndex
CREATE INDEX "GameMember_code_idx" ON "GameMember"("code");

-- CreateIndex
CREATE INDEX "GamePost_recipient_read_sent_idx" ON "GamePost"("recipient", "read", "sent");

-- CreateIndex
CREATE INDEX "GamePost_author_recipient_sent_idx" ON "GamePost"("author", "recipient", "sent");

-- CreateIndex
CREATE INDEX "GamePost_roomId_sent_idx" ON "GamePost"("roomId", "sent");

-- CreateIndex
CREATE INDEX "GameReview_game_updated_idx" ON "GameReview"("game", "updated");

-- CreateIndex
CREATE UNIQUE INDEX "GameReview_game_code_key" ON "GameReview"("game", "code");

-- CreateIndex
CREATE UNIQUE INDEX "GameReport_code_item_key" ON "GameReport"("code", "item");

-- AddForeignKey
ALTER TABLE "GamePlayer" ADD CONSTRAINT "GamePlayer_hunterId_fkey" FOREIGN KEY ("hunterId") REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameBackup" ADD CONSTRAINT "GameBackup_code_fkey" FOREIGN KEY ("code") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameDay" ADD CONSTRAINT "GameDay_code_fkey" FOREIGN KEY ("code") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameContact" ADD CONSTRAINT "GameContact_a_fkey" FOREIGN KEY ("a") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameContact" ADD CONSTRAINT "GameContact_b_fkey" FOREIGN KEY ("b") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameRoom" ADD CONSTRAINT "GameRoom_owner_fkey" FOREIGN KEY ("owner") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameMember" ADD CONSTRAINT "GameMember_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "GameRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameMember" ADD CONSTRAINT "GameMember_code_fkey" FOREIGN KEY ("code") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GamePost" ADD CONSTRAINT "GamePost_author_fkey" FOREIGN KEY ("author") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GamePost" ADD CONSTRAINT "GamePost_recipient_fkey" FOREIGN KEY ("recipient") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GamePost" ADD CONSTRAINT "GamePost_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "GameRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameReview" ADD CONSTRAINT "GameReview_code_fkey" FOREIGN KEY ("code") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameReport" ADD CONSTRAINT "GameReport_code_fkey" FOREIGN KEY ("code") REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE;

