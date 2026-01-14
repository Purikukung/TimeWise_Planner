import React from 'react';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  taskTitle: string;
  steps: string[];
  motivation: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ 
  isOpen, onClose, isLoading, taskTitle, steps, motivation 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-900 bg-opacity-20 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden transform transition-all">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            AI ผู้ช่วยวางแผน (AI Assistant)
          </h3>
          <p className="text-blue-50 text-sm mt-1">สำหรับงาน: "{taskTitle}"</p>
        </div>
        
        <div className="p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-gray-500 animate-pulse">กำลังวิเคราะห์และวางแผนงานให้คุณ...</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3">ขั้นตอนแนะนำ (Suggested Steps)</h4>
                <ul className="space-y-3">
                  {steps.map((step, idx) => (
                    <li key={idx} className="flex items-start bg-blue-50 p-3 rounded-lg border border-blue-100">
                      <span className="flex-shrink-0 bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mr-3 mt-0.5">{idx + 1}</span>
                      <span className="text-gray-700 text-sm">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-orange-50 border-l-4 border-orange-300 p-4 rounded-r-lg">
                <h4 className="text-sm font-bold text-orange-800 mb-1">กำลังใจ (Motivation)</h4>
                <p className="text-orange-700 italic">"{motivation}"</p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-50 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};