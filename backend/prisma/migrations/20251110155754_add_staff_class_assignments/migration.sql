-- CreateTable
CREATE TABLE "StaffClassAssignment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "staffId" INTEGER NOT NULL,
    "standardId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StaffClassAssignment_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staffs" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StaffClassAssignment_standardId_fkey" FOREIGN KEY ("standardId") REFERENCES "Standard" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "StaffClassAssignment_staffId_standardId_key" ON "StaffClassAssignment"("staffId", "standardId");
