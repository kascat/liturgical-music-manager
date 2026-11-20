-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Canto" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "artistas" TEXT NOT NULL DEFAULT '[]',
    "cifra" TEXT,
    "fonteBiblica" TEXT,
    "rascunho" BOOLEAN NOT NULL DEFAULT false,
    "sugestao" BOOLEAN NOT NULL DEFAULT false,
    "naoListar" BOOLEAN NOT NULL DEFAULT false,
    "ritmo" TEXT,
    "tempos" TEXT NOT NULL DEFAULT '[]',
    "momentos" TEXT NOT NULL DEFAULT '[]',
    "genericoTempos" TEXT NOT NULL DEFAULT '[]',
    "semanas" TEXT NOT NULL DEFAULT '[]',
    "observacoes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Canto" ("artistas", "cifra", "createdAt", "fonteBiblica", "genericoTempos", "id", "momentos", "nome", "observacoes", "rascunho", "ritmo", "semanas", "sugestao", "tempos", "updatedAt") SELECT "artistas", "cifra", "createdAt", "fonteBiblica", "genericoTempos", "id", "momentos", "nome", "observacoes", "rascunho", "ritmo", "semanas", "sugestao", "tempos", "updatedAt" FROM "Canto";
DROP TABLE "Canto";
ALTER TABLE "new_Canto" RENAME TO "Canto";
CREATE TABLE "new_CantoDia" (
    "cantoId" INTEGER NOT NULL,
    "diaId" INTEGER NOT NULL,
    "anos" TEXT NOT NULL DEFAULT '[]',
    "paridades" TEXT NOT NULL DEFAULT '[]',

    PRIMARY KEY ("cantoId", "diaId"),
    CONSTRAINT "CantoDia_cantoId_fkey" FOREIGN KEY ("cantoId") REFERENCES "Canto" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CantoDia_diaId_fkey" FOREIGN KEY ("diaId") REFERENCES "DiasLiturgicos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_CantoDia" ("anos", "cantoId", "diaId") SELECT "anos", "cantoId", "diaId" FROM "CantoDia";
DROP TABLE "CantoDia";
ALTER TABLE "new_CantoDia" RENAME TO "CantoDia";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
