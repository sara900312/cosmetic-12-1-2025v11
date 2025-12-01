import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BulkImportCard = ({ onFileSelect, loading, fileName }) => {
  const fileInputRef = useRef(null);

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      onFileSelect(file);
    } else {
      alert('الرجاء اختيار ملف Excel صحيح (.xlsx أو .xls)');
    }
    e.target.value = '';
  };

  return (
    <div className="bg-gradient-to-br from-[#1b1030]/95 to-[#2d1941]/95 border border-purple-700/30 rounded-xl p-6 md:p-10 mb-6 shadow-xl shadow-purple-900/20 overflow-hidden relative"
         style={{ fontFamily: "'Cairo', sans-serif" }}>
      
      {/* Gradient background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-700/10 to-yellow-500/5 pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 bottom-0 shadow-2xl shadow-purple-900/30 rounded-xl pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex flex-col items-center gap-6">
          {/* Upload Icon */}
          <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-yellow-400 rounded-full flex items-center justify-center shadow-lg shadow-purple-500/50">
            <Upload className="w-8 h-8 text-white" />
          </div>

          {/* Title and Description */}
          <div className="text-center">
            <h3 className="text-2xl font-bold text-white mb-2">استيراد المنتجات بالجملة</h3>
            <p className="text-white/70 text-base">
              اختر ملف Excel لاستيراد منتجات متعددة دفعة واحدة
            </p>
          </div>

          {/* File Info */}
          {fileName && (
            <div className="bg-purple-700/20 border border-purple-700/40 rounded-lg p-4 w-full text-center">
              <p className="text-yellow-400 font-semibold text-sm">
                📄 {fileName}
              </p>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleFileClick}
            disabled={loading}
            className="relative inline-flex items-center justify-center px-8 py-3 font-bold rounded-lg overflow-hidden transition-all duration-300 group disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: loading 
                ? "linear-gradient(135deg, #6A00FF 0%, #8b27ff 100%)" 
                : "linear-gradient(135deg, #6A00FF 0%, #8b27ff 100%)",
              color: "white",
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.boxShadow = "0 0 30px rgba(106, 0, 255, 0.6)";
                e.target.style.transform = "translateY(-2px)";
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.boxShadow = "0 0 20px rgba(106, 0, 255, 0.3)";
              e.target.style.transform = "translateY(0)";
            }}
          >
            {loading ? (
              <>
                <span className="animate-spin inline-block mr-2">⏳</span>
                جاري المعالجة...
              </>
            ) : (
              "اختر ملف Excel"
            )}
          </button>

          {/* File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Help Text */}
          <p className="text-center text-white/60 text-xs mt-2">
            ملفات مدعومة: .xlsx, .xls
          </p>
        </div>
      </div>
    </div>
  );
};

export default BulkImportCard;
