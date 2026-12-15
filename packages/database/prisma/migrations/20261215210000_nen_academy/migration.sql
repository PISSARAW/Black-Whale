-- AlterTable
ALTER TABLE "Hunter" ADD COLUMN     "diploma" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "AcademyDojo" (
    "id" TEXT NOT NULL,
    "invite" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,

    CONSTRAINT "AcademyDojo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademyMember" (
    "dojoId" TEXT NOT NULL,
    "hunterId" TEXT NOT NULL,

    CONSTRAINT "AcademyMember_pkey" PRIMARY KEY ("dojoId","hunterId")
);

-- CreateTable
CREATE TABLE "AcademyPost" (
    "id" TEXT NOT NULL,
    "dojoId" TEXT NOT NULL,
    "hunterId" TEXT NOT NULL,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "chapter" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "content" TEXT NOT NULL,

    CONSTRAINT "AcademyPost_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AcademyDojo_invite_key" ON "AcademyDojo"("invite");

-- CreateIndex
CREATE INDEX "AcademyPost_dojoId_created_idx" ON "AcademyPost"("dojoId", "created");

-- AddForeignKey
ALTER TABLE "AcademyDojo" ADD CONSTRAINT "AcademyDojo_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademyMember" ADD CONSTRAINT "AcademyMember_dojoId_fkey" FOREIGN KEY ("dojoId") REFERENCES "AcademyDojo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademyMember" ADD CONSTRAINT "AcademyMember_hunterId_fkey" FOREIGN KEY ("hunterId") REFERENCES "Hunter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademyPost" ADD CONSTRAINT "AcademyPost_dojoId_hunterId_fkey" FOREIGN KEY ("dojoId", "hunterId") REFERENCES "AcademyMember"("dojoId", "hunterId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademyPost" ADD CONSTRAINT "AcademyPost_dojoId_fkey" FOREIGN KEY ("dojoId") REFERENCES "AcademyDojo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
