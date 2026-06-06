-- CreateTable
CREATE TABLE "invoices" (
    "id" SERIAL NOT NULL,
    "invoice_number" VARCHAR(50) NOT NULL,
    "invoice_date" DATE NOT NULL,
    "buyer_name" VARCHAR(255),
    "buyer_email" VARCHAR(255),
    "buyer_phone" VARCHAR(20),
    "buyer_gstin" VARCHAR(15),
    "seller_name" VARCHAR(255),
    "seller_email" VARCHAR(255),
    "seller_phone" VARCHAR(20),
    "seller_gstin" VARCHAR(15),
    "invoice_total" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_items" (
    "id" SERIAL NOT NULL,
    "invoice_id" INTEGER NOT NULL,
    "item_name" VARCHAR(255),
    "quantity" DECIMAL(10,2),
    "unit_price" DECIMAL(10,2),
    "taxable_amount" DECIMAL(12,2),

    CONSTRAINT "invoice_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_gst" (
    "id" SERIAL NOT NULL,
    "invoice_item_id" INTEGER NOT NULL,
    "gst_type" VARCHAR(10),
    "gst_rate" DECIMAL(5,2),
    "gst_amount" DECIMAL(12,2),

    CONSTRAINT "item_gst_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "invoices_invoice_number_key" ON "invoices"("invoice_number");

-- AddForeignKey
ALTER TABLE "invoice_items" ADD CONSTRAINT "invoice_items_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_gst" ADD CONSTRAINT "item_gst_invoice_item_id_fkey" FOREIGN KEY ("invoice_item_id") REFERENCES "invoice_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
