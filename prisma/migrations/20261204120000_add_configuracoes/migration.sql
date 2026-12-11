-- CreateTable
CREATE TABLE "Configuracao" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "exibirLiturgiaDia" BOOLEAN NOT NULL DEFAULT true,
    "driveUrl" TEXT,
    "driveEmail" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- Seed do registro único de configurações (id = 1)
INSERT INTO "Configuracao" ("id", "exibirLiturgiaDia", "driveUrl", "driveEmail", "createdAt", "updatedAt")
VALUES (1, true, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
