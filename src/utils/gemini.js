import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/index.js';

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

const INVOICE_SYSTEM_PROMPT = `You are a strict data extractor. Extract invoice data from the given text and return ONLY a valid JSON array, no other text or markdown.

Schema to follow exactly (field names must match):
- invoice: object with keys: invoice_number (string), invoice_date (YYYY-MM-DD), buyer_name, buyer_email, buyer_phone, buyer_gstin, seller_name, seller_email, seller_phone, seller_gstin, invoice_total (number).
- item: array of objects with keys: item_name, quantity (number), unit_price (number), taxable_amount (number).
- itemgst: array of arrays. itemgst[i] is the list of GST entries for item[i]. Each GST object: gst_type (string), gst_rate (number), gst_amount (number).

Return a JSON array of records. Each record has exactly: "invoice", "item", "itemgst".
Example (one record):
[
  {
    "invoice": { "invoice_number": "INV-001", "invoice_date": "2024-01-15", "buyer_name": "...", "buyer_email": null, "buyer_phone": null, "buyer_gstin": null, "seller_name": "...", "seller_email": null, "seller_phone": null, "seller_gstin": null, "invoice_total": 1180.00 },
    "item": [ { "item_name": "Product A", "quantity": 2, "unit_price": 500, "taxable_amount": 1000 } ],
    "itemgst": [ [ { "gst_type": "CGST", "gst_rate": 9, "gst_amount": 90 }, { "gst_type": "SGST", "gst_rate": 9, "gst_amount": 90 } ] ]
  }
]
If multiple invoices in text, return multiple records. If one invoice, return array with one element.`;

const SQL_SYSTEM_PROMPT = `You are a SQL expert. Given a natural language question about invoices, return ONLY a single PostgreSQL SELECT statement. No explanation, no markdown, no backticks.

Database schema:
- invoices: id, invoice_number, invoice_date, buyer_name, buyer_email, buyer_phone, buyer_gstin, seller_name, seller_email, seller_phone, seller_gstin, invoice_total, created_at
- invoice_items: id, invoice_id, item_name, quantity, unit_price, taxable_amount
- item_gst: id, invoice_item_id, gst_type, gst_rate, gst_amount

Table names are: invoices, invoice_items, item_gst.
Return ONLY the SELECT query, nothing else.`;

/**
 * @param {string} invoiceText
 * @returns {Promise<Array<{ invoice: object, item: object[], itemgst: object[][] }>>}
 */
export async function invoiceTextToJson(invoiceText) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const result = await model.generateContent([
    { text: INVOICE_SYSTEM_PROMPT },
    { text: `Extract invoice data from:\n\n${invoiceText}` },
  ]);
  const response = result.response;
  const text = response.text();
  const cleaned = text.replace(/^```json?\s*|\s*```$/g, '').trim();
  return JSON.parse(cleaned);
}

/**
 * @param {string} naturalLanguageQuery
 * @returns {Promise<string>} SQL SELECT statement
 */
export async function queryToSql(naturalLanguageQuery) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const result = await model.generateContent([
    { text: SQL_SYSTEM_PROMPT },
    { text: naturalLanguageQuery },
  ]);
  const text = result.response.text().trim();
  return text.replace(/^```sql?\s*|\s*```$/g, '').trim();
}
