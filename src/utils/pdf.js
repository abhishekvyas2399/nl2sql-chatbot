import pdfParse from "@cedrugs/pdf-parse"

/**
 * @param {Buffer} buffer
 * @returns {Promise<string>}
 */
export async function extractTextFromPdf(buffer) {
  const data = await pdfParse(buffer);
  return data.text || '';
}
