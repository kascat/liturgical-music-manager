-- Fase 2 da normalização dos dias litúrgicos:
-- torna `slug` obrigatório e único (após o backfill da reconciliação) e remove o
-- antigo `identificador` (o `slug` passou a ser o código de resolução do motor).

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_DiasLiturgicos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "tipo" TEXT,
    "nome" TEXT NOT NULL,
    "semanaId" INTEGER,
    "diaSemana" INTEGER,
    "tempo" TEXT,
    "dataFixa" TEXT,
    "regra" TEXT,
    "ordemDestaque" INTEGER NOT NULL DEFAULT 0,
    "grau" TEXT,
    "cor" TEXT,
    "imagemUrl" TEXT,
    CONSTRAINT "DiasLiturgicos_semanaId_fkey" FOREIGN KEY ("semanaId") REFERENCES "SemanasLiturgicas" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_DiasLiturgicos" ("cor", "dataFixa", "diaSemana", "grau", "id", "imagemUrl", "nome", "ordemDestaque", "regra", "semanaId", "slug", "tempo", "tipo") SELECT "cor", "dataFixa", "diaSemana", "grau", "id", "imagemUrl", "nome", "ordemDestaque", "regra", "semanaId", "slug", "tempo", "tipo" FROM "DiasLiturgicos";
DROP TABLE "DiasLiturgicos";
ALTER TABLE "new_DiasLiturgicos" RENAME TO "DiasLiturgicos";
CREATE UNIQUE INDEX "DiasLiturgicos_slug_key" ON "DiasLiturgicos"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
