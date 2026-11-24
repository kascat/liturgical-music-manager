-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Link" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cantoId" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descricao" TEXT,
    "exibirVisualizacao" BOOLEAN NOT NULL DEFAULT false,
    "exibirPartitura" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Link_cantoId_fkey" FOREIGN KEY ("cantoId") REFERENCES "Canto" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Link" ("cantoId", "descricao", "exibirVisualizacao", "id", "tipo", "url") SELECT "cantoId", "descricao", "exibirVisualizacao", "id", "tipo", "url" FROM "Link";
DROP TABLE "Link";
ALTER TABLE "new_Link" RENAME TO "Link";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
