import React, { useRef, useEffect } from 'react';

const LogConsole = ({ logs, isLoading }) => {
  const logsEndRef = useRef(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (!logs || logs.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-[#1b1030]/95 to-[#2d1941]/95 border border-purple-700/30 rounded-xl p-6 mb-6 shadow-xl shadow-purple-900/20 overflow-hidden"
         style={{ fontFamily: "'Courier New', monospace" }}>
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 pb-4 border-b border-purple-700/20">
        <h3 className="text-lg font-bold text-white mb-2 md:mb-0" style={{ fontFamily: "'Cairo', sans-serif" }}>
          📋 سجل العمليات
        </h3>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full animate-pulse ${isLoading ? 'bg-yellow-400' : 'bg-green-400'}`}></span>
          <span className="text-sm font-semibold text-white/70" style={{ fontFamily: "'Cairo', sans-serif" }}>
            {isLoading ? 'جارٍ المعالجة...' : 'اكتمل'}
          </span>
        </div>
      </div>

      {/* Console Body */}
      <div className="bg-black/40 border border-purple-700/20 rounded-lg p-4 max-h-80 overflow-y-auto font-mono text-sm space-y-1">
        {logs.map((log, index) => (
          <div key={index} className="flex gap-3 items-start">
            <span className="text-white/40 flex-shrink-0 text-xs min-w-fit">
              [{log.timestamp?.toLocaleTimeString('ar-SA') || '--:--:--'}]
            </span>
            <span className={`flex-grow break-words ${
              log.type === 'success' 
                ? 'text-green-400' 
                : log.type === 'error' 
                ? 'text-red-400' 
                : log.type === 'warning' 
                ? 'text-yellow-400' 
                : 'text-yellow-300'
            }`}>
              {log.message}
            </span>
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>

      {/* Scroll Indicator */}
      <p className="text-center text-white/40 text-xs mt-2" style={{ fontFamily: "'Cairo', sans-serif" }}>
        ↓ انقر للتمرير الأخير
      </p>
    </div>
  );
};

export default LogConsole;
