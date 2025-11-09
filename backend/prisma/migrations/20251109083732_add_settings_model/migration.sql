-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "appTitle" TEXT NOT NULL DEFAULT 'Student Management System',
    "themeColor" TEXT NOT NULL DEFAULT '#667eea',
    "logoUrl" TEXT,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
