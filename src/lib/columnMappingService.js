/**
 * Column Mapping Service
 * Auto-detects and maps various Excel column names to NEOMART required fields
 */

// Define field mappings with multiple possible headers (Arabic & English)
const FIELD_MAPPINGS = {
  product_name: [
    "product name",
    "product name (ar)",
    "name",
    "item",
    "product",
    "اسم المنتج",
    "الاسم",
    "product_name",
    "item name",
    "product title",
  ],
  quantity: [
    "quantityavailable",
    "quantity",
    "stock",
    "qty",
    "min_sale_qty",
    "available_qty",
    "الكمية",
    "quantity available",
    "available quantity",
    "in stock",
  ],
  main_image: [
    "image",
    "main_image",
    "img",
    "product_image",
    "imageurl",
    "image url",
    "main image",
    "primary image",
    "صورة",
    "صورة المنتج",
  ],
  gallery: [
    "gallery",
    "images",
    "imgs",
    "extra_images",
    "additional images",
    "product images",
    "صور",
    "صور اضافية",
    "معرض الصور",
  ],
  subcategory: [
    "name with hierarchy",
    "category",
    "subcategory",
    "نوع",
    "فئة",
    "category name",
    "sub category",
    "product category",
    "type",
  ],
  price: [
    "price",
    "cost",
    "selling_price",
    "iqd",
    "سعر",
    "price (iqd)",
    "selling price",
    "unit price",
    "base price",
  ],
};

/**
 * Normalize header text for comparison
 * @param {string} header - Raw header text
 * @returns {string} Normalized header
 */
function normalizeHeader(header) {
  if (!header) return "";
  return header
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "")
    .replace(/[^\w\u0600-\u06FF]/g, "");
}

/**
 * Find matching field for a given header
 * @param {string} header - Excel column header
 * @returns {string|null} Matched field name or null
 */
function findMatchingField(header) {
  const normalized = normalizeHeader(header);

  for (const [field, possibleHeaders] of Object.entries(FIELD_MAPPINGS)) {
    for (const possible of possibleHeaders) {
      if (normalizeHeader(possible) === normalized) {
        return field;
      }
    }
  }

  return null;
}

/**
 * Extract subcategory from hierarchical string
 * Example: "Beauty & Fragrance > Hair Care > Styling Tools" → "Styling Tools"
 * @param {string} hierarchyStr - Hierarchical category string
 * @returns {string} Extracted subcategory
 */
function extractSubcategoryFromHierarchy(hierarchyStr) {
  if (!hierarchyStr) return "";

  // Try different separators
  const separators = [">", ">>", "|", "/", "\\"];
  let parts = [hierarchyStr];

  for (const sep of separators) {
    if (hierarchyStr.includes(sep)) {
      parts = hierarchyStr.split(sep);
      break;
    }
  }

  // Return the last part (most specific subcategory)
  return parts[parts.length - 1]?.trim() || hierarchyStr.trim();
}

/**
 * Auto-detect column mappings from Excel headers
 * @param {Array<Object>} rows - Parsed Excel rows with original column names
 * @returns {Object} Mapping of NEOMART fields to source column names
 */
export function autoDetectColumnMapping(rows) {
  if (!rows || rows.length === 0) {
    return {};
  }

  // Get all unique column names from the first row
  const firstRow = rows[0];
  const allHeaders = Object.keys(firstRow);

  // Create mapping
  const columnMapping = {};
  const mappedHeaders = new Set();

  // First pass: find exact matches
  for (const header of allHeaders) {
    const field = findMatchingField(header);
    if (field && !mappedHeaders.has(field)) {
      columnMapping[field] = header;
      mappedHeaders.add(field);
    }
  }

  return columnMapping;
}

/**
 * Map and transform a single row based on detected column mapping
 * @param {Object} row - Original row from Excel
 * @param {Object} columnMapping - Mapping of fields to source columns
 * @returns {Object} Transformed row with NEOMART fields
 */
export function mapRowToProduct(row, columnMapping) {
  const mapped = {
    product_name: null,
    price: 0,
    quantity: 0,
    main_image: null,
    gallery: null,
    subcategory: null,
  };

  // Map product_name
  if (columnMapping.product_name) {
    const value = row[columnMapping.product_name];
    mapped.product_name = value ? String(value).trim() : null;
  }

  // Map price
  if (columnMapping.price) {
    const value = row[columnMapping.price];
    if (value !== null && value !== undefined && value !== "") {
      const parsed = parseFloat(value);
      mapped.price = isNaN(parsed) ? 0 : parsed;
    } else {
      mapped.price = 0;
    }
  }

  // Map quantity
  if (columnMapping.quantity) {
    const value = row[columnMapping.quantity];
    if (value !== null && value !== undefined && value !== "") {
      const parsed = parseInt(value, 10);
      mapped.quantity = isNaN(parsed) ? 0 : parsed;
    } else {
      mapped.quantity = 0;
    }
  }

  // Map main_image
  if (columnMapping.main_image) {
    const value = row[columnMapping.main_image];
    mapped.main_image = value ? String(value).trim() : null;
  }

  // Map gallery
  if (columnMapping.gallery) {
    const value = row[columnMapping.gallery];
    mapped.gallery = value ? String(value).trim() : null;
  }

  // Map subcategory with hierarchy extraction
  if (columnMapping.subcategory) {
    const value = row[columnMapping.subcategory];
    if (value) {
      const extracted = extractSubcategoryFromHierarchy(String(value));
      mapped.subcategory = extracted || null;
    }
  }

  return mapped;
}

/**
 * Process all Excel rows with auto-detected column mapping
 * @param {Array<Object>} rows - Parsed Excel rows
 * @returns {Array<Object>} Array of mapped products
 */
export function processExcelRowsWithMapping(rows) {
  if (!rows || rows.length === 0) {
    return [];
  }

  // Auto-detect column mapping
  const columnMapping = autoDetectColumnMapping(rows);

  // Map each row to product format
  const mappedProducts = rows.map((row) => mapRowToProduct(row, columnMapping));

  return mappedProducts;
}

/**
 * Get mapping report for debugging
 * @param {Array<Object>} rows - Parsed Excel rows
 * @returns {Object} Detailed mapping report
 */
export function getMappingReport(rows) {
  if (!rows || rows.length === 0) {
    return {
      detected: {},
      undetected: [],
      totalRows: 0,
    };
  }

  const firstRow = rows[0];
  const allHeaders = Object.keys(firstRow);
  const columnMapping = autoDetectColumnMapping(rows);

  const unmappedHeaders = allHeaders.filter(
    (h) => !Object.values(columnMapping).includes(h)
  );

  return {
    detected: columnMapping,
    undetected: unmappedHeaders,
    totalRows: rows.length,
    firstRowSample: firstRow,
  };
}

export default {
  autoDetectColumnMapping,
  mapRowToProduct,
  processExcelRowsWithMapping,
  getMappingReport,
};
