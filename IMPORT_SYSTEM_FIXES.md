# Excel Import System - Complete Fixes

## ✅ Fixed Issues

### 1. **JSX Warning Fixed** 
**File:** `code/src/components/bulk-import/ExcelTemplateGuide.jsx`

- ❌ Removed: `<style jsx>{ ... }</style>` (Next.js specific, not supported in React)
- ✅ Replaced with: Pure Tailwind CSS classes
- No more warnings about non-boolean `jsx` attribute
- Component now fully compatible with Vite/React

**Tailwind Classes Used:**
```
bg-[#1b1030]/95
border border-purple-700/30
rounded-xl
p-6 md:p-8
text-xl font-bold
bg-red-500
text-yellow-400
```

---

### 2. **IQD Currency Updated**
**File:** `code/src/components/bulk-import/ExcelTemplateGuide.jsx`

- ❌ Changed from: "السعر الأصلي بالريال السعودي" (Saudi Riyal)
- ✅ Changed to: "السعر الأصلي بالدينار العراقي (IQD)" (Iraqi Dinar)
- Example updated: `89.99` → `15000` (IQD format)

---

### 3. **FormData Implementation**
**File:** `code/src/lib/bulkImportService.js`

**Changed from:**
```javascript
const response = await fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${authToken}`,
  },
  body: JSON.stringify({ rows }),
});
```

**Changed to:**
```javascript
const form = new FormData();
form.append("file", file);

// Optional: Add secret if available
const secret = import.meta.env.VITE_SUPABASE_SECRET || "";
if (secret) {
  form.append("secret", secret);
}

const response = await fetch(url, {
  method: "POST",
  body: form,
  // NO Content-Type header
  // NO Authorization header
});
```

**Benefits:**
- ✅ No JSON encoding/decoding overhead
- ✅ Proper file handling via FormData
- ✅ Compatible with deployed backend
- ✅ Single response read (no double-reading bug)

---

### 4. **Response Handling**
**File:** `code/src/lib/bulkImportService.js`

- ✅ Single `response.text()` call (prevents stream exhaustion)
- ✅ Safe JSON parsing with try-catch
- ✅ No double-reading of response body
- ✅ Proper error messages for server errors

---

## 📋 Current Data Flow

```
User selects Excel file
    ↓
[Frontend] handleFileSelect()
    ↓
parseExcelFile() - reads file for preview
    ↓
Column mapping applied (for display only)
    ↓
Preview shown to user
    ↓
User clicks "استيراد" (Import)
    ↓
[Frontend] handleImportProducts()
    ↓
importProductsToSupabase(selectedFile, ...)
    ↓
Create FormData
    ├─ form.append("file", file)
    └─ form.append("secret", SECRET)
    ↓
fetch(edge_function_url, {
  method: "POST",
  body: form
})
    ↓
[Backend] ai-add-product edge function
    ↓
Parse file
    ├─ Auto-detect columns
    ├─ Map to NEOMART fields
    └─ Handle IQD currency
    ↓
Generate descriptions & slugs
    ↓
Insert to database
    ↓
Return success response
    ↓
[Frontend] Shows results
```

---

## 🔧 Environment Setup

**For FormData secret to work, add to `.env` or `.env.local`:**

```env
VITE_SUPABASE_SECRET=your_secret_here
```

If not set, import will still work (secret is optional in the current implementation).

---

## ✅ What's Fixed

| Issue | Status | File |
|-------|--------|------|
| `<style jsx>` warning | ✅ Fixed | ExcelTemplateGuide.jsx |
| SAR → IQD currency | ✅ Updated | ExcelTemplateGuide.jsx |
| JSON → FormData | ✅ Updated | bulkImportService.js |
| Response double-read | ✅ Fixed | bulkImportService.js |
| No Content-Type header | ✅ Removed | bulkImportService.js |
| No Authorization header | ✅ Removed | bulkImportService.js |

---

## 🧪 Testing

1. **Preview Test:**
   - Go to Inventory → استيراد جماعي
   - Select Excel file
   - Verify preview shows data with correct IQD currency ("د.ع")

2. **Import Test:**
   - Click "استيراد المنتجات"
   - Check network tab - request should use FormData (not JSON)
   - No Content-Type header should be set
   - Verify backend response is parsed correctly

3. **Browser Console:**
   - Should see NO React warnings about `jsx` attribute
   - Should see proper log messages for import progress

---

## 📝 Notes

- Column mapping logic still runs on frontend for preview
- Backend receives raw file and should handle its own parsing
- IQD is now the only currency throughout the system
- Both Arabic and English column names are supported (if backend has column mapping)

---

## 🚀 Backend Requirements

The deployed `ai-add-product` edge function should:

1. Accept FormData with:
   - `file`: Excel file binary
   - `secret`: (optional) shared secret

2. Parse Excel file
3. Auto-detect column names (various Arabic/English variants)
4. Map columns to: product_name, price, quantity, main_image, gallery, subcategory
5. Generate English descriptions via AI (no price generation!)
6. Insert products as drafts (unpublished)
7. Return JSON response with success/errors/inserted count

---

## ⚠️ Breaking Changes

- Removed JSON row sending (now sends raw file)
- Removed Content-Type header
- Removed Authorization header
- Preview data is only for UI display, not sent to backend
