-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SemanasLiturgicas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "numero" INTEGER,
    "tempo" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "DiasLiturgicos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "semanaId" INTEGER,
    "diaSemana" INTEGER,
    "tempo" TEXT,
    "dataFixa" TEXT,
    "ordemDestaque" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "DiasLiturgicos_semanaId_fkey" FOREIGN KEY ("semanaId") REFERENCES "SemanasLiturgicas" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Canto" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "artistas" TEXT NOT NULL DEFAULT '[]',
    "cifra" TEXT,
    "fonteBiblica" TEXT,
    "rascunho" BOOLEAN NOT NULL DEFAULT false,
    "anos" TEXT NOT NULL DEFAULT '[]',
    "tempos" TEXT NOT NULL DEFAULT '[]',
    "momentos" TEXT NOT NULL DEFAULT '[]',
    "genericoTempos" TEXT NOT NULL DEFAULT '[]',
    "observacoes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Link" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cantoId" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descricao" TEXT,
    CONSTRAINT "Link_cantoId_fkey" FOREIGN KEY ("cantoId") REFERENCES "Canto" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CantoDia" (
    "cantoId" INTEGER NOT NULL,
    "diaId" INTEGER NOT NULL,
    PRIMARY KEY ("cantoId", "diaId"),
    CONSTRAINT "CantoDia_cantoId_fkey" FOREIGN KEY ("cantoId") REFERENCES "Canto" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CantoDia_diaId_fkey" FOREIGN KEY ("diaId") REFERENCES "DiasLiturgicos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CantoSemana" (
    "cantoId" INTEGER NOT NULL,
    "semanaId" INTEGER NOT NULL,
    PRIMARY KEY ("cantoId", "semanaId"),
    CONSTRAINT "CantoSemana_cantoId_fkey" FOREIGN KEY ("cantoId") REFERENCES "Canto" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CantoSemana_semanaId_fkey" FOREIGN KEY ("semanaId") REFERENCES "SemanasLiturgicas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Calendario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "data" TEXT NOT NULL,
    "ano" INTEGER NOT NULL,
    "diaLiturgicoId" INTEGER NOT NULL,
    CONSTRAINT "Calendario_diaLiturgicoId_fkey" FOREIGN KEY ("diaLiturgicoId") REFERENCES "DiasLiturgicos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Calendario_data_diaLiturgicoId_key" ON "Calendario"("data", "diaLiturgicoId");

-- CreateIndex
CREATE INDEX "Calendario_ano_idx" ON "Calendario"("ano");

-- CreateIndex
CREATE INDEX "Calendario_data_idx" ON "Calendario"("data");
