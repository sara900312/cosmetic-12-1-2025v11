import React, { useState } from 'react';
import { Sparkles, CheckCircle, AlertCircle } from 'lucide-react';
import { processExcelRowsWithAI, insertProductsToDatabase } from '@/lib/excelAiImportService';

const ExcelImportAction = ({ 
  previewData, 
  onLog, 
  onSuccess, 
  supabase
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);

  const handleImport = async () => {
    if (!previewData || previewData.length === 0) {
      onLog('لا توجد بيانات للاستيراد', 'error');
      return;
    }

    setIsProcessing(true);
    setResult(null);

    try {
      const processedRows = await processExcelRowsWithAI(
        previewData,
        (message, type) => onLog(message, type)
      );

      const insertResult = await insertProductsToDatabase(
        supabase,
        processedRows,
        (message, type) => onLog(message, type)
      );

      if (insertResult.success) {
        setResult({
          success: true,
          message: insertResult.message,
          count: insertResult.inserted,
        });
        onSuccess && onSuccess();
      } else {
        setResult({
          success: false,
          message: insertResult.error || 'فشل الاستيراد',
        });
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'خطأ غير متوقع';
      onLog(errorMsg, 'error');
      setResult({
        success: false,
        message: errorMsg,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
  };

  return (
    <div className="space-y-4" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {/* Import Button */}
      <button
        onClick={handleImport}
        disabled={isProcessing || !previewData || previewData.length === 0}
        className="w-full py-4 px-6 font-bold rounded-lg overflow-hidden transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed relative"
        style={{
          background: 'linear-gradient(135deg, #6A00FF 0%, #8b27ff 100%)',
          color: 'white',
          boxShadow: isProcessing ? '0 0 30px rgba(106, 0, 255, 0.4)' : '0 0 20px rgba(106, 0, 255, 0.3)',
        }}
        onMouseEnter={(e) => {
          if (!isProcessing && previewData && previewData.length > 0) {
            e.target.style.boxShadow = '0 0 35px rgba(106, 0, 255, 0.6)';
            e.target.style.transform = 'translateY(-2px)';
          }
        }}
        onMouseLeave={(e) => {
          e.target.style.boxShadow = '0 0 20px rgba(106, 0, 255, 0.3)';
          e.target.style.transform = 'translateY(0)';
        }}
      >
        <div className="flex items-center justify-center gap-2">
          {isProcessing ? (
            <>
              <Sparkles className="w-5 h-5 animate-spin" />
              جاري المعالجة والاستيراد...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              استيراد المنتجات
            </>
          )}
        </div>
      </button>

      {/* Result Card */}
      {result && (
        <div 
          className="rounded-xl p-6 border-2 animate-fade-in"
          style={{
            background: result.success 
              ? 'rgba(34, 197, 94, 0.1)' 
              : 'rgba(220, 38, 38, 0.1)',
            borderColor: result.success 
              ? 'rgba(34, 197, 94, 0.3)' 
              : 'rgba(220, 38, 38, 0.3)',
          }}
        >
          <div className="flex items-start gap-4">
            {result.success ? (
              <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
            )}
            
            <div className="flex-1">
              <h3 className={`text-lg font-bold mb-2 ${
                result.success ? 'text-green-400' : 'text-red-400'
              }`}>
                {result.success ? '✓ تم الاستيراد بنجاح!' : '✗ فشل الاستيراد'}
              </h3>
              <p className="text-white/80 mb-4">{result.message}</p>
              
              {result.success && result.count && (
                <div className="text-sm text-white/70 space-y-1">
                  <p>✓ تم استيراد {result.count} منتج</p>
                  <p>✓ تمت معالجة جميع المنتجات بالذكاء الاصطناعي</p>
                  <p>✓ تم إنشاء أسماء وأوصاف عربية وإنجليزية</p>
                  <p>✓ تم معايرة البيانات والتنظيف</p>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleReset}
            className="mt-4 w-full py-2 px-4 rounded-lg border border-purple-700/30 hover:border-purple-700/60 transition-all text-white/80 hover:text-white font-semibold"
            style={{ background: 'rgba(106, 0, 255, 0.1)' }}
          >
            استيراد ملف آخر
          </button>
        </div>
      )}
    </div>
  );
};

export default ExcelImportAction;
