import React from 'react';
import { Task } from '../types';

interface AlertBannerProps {
  tasks: Task[];
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ tasks }) => {
  const now = new Date();
  const oneDayInMs = 24 * 60 * 60 * 1000;

  const urgentTasks = tasks.filter(task => {
    if (task.isCompleted) return false;
    const due = new Date(task.dueDate);
    const diff = due.getTime() - now.getTime();
    // Task is due in the future but less than 24 hours, OR is overdue
    return diff < oneDayInMs; 
  });

  if (urgentTasks.length === 0) return null;

  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 shadow-md rounded-r-md animate-pulse">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="ml-3">
          <h3 className="text-lg leading-6 font-medium text-red-800">
            แจ้งเตือนด่วน! (Urgent Alerts)
          </h3>
          <div className="mt-2 text-sm text-red-700">
            <p>คุณมี {urgentTasks.length} งานที่ต้องส่งภายใน 24 ชั่วโมง หรือเลยกำหนดแล้ว:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              {urgentTasks.slice(0, 3).map(task => {
                 const due = new Date(task.dueDate);
                 const isOverdue = due.getTime() < now.getTime();
                 return (
                  <li key={task.id} className="font-semibold">
                    {task.title} 
                    <span className="font-normal ml-2 opacity-75">
                      ({isOverdue ? 'เลยกำหนดแล้ว' : 'เหลือเวลาน้อยกว่า 24 ชม.'})
                    </span>
                  </li>
                 );
              })}
              {urgentTasks.length > 3 && <li>และอีก {urgentTasks.length - 3} งาน...</li>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
