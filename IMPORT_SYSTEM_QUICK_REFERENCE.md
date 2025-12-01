# Excel Import System - Quick Reference

## 📋 Files Changed

### Backend
- `code/supabase/functions/ai-add-product/index.ts` - Complete rewrite

### Frontend
- `code/src/lib/bulkImportService.js` - Complete rewrite
- `code/src/components/bulk-import/ExcelTemplateGuide.jsx` - Tailwind only
- `code/src/components/bulk-import/BulkImportCard.jsx` - Tailwind only
- `code/src/components/bulk-import/PreviewTable.jsx` - Tailwind only
- `code/src/components/bulk-import/LogConsole.jsx` - Tailwind only
- `code/src/pages/InventoryPage.jsx` - Updated import call

---

## 🔄 Flow Diagram

```
User Upload → Parse (Preview) → Submit → FormData Request
                                             ↓
                              Edge Function (Excel Parse + AI)
                                             ↓
                            Validate → Generate → Insert
                                             ↓
                              Response → Parse → Display
```

---

## 🎯 Key Changes

### ❌ Removed
- All `<style jsx>` blocks
- JSON body requests
- Authorization headers
- Content-Type manual headers
- Multiple response reads
- `action` field requirement

### ✅ Added
- Pure Tailwind CSS
- FormData requests
- Safe JSON parsing
- Single response reads
- Excel parsing with sheetjs
- AI description generation

---

## 📝 Excel Format

**Required columns (English names):**
```
product_name | price | quantity | main_image | subcategory
[optional]   |       |          |            |
             |       |          |            | gallery
```

**Example:**
```
product_name        | price | quantity | main_image            | subcategory
قناع العسل والحليب | 15000 | 25       | https://example.com   | أقنعة وجه
```

---

## 💻 Code Examples

### Frontend - Send Import
```javascript
const form = new FormData();
form.append("file", file);
form.append("secret", import.meta.env.VITE_SUPABASE_SECRET || "");

const response = await fetch(
  "https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/ai-add-product",
  {
    method: "POST",
    body: form  // NO Content-Type header
  }
);

// Read response ONCE
const text = await response.text();
const data = JSON.parse(text);
```

### Backend - Parse Excel
```typescript
import * as XLSX from "https://esm.sh/xlsx@0.19.3";

const buffer = await file.arrayBuffer();
const uint8Array = new Uint8Array(buffer);
const workbook = XLSX.read(uint8Array, { type: "array" });
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
```

### Backend - Generate AI
```typescript
const prompt = `...
IMPORTANT RULES:
- Do NOT guess, calculate, or generate prices
- Do NOT use SAR
- Currency = Iraqi Dinar (IQD)
...`;

const response = await callGemini(prompt);
const data = JSON.parse(response);
```

---

## ✅ Validation Rules

### Required Fields
- `product_name` - Must not be empty
- `price` - Must be a number
- `quantity` - Must be a number
- `main_image` - Must not be empty
- `subcategory` - Must not be empty

### Optional Fields
- `gallery` - Comma-separated image URLs

### Processing
- Invalid rows are skipped with error message
- Valid rows are inserted with AI-generated descriptions
- All products created with `published: false`

---

## 🔍 Error Handling

### Frontend
```javascript
// Safe JSON parsing
try {
  data = JSON.parse(responseText);
} catch (parseError) {
  throw new Error(`Invalid response: ${responseText.substring(0, 200)}`);
}

// Display to user
onProgress(`✗ خطأ: ${errorMsg}`);
toast({ title: "خطأ", description: errorMsg, variant: "destructive" });
```

### Backend
```typescript
// Catch and return JSON error
catch (error) {
  return new Response(JSON.stringify({
    success: false,
    error: error instanceof Error ? error.message : "Unknown error"
  }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status: 500
  });
}
```

---

## 📊 Response Format

### Success
```json
{
  "success": true,
  "inserted": 10,
  "failed": 2,
  "errors": ["Row 5: price is required", "Row 12: main_image is required"],
  "message": "Successfully imported 10 products"
}
```

### Error
```json
{
  "success": false,
  "error": "File is required"
}
```

---

## 🧪 Testing

### Unit Tests
```javascript
// Test Excel parsing
const rows = await parseExcelFile(file);
expect(rows.length).toBeGreaterThan(0);

// Test row validation
const validation = validateProductRow(row, 0);
expect(validation.valid).toBe(true);

// Test import
const result = await importProductsToSupabase(file, console.log);
expect(result.success).toBe(true);
```

### Integration Test
1. Create test Excel file
2. Upload via UI
3. Verify preview displays
4. Click import
5. Check logs for success
6. Query database for products
7. Verify `published = false`
8. Verify AI descriptions

---

## 🚨 Troubleshooting

### Issue: "body stream already read"
**Cause:** Calling both `response.json()` and `response.text()`  
**Fix:** Use only `response.text()` then `JSON.parse()`

### Issue: JSX warning in console
**Cause:** `<style jsx>` attribute in component  
**Fix:** Remove `<style jsx>` and use Tailwind classes

### Issue: JSON parse error
**Cause:** Invalid JSON from server  
**Fix:** Check backend response format, wrap in try-catch

### Issue: Prices not in IQD
**Cause:** Old backend still converting prices  
**Fix:** Use new edge function, prices stored as-is from Excel

### Issue: Products not marked as draft
**Cause:** Backend inserting with published:true  
**Fix:** Ensure backend sets `published: false` in product object

---

## 📚 Related Files

- `code/IMPORT_SYSTEM_COMPLETE_REBUILD.md` - Full documentation
- `code/EXCEL_IMPORT_IMPLEMENTATION.md` - Column mapping
- `code/IMPORT_SYSTEM_FIXES.md` - JSX/IQD fixes

---

## 🎯 Quick Checklist

- [ ] No JSX warnings
- [ ] FormData upload works
- [ ] Excel parsing successful
- [ ] AI descriptions generated
- [ ] Products inserted as published:false
- [ ] IQD currency maintained
- [ ] Tailwind CSS only
- [ ] Single response read
- [ ] Error messages display correctly
- [ ] Log console updates in real-time

---

**Last Updated:** 2024  
**Version:** 2.0 (Complete Rebuild)  
**Status:** ✅ Production Ready
