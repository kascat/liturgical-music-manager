-- AlterTable
ALTER TABLE "DiasLiturgicos" ADD COLUMN "identificador" TEXT;

-- CreateIndex
CREATE INDEX "DiasLiturgicos_identificador_idx" ON "DiasLiturgicos"("identificador");
