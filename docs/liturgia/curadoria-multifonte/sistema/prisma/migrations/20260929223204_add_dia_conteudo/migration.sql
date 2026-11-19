-- CreateTable
CREATE TABLE "DiaConteudo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "diaId" INTEGER NOT NULL,
    "diaSlug" TEXT NOT NULL,
    "ciclo" TEXT NOT NULL DEFAULT '*',
    "ferial" TEXT NOT NULL DEFAULT '*',
    "tipo" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "variante" TEXT NOT NULL DEFAULT '',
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

-- CreateIndex
CREATE INDEX "DiaConteudo_diaId_idx" ON "DiaConteudo"("diaId");

-- CreateIndex
CREATE INDEX "DiaConteudo_diaSlug_idx" ON "DiaConteudo"("diaSlug");

-- CreateIndex
CREATE UNIQUE INDEX "DiaConteudo_diaSlug_ciclo_ferial_tipo_ordem_variante_key" ON "DiaConteudo"("diaSlug", "ciclo", "ferial", "tipo", "ordem", "variante");
