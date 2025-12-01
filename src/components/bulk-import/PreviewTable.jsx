import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PreviewTable = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return data.slice(startIndex, endIndex);
  }, [data, currentPage]);

  const totalPages = Math.ceil(data.length / itemsPerPage);

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-[#1b1030]/95 to-[#2d1941]/95 border border-purple-700/30 rounded-xl p-6 md:p-8 mb-6 shadow-xl shadow-purple-900/20 overflow-hidden"
         style={{ fontFamily: "'Cairo', sans-serif" }}>
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-purple-700/20">
        <h3 className="text-xl md:text-2xl font-bold text-white mb-2 md:mb-0">معاينة البيانات</h3>
        <span className="text-sm md:text-base text-yellow-400 font-semibold">
          {data.length} منتج متوفر
        </span>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-lg border border-purple-700/30 mb-6">
        <table className="w-full">
          <thead className="bg-purple-800/40 border-b border-purple-700/40">
            <tr>
              <th className="p-3 text-right text-yellow-400 font-bold text-sm">اسم المنتج</th>
              <th className="p-3 text-right text-yellow-400 font-bold text-sm">السعر</th>
              <th className="p-3 text-right text-yellow-400 font-bold text-sm">الكمية</th>
              <th className="p-3 text-right text-yellow-400 font-bold text-sm">الصورة</th>
              <th className="p-3 text-right text-yellow-400 font-bold text-sm">المعرض</th>
              <th className="p-3 text-right text-yellow-400 font-bold text-sm">الفئة</th>
            </tr>
          </thead>
          <tbody className="bg-white/5">
            {paginatedData.map((row, index) => (
              <tr key={index} className="border-b border-purple-700/10 hover:bg-white/5 transition">
                <td className="p-3 text-white/85 text-sm">{row.product_name || "-"}</td>
                <td className="p-3 text-white/85 text-sm font-mono">{row.price || 0} د.ع</td>
                <td className="p-3 text-white/85 text-sm">{row.quantity || 0}</td>
                <td className="p-3 text-sm">
                  {row.main_image ? (
                    <div className="w-10 h-10 rounded overflow-hidden bg-purple-700/20 flex items-center justify-center">
                      <img 
                        src={row.main_image} 
                        alt="thumbnail" 
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = "none"; }}
                      />
                    </div>
                  ) : (
                    <span className="text-white/50">-</span>
                  )}
                </td>
                <td className="p-3 text-sm">
                  <span className={row.gallery ? "text-yellow-400 font-semibold" : "text-white/50"}>
                    {row.gallery ? "✓" : "-"}
                  </span>
                </td>
                <td className="p-3 text-white/85 text-sm">{row.subcategory || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-800/40 border border-purple-700/30 rounded-lg text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-800/60 transition"
          >
            <ChevronRight className="w-4 h-4" />
            <span className="hidden md:inline">السابق</span>
          </button>
          
          <span className="text-yellow-400 font-semibold text-sm md:text-base">
            الصفحة {currentPage} من {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-800/40 border border-purple-700/30 rounded-lg text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-800/60 transition"
          >
            <span className="hidden md:inline">التالي</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default PreviewTable;
