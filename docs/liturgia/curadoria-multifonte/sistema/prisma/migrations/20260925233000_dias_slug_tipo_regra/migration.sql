-- Fase 1 da normalização dos dias litúrgicos:
-- adiciona `slug` (chave estável), `tipo` (fixo|movel|estrutural) e `regra` (documentação).
-- `identificador` é mantido nesta fase para permitir a reconciliação dos dados legados
-- (a remoção acontece na migration seguinte, após o backfill do `slug`).

ALTER TABLE "DiasLiturgicos" ADD COLUMN "slug" TEXT;
ALTER TABLE "DiasLiturgicos" ADD COLUMN "tipo" TEXT;
ALTER TABLE "DiasLiturgicos" ADD COLUMN "regra" TEXT;

CREATE UNIQUE INDEX "DiasLiturgicos_slug_key" ON "DiasLiturgicos"("slug");
