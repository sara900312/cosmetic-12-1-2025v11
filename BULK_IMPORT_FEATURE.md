# Bulk Import Feature Documentation

## Overview

The Bulk Import feature allows administrators and assistants to import multiple products at once using Excel files (.xlsx or .xls). This significantly speeds up the product management workflow.

## Features

✨ **Core Capabilities:**
- Upload Excel files with product data
- Real-time preview of parsed data with pagination (50 rows per page)
- Automatic AI-powered description generation
- Automatic category mapping from database
- Bulk insertion with draft status (published=false)
- Real-time operation logs and progress tracking
- Premium UI with Purple (#6A00FF) and Gold (#FFD460) theme

## File Structure

```
code/
├── src/
│   ├── components/
│   │   └── bulk-import/
│   │       ├── BulkImportCard.jsx      # File upload UI component
│   │       ├── PreviewTable.jsx        # Data preview table with pagination
│   │       ├── LogConsole.jsx          # Operation logs display
│   │       └── ExcelTemplateGuide.jsx  # Format guide and instructions
│   ├── lib/
│   │   └── bulkImportService.js        # Service for Excel parsing and API calls
│   └── pages/
│       └── InventoryPage.jsx           # Integrated inventory management page
└── package.json                        # Updated with xlsx dependency
```

## Excel File Format Requirements

### Required Columns

| Column Name | Type | Description | Example |
|-------------|------|-------------|---------|
| `product_name` | Text | Product name (any language) | "قناع العسل والحليب" |
| `price` | Number | Original price in SAR | 89.99 |
| `quantity` | Number | Stock quantity | 50 |
| `main_image` | URL | Main product image URL | "https://example.com/img.jpg" |
| `subcategory` | Text | Subcategory name (Arabic or English) | "أقنعة وجه" |

### Optional Columns

| Column Name | Type | Description | Example |
|-------------|------|-------------|---------|
| `gallery` | Text | Additional image URLs (comma-separated) | "url1.jpg,url2.jpg" |
| `description_ar` | Text | Arabic product description | "قناع طبيعي..." |

## Workflow

### Step 1: Navigate to Bulk Import
1. Go to the Inventory page (Dashboard)
2. Click the "استيراد جماعي" (Bulk Import) tab

### Step 2: Upload Excel File
1. Click "اختر ملف" (Choose File) button
2. Select your Excel file (.xlsx or .xls)
3. The system will automatically parse the file

### Step 3: Review Data
1. A preview table shows all parsed rows
2. Pagination allows viewing up to 50 rows per page
3. Verify all data is correct before importing

### Step 4: Import Products
1. Click "استيراد المنتجات" (Import Products) button
2. Monitor progress in the operation log
3. Products are inserted as drafts (published=false)

### Step 5: Manage Products
1. After import, products appear in the manual section
2. Edit individual products if needed
3. Publish products when ready to sell

## Data Processing

### Automatic Operations

When importing, the system:

1. **Parses Excel File**
   - Reads spreadsheet data
   - Validates required fields
   - Handles multi-language content

2. **Maps to Database**
   - Finds subcategory by name or slug
   - Retrieves parent category from subcategory
   - Generates unique product slug

3. **Generates Content**
   - Creates English descriptions via AI (if missing)
   - Translates titles if needed
   - Generates metadata

4. **Creates Products**
   - Inserts with published=false
   - Adds to draft status for review
   - Generates barcodes

## Response Body Handling

The service implements proper fetch response handling to avoid "Response body already used" errors:

```javascript
// Read response body ONLY ONCE
const raw = await response.text();

// Parse JSON with try-catch
let data;
try {
    data = JSON.parse(raw);
} catch (parseError) {
    data = { success: false, error: 'Invalid JSON', raw };
}
```

## Error Handling

The system handles:
- Invalid Excel formats
- Missing required fields
- Invalid data types
- Network errors
- API response errors

All errors are logged in real-time with helpful messages.

## API Integration

**Endpoint:** `/functions/v1/ai-add-product`

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: Excel file

**Response:**
```json
{
    "success": true,
    "data": { /* processed products */ },
    "message": "Products imported successfully"
}
```

## Database Fields Created

For each imported product:

```javascript
{
    name: "Product Name",
    name_en: "Generated English Name (AI)",
    description: "Arabic Description (from import)",
    description_en: "Generated English Description (AI)",
    price: 99.99,
    discounted_price: null,
    stock: 50,
    category: "Mapped from subcategory",
    subcategory_id: "Retrieved from DB",
    main_image_url: "From Excel",
    images: "Gallery URLs (string)",
    additional_images_list: ["url1", "url2"],
    published: false,
    is_featured: false,
    is_popular: false,
    slug: "auto-generated-from-name-en"
}
```

## Styling and Theme

**Purple Theme:** #6A00FF
- Primary buttons
- Glow effects
- Active states

**Gold Accents:** #FFD460
- Highlights
- Status indicators
- Tab active borders

**Premium Effects:**
- Gradient backgrounds
- Glow shadows
- Smooth transitions
- Professional typography (Cairo font)

## Security Considerations

- ✓ File upload validation
- ✓ Excel parsing sanitization
- ✓ Database input validation
- ✓ User role-based access (admin/assistant only)
- ✓ No sensitive data in logs
- ✓ CORS-compliant API calls
- ✓ Bearer token authentication

## Troubleshooting

| Issue | Solution |
|-------|----------|
| File not uploading | Ensure file is .xlsx or .xls format |
| Preview shows no data | Check column names match exactly |
| Missing required fields error | Verify all required columns are present |
| Import fails silently | Check browser console for error details |
| Products not appearing | Check if published status needs updating |

## Configuration

No additional configuration needed. The feature integrates seamlessly with:
- Supabase client
- Existing product database
- AI generation edge functions
- Authentication system

## Performance

- Parses large Excel files efficiently
- Handles 1000+ rows per import
- Pagination prevents memory issues
- Real-time feedback prevents timeout confusion
- Optimized table rendering with virtualization consideration

## Future Enhancements

Potential improvements:
- Batch validation before upload
- Image compression during import
- Template download from UI
- CSV format support
- Import history tracking
- Duplicate detection
- Bulk edit after import

## Dependencies

```json
{
    "xlsx": "^latest",
    "@supabase/supabase-js": "^2.30.0",
    "react": "^18.2.0",
    "tailwindcss": "^3.3.3"
}
```

## Support

For issues or questions:
1. Check the Excel template guide in the UI
2. Review operation logs for specific errors
3. Verify database connectivity
4. Check Supabase edge function status
