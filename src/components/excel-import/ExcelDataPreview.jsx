import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Package } from 'lucide-react';

const ROWS_PER_PAGE = 10;

const ExcelDataPreview = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(1);

  if (!data || data.length === 0) {
    return null;
  }

  const totalPages = Math.ceil(data.length / ROWS_PER_PAGE);
  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const endIndex = Math.min(startIndex + ROWS_PER_PAGE, data.length);
  const currentData = data.slice(startIndex, endIndex);

  const columns = Object.keys(data[0] || {});

  return (
    <div className="bg-gradient-to-br from-[#1b1030]/95 to-[#2d1941]/95 border border-purple-700/30 rounded-xl p-6 shadow-xl overflow-hidden relative mb-6" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-700/10 to-yellow-500/5 pointer-events-none"></div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 pb-4 border-b border-purple-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-yellow-400 rounded-full flex items-center justify-center shadow-lg" style={{ boxShadow: '0 0 15px rgba(106, 0, 255, 0.3)' }}>
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">معاينة البيانات</h3>
              <p className="text-sm text-white/70">
                يتم عرض {startIndex + 1} - {endIndex} من {data.length} منتج
              </p>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-purple-700/30 hover:border-purple-700/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'rgba(106, 0, 255, 0.1)' }}
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
            <span className="text-sm px-4 py-2 rounded-lg text-white font-semibold" style={{ background: 'rgba(106, 0, 255, 0.2)' }}>
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-purple-700/30 hover:border-purple-700/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'rgba(106, 0, 255, 0.1)' }}
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-purple-700/30">
                <th className="px-4 py-3 text-right font-bold text-yellow-400">#</th>
                {columns.map(col => (
                  <th key={col} className="px-4 py-3 text-right font-bold text-yellow-400 whitespace-nowrap">
                    {col.replace(/_/g, ' ').toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentData.map((row, idx) => (
                <tr 
                  key={idx} 
                  className="border-b border-purple-700/20 hover:bg-purple-700/10 transition-colors"
                >
                  <td className="px-4 py-3 text-yellow-400 font-semibold">
                    {startIndex + idx + 1}
                  </td>
                  {columns.map(col => (
                    <td 
                      key={col} 
                      className="px-4 py-3 text-white/80 max-w-[200px] truncate"
                      title={typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col] || '-')}
                    >
                      {typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col] || '-')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-purple-700/30 text-xs text-white/60">
          <p>الإجمالي: {data.length} منتج • الصفحة الحالية: {ROWS_PER_PAGE} منتجات</p>
        </div>
      </div>
    </div>
  );
};

export default ExcelDataPreview;
