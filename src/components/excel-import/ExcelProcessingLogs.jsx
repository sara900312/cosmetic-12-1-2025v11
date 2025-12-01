import React, { useEffect, useRef } from 'react';
import { Terminal, CheckCircle, AlertCircle, Loader } from 'lucide-react';

const ExcelProcessingLogs = ({ logs = [], isLoading = false }) => {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />;
      case 'loading':
        return <Loader className="w-4 h-4 text-yellow-400 animate-spin flex-shrink-0" />;
      default:
        return <Terminal className="w-4 h-4 text-white/60 flex-shrink-0" />;
    }
  };

  const getLogColor = (type) => {
    switch (type) {
      case 'success':
        return 'text-green-400';
      case 'error':
        return 'text-red-400';
      case 'loading':
        return 'text-yellow-400';
      default:
        return 'text-white/80';
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#1b1030]/95 to-[#2d1941]/95 border border-purple-700/30 rounded-xl p-6 shadow-xl overflow-hidden relative" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-700/10 to-yellow-500/5 pointer-events-none"></div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-purple-700/30">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-yellow-400 rounded-lg flex items-center justify-center shadow-lg" style={{ boxShadow: '0 0 12px rgba(106, 0, 255, 0.3)' }}>
            <Terminal className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-bold text-white">سجل المعالجة</h3>
        </div>

        {/* Logs Container */}
        <div 
          ref={scrollRef}
          className="h-[300px] overflow-y-auto space-y-2 pr-2"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(106, 0, 255, 0.3) rgba(106, 0, 255, 0.1)',
          }}
        >
          {logs.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <p className="text-center text-white/60 py-8">
                لم تبدأ المعالجة بعد. اختر ملف Excel لتبدأ
              </p>
            </div>
          ) : (
            logs.map((log, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 rounded-lg border border-purple-700/20 transition-all animate-fade-in"
                style={{
                  background: log.type === 'error' 
                    ? 'rgba(220, 38, 38, 0.1)' 
                    : log.type === 'success'
                    ? 'rgba(34, 197, 94, 0.1)'
                    : log.type === 'loading'
                    ? 'rgba(234, 179, 8, 0.1)'
                    : 'rgba(106, 0, 255, 0.1)',
                }}
              >
                {getLogIcon(log.type)}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${getLogColor(log.type)}`}>
                    {log.message}
                  </p>
                  {log.timestamp && (
                    <p className="text-xs text-white/40 mt-1">
                      {log.timestamp.toLocaleTimeString('ar-SA')}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}

          {isLoading && logs.length > 0 && (
            <div className="flex items-center gap-2 text-yellow-400 text-sm pt-2">
              <Loader className="w-4 h-4 animate-spin" />
              جاري المعالجة...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExcelProcessingLogs;
