import React, { useState, useEffect } from 'react';
import { Priority, Task, Category } from '../types';

interface EditTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedTask: Task) => void;
  task: Task | null;
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({ isOpen, onClose, onUpdate, task }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [category, setCategory] = useState<Category>(Category.OTHER);

  // Sync state with task when modal opens or task changes
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      // Format ISO string to datetime-local format (YYYY-MM-DDTHH:mm)
      const date = new Date(task.dueDate);
      const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setDueDate(localDate);
      setPriority(task.priority);
      setCategory(task.category);
    }
  }, [task, isOpen]);

  if (!isOpen || !task) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dueDate) return;

    onUpdate({
      ...task,
      title,
      description,
      dueDate: new Date(dueDate).toISOString(),
      priority,
      category,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-900 bg-opacity-20 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden transform transition-all">
        <div className="bg-white border-b border-gray-100 p-6 flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-800">แก้ไขงาน (Edit Task)</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่องาน (Title)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none transition bg-white text-gray-800"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">รายละเอียดเพิ่มเติม (Description)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none transition bg-white text-gray-800 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">กำหนดส่ง (Due Date)</label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none transition bg-white text-gray-800"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">หมวดหมู่ (Category)</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none transition bg-white text-gray-800 cursor-pointer"
              >
                <option value={Category.STUDY}>การเรียน (Study)</option>
                <option value={Category.EXAM}>การสอบ (Exam)</option>
                <option value={Category.WORK}>งาน (Work)</option>
                <option value={Category.PERSONAL}>ส่วนตัว (Personal)</option>
                <option value={Category.PAYMENT}>สิ่งที่ต้องจ่าย (Payment)</option>
                <option value={Category.SHOPPING}>ซื้อของ (Shopping)</option>
                <option value={Category.GAME_QUEST}>เควสในเกม (Game Quest)</option>
                <option value={Category.OTHER}>อื่นๆ (Other)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ความสำคัญ (Priority)</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none transition bg-white text-gray-800 cursor-pointer"
            >
              <option value={Priority.HIGH}>สูง (High)</option>
              <option value={Priority.MEDIUM}>ปานกลาง (Medium)</option>
              <option value={Priority.LOW}>ต่ำ (Low)</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition shadow-sm"
            >
              บันทึกการแก้ไข
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};