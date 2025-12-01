/**
 * Bulk Import Service - REBUILT FOR JSON
 * 
 * ARCHITECTURE:
 * 1. Parse Excel file on FRONTEND using XLSX
 * 2. Send parsed rows as JSON to Edge Function
 * 3. Edge Function processes JSON and inserts products
 * 
 * GUARANTEES:
 * • Excel parsing happens on client-side only
 * • Send JSON { rows: [...] } to backend
 * • Single response read (no double reads)
 * • No "body stream already read" errors
 * • Safe JSON parsing
 * • No FormData
 */

import { parseResponseOnce } from './responseParser.js';

/**
 * Parse Excel file on frontend
 * @param {File} file - The Excel file
 * @returns {Promise<Array>} Array of rows from Excel
 */
export const parseExcelFile = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const { read, utils } = await import('xlsx');
        const data = new Uint8Array(e.target.result);
        const workbook = read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        
        if (!sheet) {
          reject(new Error('ملف Excel فارغ'));
          return;
        }

        const rows = utils.sheet_to_json(sheet, { defval: '' });

        if (rows.length === 0) {
          reject(new Error('ملف Excel فارغ'));
          return;
        }

        // Extract columns for preview (client-side only)
        const previewRows = rows.map((row) => ({
          product_name: row.product_name || row['Product Name'] || '',
          price: row.price || row.Price || 0,
          quantity: row.quantity || row.Quantity || row.stock || row.Stock || 0,
          main_image: row.main_image || row['Main Image'] || row.image || row.Image || '',
          gallery: row.gallery || row.Gallery || '',
          subcategory: row.subcategory || row.Subcategory || row.category || row.Category || '',
        }));

        resolve(previewRows);
      } catch (error) {
        reject(
          new Error(`خطأ في قراءة ملف Excel: ${error.message}`)
        );
      }
    };

    reader.onerror = () => {
      reject(new Error('خطأ في قراءة الملف'));
    };

    reader.readAsArrayBuffer(file);
  });
};

/**
 * Import products to Supabase via Edge Function
 * 
 * PROCESS:
 * 1. Read Excel file and parse to JSON on frontend
 * 2. Extract product rows
 * 3. Send { rows: [...] } as JSON to Edge Function
 * 4. Edge Function validates and inserts products
 * 5. Parse response safely (single read)
 * 
 * @param {File} file - Excel file
 * @param {Function} onProgress - Progress callback (receives strings only)
 * @returns {Promise<Object>} Import result
 */
export const importProductsToSupabase = async (file, onProgress) => {
  try {
    // Validate inputs
    if (!file) {
      throw new Error('لم يتم اختيار ملف');
    }

    if (typeof onProgress !== 'function') {
      onProgress = () => {}; // Silent if no callback
    }

    onProgress('📄 جاري قراءة ملف Excel...');

    // === PARSE EXCEL ON FRONTEND ===
    const { read, utils } = await import('xlsx');
    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);
    const workbook = read(data, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    if (!sheet) {
      throw new Error('ملف Excel فارغ');
    }

    const excelRows = utils.sheet_to_json(sheet, { defval: '' });

    if (!excelRows || excelRows.length === 0) {
      throw new Error('ملف Excel فارغ أو لا يحتوي على بيانات');
    }

    onProgress(`✓ تم قراءة ${excelRows.length} صف من الملف`);
    onProgress('📤 جاري إرسال البيانات إلى الخادم...');

    // === PREPARE ROWS FOR JSON ===
    // Clean and normalize column names
    const rows = excelRows.map((row) => ({
      product_name: row.product_name || row['Product Name'] || '',
      price: row.price || row.Price || null,
      quantity: row.quantity || row.Quantity || row.stock || row.Stock || null,
      main_image: row.main_image || row['Main Image'] || row.image || row.Image || '',
      gallery: row.gallery || row.Gallery || '',
      subcategory: row.subcategory || row.Subcategory || row.category || row.Category || '',
    }));

    // === SEND JSON TO EDGE FUNCTION ===
    // Use fetch with Content-Type: application/json
    const response = await fetch(
      'https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/ai-add-product',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rows }),
      }
    );

    // === PARSE RESPONSE SAFELY ===
    // This function guarantees single read, no stream errors
    const result = await parseResponseOnce(response, onProgress);

    // === HANDLE RESULT ===
    if (!result.success) {
      // Error case
      return {
        success: false,
        error: result.error,
        message: '',
        inserted: 0,
        failed: 0,
        errors: [],
      };
    }

    // Success case
    onProgress(
      `✓ تم استيراد ${result.inserted} منتج بنجاح!`
    );

    // Log any row errors
    if (result.errors && result.errors.length > 0) {
      result.errors.forEach((err) => {
        onProgress(`⚠️ ${err}`);
      });
    }

    return {
      success: true,
      error: '',
      message: result.message || 'تم الاستيراد بنجاح',
      inserted: result.inserted,
      failed: result.failed,
      errors: result.errors,
    };
  } catch (error) {
    // Network or unexpected errors
    const errorMsg =
      error instanceof Error ? error.message : 'خطأ غير معروف';
    onProgress(`❌ خطأ: ${errorMsg}`);

    return {
      success: false,
      error: errorMsg,
      message: '',
      inserted: 0,
      failed: 0,
      errors: [],
    };
  }
};

export default {
  parseExcelFile,
  importProductsToSupabase,
};
