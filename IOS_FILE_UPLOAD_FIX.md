# iOS File Upload Fix

## Problem

File uploads were failing on iPhone/iOS Safari with errors like:
- "Could not read the file"
- "undefined is not a function"

## Root Cause

The issue was caused by using `file.arrayBuffer()` which:
1. May not be available on older iOS/Safari versions
2. Has inconsistent support across mobile browsers
3. Can fail silently on some devices

## Solution

### 1. Use FileReader API Instead

Replaced `file.arrayBuffer()` with the more compatible `FileReader` API:

**Before (Breaking on iOS):**
```typescript
const arrayBuffer = await file.arrayBuffer();
```

**After (iOS Compatible):**
```typescript
const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    if (e.target?.result instanceof ArrayBuffer) {
      resolve(e.target.result);
    } else {
      reject(new Error("Failed to read file as ArrayBuffer"));
    }
  };
  reader.onerror = () => reject(new Error("Failed to read file"));
  reader.readAsArrayBuffer(file);
});
```

### 2. Better Error Handling

Added comprehensive error handling and logging:

- File size validation (max 10MB)
- Empty file detection
- Better error messages
- Console logging for debugging

### 3. Better File Type Detection

Added multiple ways to detect file types:

```typescript
// Check by extension AND MIME type
if (ext === "pdf" || file.type === "application/pdf") {
  return extractTextFromPDF(file);
}
```

## Files Changed

1. **src/lib/pdfParser.ts**
   - Replaced `file.arrayBuffer()` with FileReader for PDF files
   - Improved text file reading with better error handling
   - Added logging for debugging

2. **src/components/ProjectCreation.tsx**
   - Added file validation (size, empty check)
   - Better error messages
   - Toast notifications for success/failure
   - Console logging

## Testing on iOS

To test the fix:

1. **Open on iPhone**
   - Navigate to the project creation page
   - Click "Upload Script"

2. **Try Different File Types**
   - `.txt` files (should work)
   - `.pdf` files (should work)
   - `.fountain` files (should work)

3. **Check for Errors**
   - Open Safari Developer Tools (connect iPhone to Mac)
   - Console logs will show detailed info
   - Error toasts will appear on screen

## Supported File Types

- ✅ `.txt` - Plain text
- ✅ `.fountain` - Fountain screenplay format
- ✅ `.fdx` - Final Draft XML
- ✅ `.pdf` - PDF files (extracted with pdf.js)

## Browser Compatibility

The fix ensures compatibility with:
- ✅ iOS Safari (all recent versions)
- ✅ Chrome on iOS
- ✅ Firefox on iOS
- ✅ Desktop browsers (Chrome, Firefox, Safari, Edge)

## Fallback Option

If file upload still fails, users can:
1. Click "Skip & Paste Manually"
2. Copy/paste script content directly
3. Parse scenes from pasted text

This ensures the app remains functional even if file reading fails.

## Debug Tips

If issues persist on specific devices:

1. **Check console logs** - They now show:
   - File name, type, and size
   - Extraction progress
   - Specific error messages

2. **Try the manual paste option** - Bypass file reading entirely

3. **Check file size** - Files over 10MB are rejected

4. **Check file encoding** - UTF-8 is expected for text files
