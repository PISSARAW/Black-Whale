BEGIN;
ALTER TABLE "GamePlayer" ADD COLUMN "avatar" TEXT NOT NULL DEFAULT 'free',
  ADD COLUMN "tagline" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "sharing" BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE "GameAward" (
  "code" TEXT NOT NULL REFERENCES "GamePlayer"("code") ON DELETE CASCADE ON UPDATE CASCADE,
  "badge" TEXT NOT NULL,
  "game" TEXT NOT NULL,
  "earned" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("code","badge")
);
CREATE INDEX "GameAward_game_badge_idx" ON "GameAward" ("game","badge");
CREATE INDEX "GameAward_code_earned_idx" ON "GameAward" ("code","earned");
COMMIT;
