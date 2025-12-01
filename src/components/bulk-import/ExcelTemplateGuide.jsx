import React from 'react';

const ExcelTemplateGuide = () => {
  return (
    <div className="bg-gradient-to-br from-[#1b1030]/95 to-[#2d1941]/95 border border-purple-700/30 rounded-xl p-6 md:p-8 mb-6 shadow-xl shadow-purple-900/20"
         style={{ fontFamily: "'Cairo', sans-serif" }}>
      
      <h3 className="text-2xl font-bold text-white mb-6">📋 دليل تنسيق ملف Excel</h3>

      {/* Required Columns Section */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold text-yellow-400 mb-4">أسماء الأعمدة المطلوبة:</h4>
        
        <div className="overflow-x-auto rounded-lg border border-purple-700/30">
          <table className="w-full">
            <thead className="bg-purple-800/40 border-b border-purple-700/40">
              <tr>
                <th className="p-3 text-right text-yellow-400 font-bold text-sm">اسم العمود</th>
                <th className="p-3 text-right text-yellow-400 font-bold text-sm">الوصف</th>
                <th className="p-3 text-right text-yellow-400 font-bold text-sm">مثال</th>
              </tr>
            </thead>
            <tbody className="bg-white/5">
              <tr className="border-b border-purple-700/10 hover:bg-white/5 transition">
                <td className="p-3 text-white/85 text-sm">
                  <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold mr-2 inline-block">مطلوب</span>
                  <code className="bg-black/30 px-2 py-1 rounded text-xs">product_name</code>
                </td>
                <td className="p-3 text-white/85 text-sm">اسم المنتج</td>
                <td className="p-3 text-yellow-400 text-sm font-mono">قناع العسل والحليب</td>
              </tr>

              <tr className="border-b border-purple-700/10 hover:bg-white/5 transition">
                <td className="p-3 text-white/85 text-sm">
                  <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold mr-2 inline-block">مطلوب</span>
                  <code className="bg-black/30 px-2 py-1 rounded text-xs">price</code>
                </td>
                <td className="p-3 text-white/85 text-sm">السعر بالدينار العراقي (IQD)</td>
                <td className="p-3 text-yellow-400 text-sm font-mono">15000</td>
              </tr>

              <tr className="border-b border-purple-700/10 hover:bg-white/5 transition">
                <td className="p-3 text-white/85 text-sm">
                  <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold mr-2 inline-block">مطلوب</span>
                  <code className="bg-black/30 px-2 py-1 rounded text-xs">quantity</code>
                </td>
                <td className="p-3 text-white/85 text-sm">الكمية المتوفرة</td>
                <td className="p-3 text-yellow-400 text-sm font-mono">25</td>
              </tr>

              <tr className="border-b border-purple-700/10 hover:bg-white/5 transition">
                <td className="p-3 text-white/85 text-sm">
                  <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold mr-2 inline-block">مطلوب</span>
                  <code className="bg-black/30 px-2 py-1 rounded text-xs">main_image</code>
                </td>
                <td className="p-3 text-white/85 text-sm">رابط الصورة الرئيسية</td>
                <td className="p-3 text-yellow-400 text-sm font-mono break-all text-xs">https://example.com/img.jpg</td>
              </tr>

              <tr className="border-b border-purple-700/10 hover:bg-white/5 transition">
                <td className="p-3 text-white/85 text-sm">
                  <span className="bg-yellow-500/30 text-yellow-400 px-2 py-1 rounded text-xs font-semibold mr-2 inline-block">اختياري</span>
                  <code className="bg-black/30 px-2 py-1 rounded text-xs">gallery</code>
                </td>
                <td className="p-3 text-white/85 text-sm">صور إضافية مفصولة بفواصل</td>
                <td className="p-3 text-yellow-400 text-sm font-mono">img1.jpg,img2.jpg</td>
              </tr>

              <tr className="hover:bg-white/5 transition">
                <td className="p-3 text-white/85 text-sm">
                  <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold mr-2 inline-block">مطلوب</span>
                  <code className="bg-black/30 px-2 py-1 rounded text-xs">subcategory</code>
                </td>
                <td className="p-3 text-white/85 text-sm">الفئة الفرعية</td>
                <td className="p-3 text-yellow-400 text-sm">أقنعة – سيروم – كريمات</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Important Notes */}
      <div className="mb-8 bg-purple-900/20 border border-purple-700/30 rounded-lg p-4">
        <h4 className="text-lg font-semibold text-yellow-400 mb-3">📝 ملاحظات مهمة:</h4>
        <ul className="text-white/80 space-y-2 text-sm">
          <li>✓ أسماء الأعمدة بالإنجليزية فقط (product_name, price, quantity, main_image, gallery, subcategory)</li>
          <li>✓ الأسعار بالدينار العراقي (IQD)</li>
          <li>✓ الصفوف الفارغة يتم تجاهلها تلقائياً</li>
          <li>✓ المنتجات المستوردة تكون "غير منشورة" تلقائياً</li>
          <li>✓ يتم إنشاء أوصاف عربية وإنجليزية بالذكاء الاصطناعي</li>
          <li>✓ يتم إنشاء slug (رابط) فريد تلقائياً</li>
        </ul>
      </div>

      {/* Example Row */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold text-yellow-400 mb-4">📥 مثال كامل:</h4>
        
        <div className="overflow-x-auto rounded-lg border border-purple-700/30">
          <table className="w-full text-sm">
            <thead className="bg-purple-800/40 border-b border-purple-700/40">
              <tr>
                <th className="p-3 text-right text-yellow-400 font-bold text-xs">product_name</th>
                <th className="p-3 text-right text-yellow-400 font-bold text-xs">price</th>
                <th className="p-3 text-right text-yellow-400 font-bold text-xs">quantity</th>
                <th className="p-3 text-right text-yellow-400 font-bold text-xs">main_image</th>
                <th className="p-3 text-right text-yellow-400 font-bold text-xs">gallery</th>
                <th className="p-3 text-right text-yellow-400 font-bold text-xs">subcategory</th>
              </tr>
            </thead>
            <tbody className="bg-white/5">
              <tr className="border-b border-purple-700/10">
                <td className="p-3 text-white/85">كريم العناية الليلي</td>
                <td className="p-3 text-white/85">150000</td>
                <td className="p-3 text-white/85">25</td>
                <td className="p-3 text-yellow-400 text-xs break-all">https://example.com/night-cream.jpg</td>
                <td className="p-3 text-white/85 text-xs">img1.jpg,img2.jpg</td>
                <td className="p-3 text-white/85">كريمات الوجه</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Processing Steps */}
      <div className="bg-purple-900/20 border border-purple-700/30 rounded-lg p-4">
        <h4 className="text-lg font-semibold text-yellow-400 mb-4">⚙️ خطوات المعالجة:</h4>
        <div className="space-y-3 text-white/80 text-sm">
          <p><span className="text-yellow-400 font-semibold">1️⃣</span> اختر ملف Excel من جهازك</p>
          <p><span className="text-yellow-400 font-semibold">2️⃣</span> تحقق من البيانات في جدول المعاينة</p>
          <p><span className="text-yellow-400 font-semibold">3️⃣</span> انقر على "استيراد المنتجات"</p>
          <p className="ml-6 text-white/70">• يتم إرسال الملف إلى الخادم</p>
          <p className="ml-6 text-white/70">• النظام يكتشف الأعمدة تلقائياً</p>
          <p className="ml-6 text-white/70">• يتم إنشاء الأوصاف بالذكاء الاصطناعي</p>
          <p className="ml-6 text-white/70">• يتم حفظ المنتجات كمسودات</p>
          <p><span className="text-yellow-400 font-semibold">4️⃣</span> يمكنك نشر المنتجات من قائمة المنتجات</p>
        </div>
      </div>

    </div>
  );
};

export default ExcelTemplateGuide;
