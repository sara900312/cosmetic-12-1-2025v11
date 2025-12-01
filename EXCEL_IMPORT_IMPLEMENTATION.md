# AI-Powered Excel Column Mapping System

## Overview
Implemented an intelligent column auto-detection and mapping system for bulk product imports. The system automatically detects various Excel column names (Arabic & English) and maps them to NEOMART required fields.

## Key Features

### 1. **Automatic Column Detection**
- Supports multiple column name variations for each field
- Case-insensitive matching with whitespace normalization
- Handles both Arabic and English column names
- Extracts subcategories from hierarchical paths (e.g., "Beauty & Fragrance > Hair Care > Styling Tools" → "Styling Tools")

### 2. **Field Mapping Support**

#### product_name
Maps from: Product Name, Product Name (AR), Name, item, product, اسم المنتج, الاسم, product_name, item name, product title

#### quantity  
Maps from: quantityAvailable, quantity, stock, qty, min_sale_qty, available_qty, الكمية, quantity available, available quantity, in stock

#### main_image
Maps from: image, main_image, img, product_image, imageUrl, image url, main image, primary image, صورة, صورة المنتج

#### gallery
Maps from: gallery, images, imgs, extra_images, additional images, product images, صور, صور اضافية, معرض الصور

#### subcategory
Maps from: Name with hierarchy, category, subcategory, نوع, فئة, category name, sub category, product category, type

#### price
Maps from: price, cost, selling_price, iqd, سعر, price (iqd), selling price, unit price, base price

### 3. **Iraqi Dinar (IQD) Support**
- System uses IQD as the only currency
- Frontend displays "د.ع" (Iraqi Dinar abbreviation)
- Price field mappings include IQD-specific identifiers
- Never generates or assumes prices; uses only Excel values

## Architecture

### Frontend Components
1. **BulkImportCard** (`src/components/bulk-import/BulkImportCard.jsx`)
   - File upload interface
   - Visual feedback and styling

2. **PreviewTable** (`src/components/bulk-import/PreviewTable.jsx`)
   - Shows mapped data before import
   - Displays IQD currency symbol

3. **InventoryPage** (`src/pages/InventoryPage.jsx`)
   - Main page for inventory management
   - Handles file selection and import orchestration

### Services
1. **columnMappingService.js** (NEW)
   ```
   - autoDetectColumnMapping(rows)
   - mapRowToProduct(row, columnMapping)
   - processExcelRowsWithMapping(rows)
   - getMappingReport(rows)
   - extractSubcategoryFromHierarchy(hierarchyStr)
   ```

2. **bulkImportService.js** (UPDATED)
   ```
   - parseExcelFile(file) - Now uses column mapping
   - importProductsToSupabase(file, supabase, onProgress)
   - validateExcelRow(row, index) - Only requires product_name
   ```

### Edge Function
**ai-add-product/index.ts** (UPDATED)
- `processBulkImport()` - Handles bulk import with mapped data
- `generateEnglishDescription()` - Updated to prevent price generation
- `generateCompleteProduct()` - Updated for IQD, price defaults to 0
- Price handling: `price: Number(row.price) || 0`

## Data Flow

```
Excel File Upload
    ↓
[Frontend] parseExcelFile()
    ↓
XLSX library reads Excel
    ↓
[columnMappingService] autoDetectColumnMapping()
    ↓
detectsheader names and finds matching NEOMART fields
    ↓
[columnMappingService] processExcelRowsWithMapping()
    ↓
Maps each row to product format with field values
    ↓
Filter rows (only require product_name)
    ↓
[Frontend] sendto Edge Function via importProductsToSupabase()
    ↓
[Edge Function] processBulkImport()
    ↓
- Find category from subcategory
- Generate English description
- Create product object (price: Excel value or 0)
- Generate barcode
- Insert to database
    ↓
Return results with success count and errors
```

## Critical Rules

### Price Handling
- **NEVER** generate, assume, or suggest prices
- **ONLY** use values from the Excel file
- Default to 0 if no price column exists
- Price value taken directly: `Number(row.price) || 0`

### Currency
- **ONLY** use Iraqi Dinar (IQD)
- **DO NOT** use SAR (Saudi Riyal) or any other currency
- Display format: "د.ع" in the UI

### Required Fields
- **product_name** - REQUIRED (minimum field needed)
- All other fields are optional and can be null/0

## Usage Example

Excel file with columns:
```
| Product Name (AR) | سعر | الكمية | صورة المنتج | نوع |
| --- | --- | --- | --- | --- |
| منتج جمالي | 15000 | 10 | https://example.com/img.jpg | Hair Care |
```

System will map to:
```json
{
  "product_name": "منتج جمالي",
  "price": 15000,
  "quantity": 10,
  "main_image": "https://example.com/img.jpg",
  "gallery": null,
  "subcategory": "Hair Care"
}
```

## Testing the Implementation

1. Go to Inventory Page → استيراد جماعي (Bulk Import)
2. Select an Excel file with various column names
3. Preview shows mapped data with IQD currency
4. Click Import to send to Edge Function
5. Monitor logs for success/failures

## Files Changed

- ✅ `code/src/lib/columnMappingService.js` (NEW)
- ✅ `code/src/lib/bulkImportService.js` (UPDATED)
- ✅ `code/supabase/functions/ai-add-product/index.ts` (UPDATED)
- ✅ `code/src/components/bulk-import/PreviewTable.jsx` (UPDATED - IQD symbol)

## Notes

- Column mapping is case-insensitive and whitespace-tolerant
- Arabic/English column names are fully supported
- Hierarchical categories are automatically extracted
- Empty cells default to null/0 as appropriate
- All products must have a product_name (minimum requirement)
