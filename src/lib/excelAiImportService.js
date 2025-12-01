/**
 * Excel AI Import Service
 * 
 * Frontend-only file upload to Supabase Edge Functions
 * No XLSX library - parsing happens server-side
 * 
 * Flow:
 * 1. uploadExcelFile(file) → sends to /excel-import edge function
 * 2. Edge function parses Excel and returns rows
 * 3. processExcelRowsWithAI(rows) → sends to /ai-add-product for AI enhancement
 * 4. insertProductsToDatabase() → inserts into Supabase
 */

/**
 * Upload Excel file to server for parsing
 * @param {File} file - The Excel file (.xlsx or .xls)
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Array>} Array of parsed rows from Excel
 */
export const uploadExcelFile = async (file, onProgress) => {
  try {
    if (!file) {
      throw new Error('لم يتم اختيار ملف');
    }

    if (onProgress) {
      onProgress(`📤 جاري رفع الملف: ${file.name}...`, 'loading');
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(
      'https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/excel-import',
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `خطأ من الخادم: ${response.statusText}`);
    }

    const result = await response.json();

    if (!result.rows || !Array.isArray(result.rows)) {
      throw new Error('البيانات المرجعة من الخادم غير صحيحة');
    }

    if (result.rows.length === 0) {
      throw new Error('الملف فارغ أو لا يحتوي على بيانات');
    }

    if (onProgress) {
      onProgress(`✓ تم رفع وقراءة ${result.rows.length} صف من الملف`, 'success');
    }

    return result.rows;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'خطأ في رفع الملف';
    if (onProgress) {
      onProgress(`❌ خطأ: ${errorMsg}`, 'error');
    }
    throw error;
  }
};

/**
 * Process products with AI for enhancement
 * @param {Array} rows - Raw rows from Excel
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Array>} Processed rows with AI enhancements
 */
export const processExcelRowsWithAI = async (rows, onProgress) => {
  try {
    if (!rows || rows.length === 0) {
      throw new Error('لا توجد بيانات للمعالجة');
    }

    if (onProgress) {
      onProgress('🤖 جاري معالجة البيانات بالذكاء الاصطناعي...', 'loading');
    }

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

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `خطأ من الخادم: ${response.statusText}`);
    }

    const result = await response.json();

    if (!result.success && result.error) {
      throw new Error(result.error);
    }

    if (onProgress) {
      onProgress(`✓ تمت معالجة ${rows.length} منتج بنجاح بالذكاء الاصطناعي`, 'success');
    }

    return result.rows || result.data || rows;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'خطأ في معالجة البيانات';
    if (onProgress) {
      onProgress(`❌ خطأ: ${errorMsg}`, 'error');
    }
    throw error;
  }
};

/**
 * Insert processed products into Supabase
 * @param {Object} supabase - Supabase client
 * @param {Array} processedRows - Rows processed by AI
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object>} Insertion result
 */
export const insertProductsToDatabase = async (supabase, processedRows, onProgress) => {
  try {
    if (!processedRows || processedRows.length === 0) {
      throw new Error('لا توجد منتجات للإدراج');
    }

    if (onProgress) {
      onProgress(`💾 جاري إدراج ${processedRows.length} منتج في قاعدة البيانات...`, 'loading');
    }

    const productsToInsert = processedRows.map((row) => {
      const nameEn = row.name_en || row.product_name || 'Product';
      const nameAr = row.name_ar || nameEn;

      const slug = nameEn
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 100);

      return {
        name: nameAr,
        name_en: nameEn,
        description: row.description_ar || '',
        description_en: row.description_en || '',
        price: parseFloat(row.cleaned_price || row.price || 0),
        stock: Math.floor(parseFloat(row.cleaned_quantity || row.quantity || 0)),
        main_image_url: row.cleaned_main_image || row.main_image || '',
        images: (row.cleaned_gallery || []).join(','),
        published: false,
        category: row.cleaned_subcategory || row.subcategory || row.category || 'uncategorized',
        slug: slug || 'product',
        barcode: `BAR${Date.now()}${Math.random().toString(36).substr(2, 5)}`,
      };
    });

    const { data, error } = await supabase
      .from('products')
      .insert(productsToInsert);

    if (error) {
      throw new Error(error.message || 'خطأ في إدراج المنتجات');
    }

    if (onProgress) {
      onProgress(`✓ تم إدراج ${productsToInsert.length} منتج بنجاح!`, 'success');
    }

    return {
      success: true,
      inserted: productsToInsert.length,
      message: `تم استيراد ${productsToInsert.length} منتج بنجاح`,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'خطأ في الإدراج';
    if (onProgress) {
      onProgress(`❌ خطأ: ${errorMsg}`, 'error');
    }
    throw error;
  }
};

/**
 * Complete import workflow: Upload -> Process -> Insert
 * @param {File} file - Excel file
 * @param {Object} supabase - Supabase client
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object>} Complete result
 */
export const completeExcelAiImport = async (file, supabase, onProgress) => {
  try {
    const rows = await uploadExcelFile(file, onProgress);
    const processedRows = await processExcelRowsWithAI(rows, onProgress);
    const insertResult = await insertProductsToDatabase(supabase, processedRows, onProgress);

    return insertResult;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'خطأ غير متوقع';
    if (onProgress) {
      onProgress(`❌ فشل الاستيراد: ${errorMsg}`, 'error');
    }

    return {
      success: false,
      error: errorMsg,
      message: '',
      inserted: 0,
    };
  }
};

export default {
  uploadExcelFile,
  processExcelRowsWithAI,
  insertProductsToDatabase,
  completeExcelAiImport,
};
