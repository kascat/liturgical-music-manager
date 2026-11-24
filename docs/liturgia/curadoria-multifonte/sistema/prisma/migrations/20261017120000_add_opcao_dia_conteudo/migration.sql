-- Campo `opcao`: índice da opção alternativa dentro do mesmo `slot`+`ordem`+`variante`.
-- A `ordem` passa a ser exclusivamente o ordinal litúrgico (nº da leitura; 0 nas antífonas);
-- as alternativas ("opção 2"…) ficam em `opcao` (0 = principal). Chave inclui `opcao`.
-- Idempotente.

-- AlterTable
ALTER TABLE "DiaConteudo" ADD COLUMN "opcao" INTEGER NOT NULL DEFAULT 0;

-- DropIndex (chave antiga, se existir)
DROP INDEX IF EXISTS "DiaConteudo_diaSlug_ciclo_ferial_slot_variante_ordem_key";

-- CreateIndex (nova chave, com `opcao`)
CREATE UNIQUE INDEX IF NOT EXISTS "DiaConteudo_diaSlug_ciclo_ferial_slot_variante_ordem_opcao_key" ON "DiaConteudo"("diaSlug", "ciclo", "ferial", "slot", "variante", "ordem", "opcao");
