-- CreateTable
CREATE TABLE "Tenant" (
    "tid" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "monthlyBudget" DECIMAL(12,6) NOT NULL DEFAULT 0.000000,
    "alertThreshold" DECIMAL(12,6) NOT NULL DEFAULT 100.000000,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tenant_pkey" PRIMARY KEY ("tid")
);

-- CreateIndex
CREATE UNIQUE INDEX "Tenant_name_key" ON "Tenant"("name");
