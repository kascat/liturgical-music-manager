-- Fase 1 do Módulo de Liturgia (ver docs/liturgia/arquitetura-conteudo-liturgico.md §2).
-- 1) `uso` no DiaConteudo (marcação ad libitum etc.).
-- 2) `categorias` em DiasLiturgicos (array JSON de slugs de Comuns; aplica-se ao dia).
-- 3) Chave única passa a incluir `ordem` (discriminador de opção; ex.: as 7 Antífonas
--    Eucarísticas Gerais do comum-geral-tempo-comum). Idempotente.

-- AlterTable
ALTER TABLE "DiaConteudo" ADD COLUMN "uso" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "DiasLiturgicos" ADD COLUMN "categorias" TEXT NOT NULL DEFAULT '[]';

-- DropIndex (chave antiga, se existir)
DROP INDEX IF EXISTS "DiaConteudo_diaSlug_ciclo_ferial_slot_variante_key";

-- CreateIndex (nova chave, com `ordem`)
CREATE UNIQUE INDEX IF NOT EXISTS "DiaConteudo_diaSlug_ciclo_ferial_slot_variante_ordem_key" ON "DiaConteudo"("diaSlug", "ciclo", "ferial", "slot", "variante", "ordem");
