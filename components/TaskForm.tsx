import React, { useState } from 'react';
import { Priority, Task, Category } from '../types';

interface TaskFormProps {
  onAddTask: (task: Omit<Task, 'id' | 'isCompleted'>) => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ onAddTask }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [category, setCategory] = useState<Category>(Category.STUDY);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dueDate) return;

    onAddTask({
      title,
      description,
      dueDate: new Date(dueDate).toISOString(),
      priority,
      category,
    });

    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority(Priority.MEDIUM);
    setCategory(Category.STUDY);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-blue-100 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">เพิ่มงานใหม่ (New Task)</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">ชื่องาน (Title)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="เช่น ทำการบ้านวิชาคณิตศาสตร์..."
            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none transition bg-white text-gray-800 placeholder-gray-400"
            required
          />
        </div>

        <div className="md:col-span-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">รายละเอียดเพิ่มเติม (Description)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="รายละเอียดงานเพิ่มเติม..."
            rows={2}
            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none transition bg-white text-gray-800 placeholder-gray-400 resize-none"
          />
        </div>
        
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">กำหนดส่ง (Due Date)</label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            onClick={(e) => {
              try {
                if (typeof (e.currentTarget as any).showPicker === 'function') {
                  (e.currentTarget as any).showPicker();
                }
              } catch (err) {}
            }}
            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-300 focus:border-blue-300 outline-none transition bg-white text-gray-800 placeholder-gray-400 cursor-pointer"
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
      </div>
      <button
        type="submit"
        className="mt-4 w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
      >
        <span>+ เพิ่มงาน</span>
      </button>
    </form>
  );
};