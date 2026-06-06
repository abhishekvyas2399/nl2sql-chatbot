import { prisma } from '../utils/prisma.js';
import { extractTextFromPdf } from '../utils/pdf.js';
import { invoiceTextToJson } from '../utils/gemini.js';

function mapInvoice(inv) {
  return {
    invoiceNumber: String(inv.invoice_number ?? ''),
    invoiceDate: inv.invoice_date ? new Date(inv.invoice_date) : new Date(),
    buyerName: inv.buyer_name ?? null,
    buyerEmail: inv.buyer_email ?? null,
    buyerPhone: inv.buyer_phone ?? null,
    buyerGstin: inv.buyer_gstin ?? null,
    sellerName: inv.seller_name ?? null,
    sellerEmail: inv.seller_email ?? null,
    sellerPhone: inv.seller_phone ?? null,
    sellerGstin: inv.seller_gstin ?? null,
    invoiceTotal: inv.invoice_total != null ? Number(inv.invoice_total) : 0,
  };
}

function mapItem(it) {
  return {
    itemName: it.item_name ?? null,
    quantity: it.quantity != null ? Number(it.quantity) : null,
    unitPrice: it.unit_price != null ? Number(it.unit_price) : null,
    taxableAmount: it.taxable_amount != null ? Number(it.taxable_amount) : null,
  };
}

function mapItemGst(gst) {
  return {
    gstType: gst.gst_type ?? null,
    gstRate: gst.gst_rate != null ? Number(gst.gst_rate) : null,
    gstAmount: gst.gst_amount != null ? Number(gst.gst_amount) : null,
  };
}

/**
 * @param {{ invoice: object, item: object[], itemgst: object[][] }} record
 */
async function insertInvoiceRecord(record) {
  const { invoice: inv, item: items, itemgst: itemgstArrays } = record;

  return await prisma.$transaction(async (tx) => {
    const created = await tx.invoice.create({
      data: mapInvoice(inv),
    });
    const invoiceId = created.id;

    for (let i = 0; i < (items || []).length; i++) {
      const itemData = mapItem(items[i]);
      const createdItem = await tx.invoiceItem.create({
        data: { ...itemData, invoiceId },
      });
      const gstList =
        Array.isArray(itemgstArrays) && Array.isArray(itemgstArrays[i])
          ? itemgstArrays[i]
          : [];
      for (const gst of gstList) {
        await tx.itemGst.create({
          data: {
            ...mapItemGst(gst),
            invoiceItemId: createdItem.id,
          },
        });
      }
    }
    return created;
  });
}

/**
 * @param {Buffer} pdfBuffer
 * @returns {Promise<{ inserted: { id: number, invoiceNumber: string }[], message: string }>}
 */
export async function processPdfAndInsert(pdfBuffer) {
  const text = await extractTextFromPdf(pdfBuffer);
  if (!text.trim()) {
    throw new Error('No text could be extracted from the PDF');
  }

  const records = await invoiceTextToJson(text);
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('Gemini did not return a valid array of invoice records');
  }

  const inserted = [];
  for (const record of records) {
    if (!record.invoice || !record.item) continue;
    const created = await insertInvoiceRecord(record);
    inserted.push({ id: created.id, invoiceNumber: created.invoiceNumber });
  }

  return {
    message: `Inserted ${inserted.length} invoice(s)`,
    inserted,
  };
}
