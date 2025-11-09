-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "appTitle" TEXT NOT NULL DEFAULT 'Student Management System',
    "slogan" TEXT NOT NULL DEFAULT 'Excellence in Education',
    "themeColor" TEXT NOT NULL DEFAULT '#667eea',
    "logoUrl" TEXT,
    "showButtonLabels" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Settings" ("appTitle", "id", "logoUrl", "slogan", "themeColor", "updatedAt") SELECT "appTitle", "id", "logoUrl", "slogan", "themeColor", "updatedAt" FROM "Settings";
DROP TABLE "Settings";
ALTER TABLE "new_Settings" RENAME TO "Settings";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
