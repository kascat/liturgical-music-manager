-- Liturgia: conteúdo por dia + Comuns (dias sintéticos) + vínculo canto↔conteúdo.
-- Aditiva: não altera nem remove dados existentes.

ALTER TABLE "DiasLiturgicos" ADD COLUMN "categorias" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE "DiasLiturgicos" ADD COLUMN "nomeLiturgicoCurto" TEXT;

CREATE TABLE "DiaConteudo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "diaId" INTEGER NOT NULL,
    "diaSlug" TEXT NOT NULL,
    "slot" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "opcao" INTEGER NOT NULL DEFAULT 0,
    "variante" TEXT NOT NULL DEFAULT '',
    "uso" TEXT NOT NULL DEFAULT '',
    "forma" TEXT NOT NULL DEFAULT '',
    "contextoTempo" TEXT NOT NULL DEFAULT '',
    "ciclo" TEXT NOT NULL DEFAULT '*',
    "ferial" TEXT NOT NULL DEFAULT '*',
    "referencia" TEXT,
    "titulo" TEXT,
    "refrao" TEXT,
    "texto" TEXT,
    "textoLatim" TEXT,
    "fonte" TEXT,
    "fonteId" TEXT,
    "observacao" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DiaConteudo_diaId_fkey" FOREIGN KEY ("diaId") REFERENCES "DiasLiturgicos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "DiaConteudo_diaSlug_ciclo_ferial_slot_variante_ordem_opcao_forma_contextoTempo_key"
    ON "DiaConteudo"("diaSlug", "ciclo", "ferial", "slot", "variante", "ordem", "opcao", "forma", "contextoTempo");
CREATE INDEX "DiaConteudo_diaId_idx" ON "DiaConteudo"("diaId");
CREATE INDEX "DiaConteudo_diaSlug_idx" ON "DiaConteudo"("diaSlug");

CREATE TABLE "CantoConteudo" (
    "cantoId" INTEGER NOT NULL,
    "diaConteudoId" INTEGER NOT NULL,
    "observacao" TEXT,
    PRIMARY KEY ("cantoId", "diaConteudoId"),
    CONSTRAINT "CantoConteudo_cantoId_fkey" FOREIGN KEY ("cantoId") REFERENCES "Canto" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CantoConteudo_diaConteudoId_fkey" FOREIGN KEY ("diaConteudoId") REFERENCES "DiaConteudo" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
