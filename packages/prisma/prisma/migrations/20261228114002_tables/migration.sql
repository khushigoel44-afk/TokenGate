/*
  Warnings:

  - The primary key for the `Tenant` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "Tenant" DROP CONSTRAINT "Tenant_pkey",
ALTER COLUMN "tid" DROP DEFAULT,
ALTER COLUMN "tid" SET DATA TYPE TEXT,
ALTER COLUMN "monthlyBudget" SET DEFAULT 100.000000,
ALTER COLUMN "alertThreshold" SET DEFAULT 80.000000,
ADD CONSTRAINT "Tenant_pkey" PRIMARY KEY ("tid");
DROP SEQUENCE "Tenant_tid_seq";

-- CreateTable
CREATE TABLE "ApiKey" (
    "aid" TEXT NOT NULL,
    "keyhash" TEXT NOT NULL,
    "tenantid" TEXT NOT NULL,
    "label" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "ApiKey_pkey" PRIMARY KEY ("aid")
);

-- CreateTable
CREATE TABLE "RoutingPolicy" (
    "rid" TEXT NOT NULL,
    "tenantid" TEXT NOT NULL,
    "apikeyid" TEXT NOT NULL,
    "simple_model" TEXT NOT NULL,
    "complex_model" TEXT NOT NULL,
    "fallback_model" TEXT NOT NULL,
    "maxtoken" INTEGER NOT NULL DEFAULT 1024,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "RoutingPolicy_pkey" PRIMARY KEY ("rid")
);

-- CreateTable
CREATE TABLE "UsageLedger" (
    "uid" TEXT NOT NULL,
    "tenantid" TEXT NOT NULL,
    "apikeyid" TEXT NOT NULL,
    "routingid" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "prompttoken" INTEGER NOT NULL,
    "completiontoken" INTEGER NOT NULL,
    "actualcost" DECIMAL(12,6) NOT NULL,
    "savedcost" DECIMAL(12,6) NOT NULL,
    "cacheHit" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UsageLedger_pkey" PRIMARY KEY ("uid")
);

-- CreateIndex
CREATE UNIQUE INDEX "ApiKey_keyhash_key" ON "ApiKey"("keyhash");

-- CreateIndex
CREATE INDEX "ApiKey_tenantid_idx" ON "ApiKey"("tenantid");

-- CreateIndex
CREATE INDEX "RoutingPolicy_tenantid_idx" ON "RoutingPolicy"("tenantid");

-- CreateIndex
CREATE INDEX "RoutingPolicy_apikeyid_idx" ON "RoutingPolicy"("apikeyid");

-- CreateIndex
CREATE INDEX "UsageLedger_tenantid_createdAt_idx" ON "UsageLedger"("tenantid", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "UsageLedger_apikeyid_createdAt_idx" ON "UsageLedger"("apikeyid", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "UsageLedger_routingid_createdAt_idx" ON "UsageLedger"("routingid", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "ApiKey" ADD CONSTRAINT "ApiKey_tenantid_fkey" FOREIGN KEY ("tenantid") REFERENCES "Tenant"("tid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoutingPolicy" ADD CONSTRAINT "RoutingPolicy_tenantid_fkey" FOREIGN KEY ("tenantid") REFERENCES "Tenant"("tid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoutingPolicy" ADD CONSTRAINT "RoutingPolicy_apikeyid_fkey" FOREIGN KEY ("apikeyid") REFERENCES "ApiKey"("aid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsageLedger" ADD CONSTRAINT "UsageLedger_tenantid_fkey" FOREIGN KEY ("tenantid") REFERENCES "Tenant"("tid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsageLedger" ADD CONSTRAINT "UsageLedger_apikeyid_fkey" FOREIGN KEY ("apikeyid") REFERENCES "ApiKey"("aid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsageLedger" ADD CONSTRAINT "UsageLedger_routingid_fkey" FOREIGN KEY ("routingid") REFERENCES "RoutingPolicy"("rid") ON DELETE RESTRICT ON UPDATE CASCADE;
