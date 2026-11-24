-- A chave única antiga (tipo, ordem, variante) não distingue múltiplos itens `extra`
-- (ex.: Bênção do Fogo, Exulte, Introdução às Leituras na Vigília Pascal, todos
-- tipo=extra/ordem=0). O `slot` é o identificador semântico (e a chave de mesclagem em
-- runtime), então passa a compor a chave única.
--
-- A tabela é ESVAZIADA aqui de propósito: o conteúdo passa a ser reimportado do canônico
-- por `slug` (script `importar-dia-conteudo.ts`) e o dataset antigo (import por script) é
-- descartado — além de violar a nova chave. Idempotente.

-- DropIndex (nome antigo, se existir)
DROP INDEX IF EXISTS "DiaConteudo_diaSlug_ciclo_ferial_tipo_ordem_variante_key";

-- Esvazia o conteúdo antigo (será reimportado do canônico).
DELETE FROM "DiaConteudo";

-- CreateIndex (novo, por `slot`)
CREATE UNIQUE INDEX IF NOT EXISTS "DiaConteudo_diaSlug_ciclo_ferial_slot_variante_key" ON "DiaConteudo"("diaSlug", "ciclo", "ferial", "slot", "variante");
