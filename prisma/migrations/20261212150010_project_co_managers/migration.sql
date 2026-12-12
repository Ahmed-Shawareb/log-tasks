-- CreateTable
CREATE TABLE "_ProjectCoManagers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ProjectCoManagers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ProjectCoManagers_B_index" ON "_ProjectCoManagers"("B");

-- AddForeignKey
ALTER TABLE "_ProjectCoManagers" ADD CONSTRAINT "_ProjectCoManagers_A_fkey" FOREIGN KEY ("A") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProjectCoManagers" ADD CONSTRAINT "_ProjectCoManagers_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
