# Bulk Import Refactor: XLSX Parsing Moved to Frontend

## Overview
Excel file parsing (XLSX) has been moved from the Supabase Edge Function to the frontend, as Edge Functions cannot properly bundle SheetJS.

## Architecture Changes

### Previous Flow (❌ Old)
```
Frontend (InventoryPage)
    ↓ sends FormData with file
Edge Function (ai-add-product)
    ↓ tries to parse XLSX (fails/problematic)
    ↓ inserts to Supabase
```

### New Flow (✅ New)
```
Frontend (InventoryPage)
    ↓ parseExcelFile() - uses XLSX library
    ↓ converts to JSON rows
    ↓ sends JSON rows via fetch
Edge Function (ai-add-product)
    ↓ receives JSON rows
    ↓ generates AI descriptions
    ↓ maps categories
    ↓ creates slugs and barcodes
    ↓ bulk inserts to Supabase
```

## Files Modified

### 1. **code/src/lib/bulkImportService.js** (Updated)
**Changes:**
- `parseExcelFile()` - Now uses dynamic `import('xlsx')` to parse files on frontend
- `importProductsToSupabase()` - Now:
  - Calls `parseExcelFile()` to convert Excel to JSON rows
  - Sends JSON rows via `fetch()` with `Content-Type: application/json`
  - No longer sends FormData
  - Reports progress via `onProgress()` callback with Arabic messages

**Example:**
```javascript
const rows = await parseExcelFile(file); // Frontend parsing
const response = await fetch('/.../ai-add-product', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ rows })
});
```

### 2. **code/supabase/functions/ai-add-product/index.ts** (New)
**Created new Edge Function with:**

#### Bulk Import Handling (`action` not provided, `rows` array provided)
- Accepts JSON array of product rows
- For each row:
  - Validates required fields
  - Maps subcategory to main category using database lookup or AI
  - Generates English description via Gemini AI
  - Creates slug and barcode
  - Builds product object
- Bulk inserts all products to `products` table
- Returns: `{ success, inserted, failed, errors, message }`

#### Individual Product Generation (Backward Compatible)
- Handles `action: 'generateCompleteProduct'`
- Used by manual AI product generation in InventoryPage
- Generates complete product from description
- Returns: `{ success: true, data: productData }`

**Key Functions:**
- `processBulkImport()` - Main bulk import handler
- `findCategoryForSubcategory()` - Maps subcategories to categories
- `generateEnglishDescription()` - Creates English descriptions via Gemini
- `categorizeProductAI()` - AI fallback for category mapping
- `generateSlug()` - Creates URL-friendly slugs
- `generateCompleteProduct()` - Individual product generation

## Data Flow

### Request from Frontend
```json
{
  "rows": [
    {
      "product_name": "قناع العسل والحليب",
      "price": 89.99,
      "quantity": 50,
      "main_image": "https://example.com/image.jpg",
      "gallery": "https://...",
      "subcategory": "أقنعة وجه",
      "description_ar": "وصف اختياري"
    }
  ]
}
```

### Response from Edge Function
```json
{
  "success": true,
  "inserted": 50,
  "failed": 0,
  "errors": [],
  "message": "Successfully imported 50 products"
}
```

## Database Fields Created

For each imported product:
- `name` - Product name (AR)
- `name_en` - Product name (EN, same as name for now)
- `description` - Generated English description
- `description_ar` - Optional Arabic description from Excel
- `price` - Product price
- `discounted_price` - Always 0 for bulk imports
- `stock` - Quantity from Excel
- `category` - Mapped from subcategory
- `main_image_url` - Main image URL
- `image_1`, `image_2`, `image_3` - Gallery images split from comma-separated list
- `slug` - URL-friendly slug
- `url_name` - Same as slug
- `published` - Always `false` (draft mode)
- `barcode` - Generated unique barcode (format: `BULK-{timestamp}-{random}`)
- `is_featured` - Always `false`
- `is_popular` - Always `false`

## Benefits

✅ **Solves bundling issue** - XLSX no longer causes Supabase bundler problems
✅ **Better performance** - File parsing happens on user's machine (frontend)
✅ **Reduces payload** - Only JSON rows sent, not entire file
✅ **Better error handling** - Can validate before sending to server
✅ **Backward compatible** - Individual product generation still works
✅ **Scalable** - Can process hundreds of products efficiently
✅ **AI integration** - Gemini generates descriptions for each product

## Testing the Feature

### Excel File Format
Required columns (English names):
- `product_name` - Product name
- `price` - Price as number
- `quantity` - Stock quantity
- `main_image` - Image URL
- `subcategory` - Category name (AR)
- `description_ar` - (Optional) Arabic description
- `gallery` - (Optional) Comma-separated image URLs

### Example Workflow
1. Go to Inventory Page
2. Click "استيراد جماعي" (Bulk Import)
3. Select Excel file
4. Click "اختر ملف" (Select File)
5. Review preview in "معاينة البيانات" (Data Preview)
6. Click "استيراد المنتجات" (Import Products)
7. Monitor progress in LogConsole
8. View imported products in product list

## Error Handling

Edge Function catches and reports:
- Missing required fields
- Invalid data types
- Database insertion errors
- AI generation failures

Errors are logged with row numbers and specific field issues.

## Future Optimizations

Possible improvements:
1. Avoid re-parsing Excel on import (use previewData)
2. Add progress tracking for large imports
3. Implement batch size limits (process in chunks)
4. Add data validation tooltips in preview
5. Support more image formats and validation

## Troubleshooting

**Problem:** "Failed to parse Excel file"
- Solution: Ensure Excel has correct column names in English

**Problem:** "No valid products found"
- Solution: Check that required fields are filled (product_name, price, quantity, main_image, subcategory)

**Problem:** Edge Function timeout
- Solution: Reduce batch size or optimize AI prompts

**Problem:** Categories not mapped correctly
- Solution: Ensure subcategory names match database or use AI categorization
