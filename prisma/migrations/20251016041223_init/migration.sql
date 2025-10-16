-- CreateTable
CREATE TABLE "business_plans" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "industry" TEXT,
    "targetAudience" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "lastGeneratedAt" DATETIME,
    "regenerationCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "plan_sections" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "planId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "content" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "lastGeneratedAt" DATETIME,
    "regenerationCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "plan_sections_planId_fkey" FOREIGN KEY ("planId") REFERENCES "business_plans" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "stored_briefings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "planId" TEXT NOT NULL,
    "sectionId" TEXT,
    "label" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "response" TEXT,
    "notes" TEXT,
    "metadata" TEXT,
    "lastRegeneratedAt" DATETIME,
    "regenerationCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "stored_briefings_planId_fkey" FOREIGN KEY ("planId") REFERENCES "business_plans" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "stored_briefings_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "plan_sections" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "plan_sections_planId_position_idx" ON "plan_sections"("planId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "plan_sections_planId_key_key" ON "plan_sections"("planId", "key");

-- CreateIndex
CREATE INDEX "stored_briefings_planId_idx" ON "stored_briefings"("planId");

-- CreateIndex
CREATE INDEX "stored_briefings_sectionId_idx" ON "stored_briefings"("sectionId");
