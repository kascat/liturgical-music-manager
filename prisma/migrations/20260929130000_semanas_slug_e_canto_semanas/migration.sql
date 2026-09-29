-- Semanas litúrgicas como constantes (slug):
--  • `DiasLiturgicos.semanaId` → `semanaSlug` (string estável).
--  • `CantoSemana` (N:N) → coluna JSON `Canto.semanas` (array de slugs), no mesmo
--    padrão de `genericoTempos`/`momentos`.
--  • Remove `SemanasLiturgicas`.
--
-- Esta migration faz o **backfill** dos dados legados (a partir das tabelas antigas)
-- antes de removê-las, para rodar sozinha no deploy (dev e prod).

PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

-- ── Canto: adiciona `semanas` e faz backfill a partir de `CantoSemana` ─────────
CREATE TABLE "new_Canto" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "artistas" TEXT NOT NULL DEFAULT '[]',
    "cifra" TEXT,
    "fonteBiblica" TEXT,
    "rascunho" BOOLEAN NOT NULL DEFAULT false,
    "sugestao" BOOLEAN NOT NULL DEFAULT false,
    "ritmo" TEXT,
    "tempos" TEXT NOT NULL DEFAULT '[]',
    "momentos" TEXT NOT NULL DEFAULT '[]',
    "genericoTempos" TEXT NOT NULL DEFAULT '[]',
    "semanas" TEXT NOT NULL DEFAULT '[]',
    "observacoes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Canto" ("id", "nome", "artistas", "cifra", "fonteBiblica", "rascunho", "sugestao", "ritmo", "tempos", "momentos", "genericoTempos", "semanas", "observacoes", "createdAt", "updatedAt")
SELECT
    c."id", c."nome", c."artistas", c."cifra", c."fonteBiblica", c."rascunho", c."sugestao",
    c."ritmo", c."tempos", c."momentos", c."genericoTempos",
    COALESCE((
        SELECT '[' || group_concat('"' || CASE
                WHEN s."tempo" = 'natal' AND s."numero" = 2 THEN 'natal-depois-epifania'
                WHEN s."tempo" = 'natal' THEN 'natal-antes-epifania'
                ELSE replace(s."tempo", '_', '-') || '-' || s."numero"
            END || '"') || ']'
        FROM "CantoSemana" cs
        JOIN "SemanasLiturgicas" s ON s."id" = cs."semanaId"
        WHERE cs."cantoId" = c."id"
    ), '[]'),
    c."observacoes", c."createdAt", c."updatedAt"
FROM "Canto" c;
DROP TABLE "Canto";
ALTER TABLE "new_Canto" RENAME TO "Canto";

-- ── DiasLiturgicos: troca `semanaId` por `semanaSlug` (backfill via SemanasLiturgicas)
CREATE TABLE "new_DiasLiturgicos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "tipo" TEXT,
    "nome" TEXT NOT NULL,
    "semanaSlug" TEXT,
    "diaSemana" INTEGER,
    "tempo" TEXT,
    "dataFixa" TEXT,
    "regra" TEXT,
    "ordemDestaque" INTEGER NOT NULL DEFAULT 0,
    "grau" TEXT,
    "cor" TEXT,
    "imagemUrl" TEXT
);
INSERT INTO "new_DiasLiturgicos" ("id", "slug", "tipo", "nome", "semanaSlug", "diaSemana", "tempo", "dataFixa", "regra", "ordemDestaque", "grau", "cor", "imagemUrl")
SELECT
    d."id", d."slug", d."tipo", d."nome",
    CASE
        WHEN d."semanaId" IS NULL THEN NULL
        ELSE (
            SELECT CASE
                    WHEN s."tempo" = 'natal' AND s."numero" = 2 THEN 'natal-depois-epifania'
                    WHEN s."tempo" = 'natal' THEN 'natal-antes-epifania'
                    ELSE replace(s."tempo", '_', '-') || '-' || s."numero"
                END
            FROM "SemanasLiturgicas" s
            WHERE s."id" = d."semanaId"
        )
    END,
    d."diaSemana", d."tempo", d."dataFixa", d."regra", d."ordemDestaque", d."grau", d."cor", d."imagemUrl"
FROM "DiasLiturgicos" d;
DROP TABLE "DiasLiturgicos";
ALTER TABLE "new_DiasLiturgicos" RENAME TO "DiasLiturgicos";
CREATE UNIQUE INDEX "DiasLiturgicos_slug_key" ON "DiasLiturgicos"("slug");

-- ── Remove as estruturas antigas ──────────────────────────────────────────────
DROP TABLE "CantoSemana";
DROP TABLE "SemanasLiturgicas";

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
