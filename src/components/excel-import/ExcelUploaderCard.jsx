import React, { useRef, useState } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { uploadExcelFile } from '@/lib/excelAiImportService';

const ExcelUploaderCard = ({ onDataLoaded, onError, loading, fileName }) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = async (file) => {
    if (!file) return;

    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      onError('الرجاء اختيار ملف Excel صحيح (.xlsx أو .xls)');
      return;
    }

    try {
      const rows = await uploadExcelFile(file, (message, type) => {
        // Pass progress to parent if needed
        console.log(`[${type}] ${message}`);
      });
      
      onDataLoaded(rows);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'خطأ في رفع الملف');
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  return (
    <div 
      className="bg-gradient-to-br from-[#1b1030]/95 to-[#2d1941]/95 border-2 rounded-xl p-8 md:p-12 mb-6 shadow-xl overflow-hidden relative transition-all duration-300"
      style={{ 
        fontFamily: "'Cairo', sans-serif",
        borderColor: isDragging ? 'rgba(106, 0, 255, 0.6)' : 'rgba(106, 0, 255, 0.3)',
        boxShadow: isDragging ? '0 0 30px rgba(106, 0, 255, 0.4), 0 0 20px rgba(255, 212, 96, 0.1)' : '0 0 20px rgba(106, 0, 255, 0.2)',
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Background gradient effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-700/10 to-yellow-500/5 pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 bottom-0 pointer-events-none" style={{
        boxShadow: 'inset 0 0 40px rgba(106, 0, 255, 0.05)',
      }}></div>

      <div className="relative z-10">
        <div className="flex flex-col items-center gap-6">
          {/* Icon Container */}
          <div className="relative">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-yellow-400 rounded-full flex items-center justify-center shadow-lg" style={{
              boxShadow: '0 0 30px rgba(106, 0, 255, 0.4), 0 0 15px rgba(255, 212, 96, 0.3)',
            }}>
              <FileSpreadsheet className={`w-10 h-10 text-white ${loading ? '' : 'animate-bounce'}`} />
            </div>
            {!loading && <Upload className="absolute -bottom-2 -right-2 w-8 h-8 text-yellow-400 animate-pulse" />}
          </div>

          {/* Title and Description */}
          <div className="text-center">
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">استيراد المنتجات بملف Excel</h3>
            <p className="text-white/70 text-base md:text-lg">
              اسحب ملف Excel هنا أو انقر لاختيار ملف
            </p>
          </div>

          {/* File Info */}
          {fileName && (
            <div className="bg-purple-700/20 border border-purple-700/40 rounded-lg p-4 w-full text-center backdrop-blur-sm">
              <p className="text-yellow-400 font-semibold text-sm">
                📄 الملف: {fileName}
              </p>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleFileClick}
            disabled={loading}
            className="relative inline-flex items-center justify-center px-8 py-3 font-bold rounded-lg overflow-hidden transition-all duration-300 group disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: 'linear-gradient(135deg, #6A00FF 0%, #8b27ff 100%)',
              color: 'white',
              boxShadow: '0 0 20px rgba(106, 0, 255, 0.3)',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.boxShadow = '0 0 30px rgba(106, 0, 255, 0.6)';
                e.target.style.transform = 'translateY(-2px) scale(1.05)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.boxShadow = '0 0 20px rgba(106, 0, 255, 0.3)';
              e.target.style.transform = 'translateY(0) scale(1)';
            }}
          >
            {loading ? (
              <>
                <span className="animate-spin inline-block mr-2">⏳</span>
                جاري الرفع والمعالجة...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 ml-2" />
                اختر ملف Excel
              </>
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
            ملفات مدعومة: .xlsx, .xls • الحد الأقصى: 10 MB
          </p>
        </div>
      </div>
    </div>
  );
};

export default ExcelUploaderCard;
