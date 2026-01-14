
import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'framer-motion';
import { Task, Priority, Category, FilterType } from './types';
import { TaskForm } from './components/TaskForm';
import { AlertBanner } from './components/AlertBanner';
import { ConfirmationModal } from './components/ConfirmationModal';
import { EditTaskModal } from './components/EditTaskModal';
import { AIAssistantModal } from './components/AIAssistantModal';
import { getTaskAdvice } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<FilterType>(FilterType.ALL);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Refs for tracking
  const isInitialMount = useRef(true);

  // Edit Task State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  // AI Assistant State
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiSteps, setAiSteps] = useState<string[]>([]);
  const [aiMotivation, setAiMotivation] = useState('');
  const [activeTaskTitle, setActiveTaskTitle] = useState('');

  // Delete/Clear Confirmation State
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean; taskId: string | null; mode: 'single' | 'all' }>({
    isOpen: false,
    taskId: null,
    mode: 'single'
  });

  // 1. DATABASE LOAD: On initial mount only
  useEffect(() => {
    const savedTasks = localStorage.getItem('timewise-tasks');
    if (savedTasks) {
      try {
        const parsedTasks = JSON.parse(savedTasks);
        if (Array.isArray(parsedTasks)) {
          const validatedTasks = parsedTasks.map((t: any) => ({
            ...t,
            category: t.category || Category.OTHER,
            priority: t.priority || Priority.MEDIUM,
            isCompleted: !!t.isCompleted
          }));
          setTasks(validatedTasks);
        }
      } catch (e) {
        console.error("Failed to load database content:", e);
      }
    }
    setIsDataLoaded(true);
  }, []);

  // 2. DATABASE SAVE: Whenever tasks change, but ONLY after initial load is complete
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (isDataLoaded) {
      localStorage.setItem('timewise-tasks', JSON.stringify(tasks));
    }
  }, [tasks, isDataLoaded]);

  // Update current time periodically
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Handlers
  const addTask = (newTask: Omit<Task, 'id' | 'isCompleted'>) => {
    const task: Task = {
      ...newTask,
      id: uuidv4(),
      isCompleted: false,
    };
    setTasks(prev => [...prev, task]);
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    setIsEditModalOpen(false);
    setTaskToEdit(null);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const requestEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsEditModalOpen(true);
  };

  const requestDelete = (id: string) => {
    setDeleteConfirmation({ isOpen: true, taskId: id, mode: 'single' });
  };

  const requestClearAll = () => {
    if (tasks.length === 0) return;
    setDeleteConfirmation({ isOpen: true, taskId: null, mode: 'all' });
  };

  const confirmAction = () => {
    if (deleteConfirmation.mode === 'single' && deleteConfirmation.taskId) {
      setTasks(prev => prev.filter(t => t.id !== deleteConfirmation.taskId));
    } else if (deleteConfirmation.mode === 'all') {
      setTasks([]);
    }
    setDeleteConfirmation({ isOpen: false, taskId: null, mode: 'single' });
  };

  const cancelAction = () => {
    setDeleteConfirmation({ isOpen: false, taskId: null, mode: 'single' });
  };

  const handleAskAI = async (task: Task) => {
    setActiveTaskTitle(task.title);
    setIsAIModalOpen(true);
    setIsAILoading(true);
    setAiSteps([]);
    setAiMotivation('');

    // Fetch AI advice using the Gemini service
    const advice = await getTaskAdvice(task.title, task.dueDate);
    if (advice) {
      setAiSteps(advice.steps);
      setAiMotivation(advice.motivation);
    } else {
      setAiMotivation('ขออภัย AI ไม่สามารถวิเคราะห์แผนงานได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง');
    }
    setIsAILoading(false);
  };

  // Filter Logic
  const getFilteredTasks = () => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate);
      
      switch (filter) {
        case FilterType.DAILY:
           return taskDate >= startOfDay && taskDate < new Date(startOfDay.getTime() + 86400000);
        case FilterType.WEEKLY:
           const endOfWeek = new Date(startOfDay.getTime() + (7 * 86400000));
           return taskDate >= startOfDay && taskDate <= endOfWeek;
        case FilterType.MONTHLY:
           return taskDate.getMonth() === now.getMonth() && taskDate.getFullYear() === now.getFullYear();
        default:
          return true;
      }
    }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  };

  const getCategoryColor = (category: Category) => {
    switch (category) {
      case Category.WORK: return 'bg-blue-50 text-blue-600 border-blue-100';
      case Category.PERSONAL: return 'bg-green-50 text-green-600 border-green-100';
      case Category.STUDY: return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case Category.EXAM: return 'bg-rose-50 text-rose-600 border-rose-100';
      case Category.SHOPPING: return 'bg-teal-50 text-teal-600 border-teal-100';
      case Category.GAME_QUEST: return 'bg-purple-50 text-purple-600 border-purple-100';
      case Category.PAYMENT: return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div className="min-h-screen bg-blue-50 text-gray-800 pb-20">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-blue-100 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white p-2 rounded-lg shadow-sm">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">TimeWise Planner</h1>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-tighter font-bold">Database Active</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 hidden md:block font-medium">
                {currentTime.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
              <div className="h-8 w-px bg-gray-100 hidden md:block"></div>
              <button 
                onClick={requestClearAll}
                className="text-xs text-red-400 hover:text-red-600 transition font-medium flex items-center gap-1 px-2 py-1 rounded-md hover:bg-red-50"
                title="ล้างฐานข้อมูลทั้งหมด"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                <span className="hidden sm:inline">ล้างฐานข้อมูล</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Urgent Alert Banner */}
        <AlertBanner tasks={tasks} />

        {/* Add Task Form */}
        <TaskForm onAddTask={addTask} />

        {/* Filter Tabs and Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
           <div className="border-b border-blue-200 sm:border-none flex-1">
            <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
              {[FilterType.ALL, FilterType.DAILY, FilterType.WEEKLY, FilterType.MONTHLY].map((type) => (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`
                    whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                    ${filter === type
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-blue-500 hover:border-blue-200'}
                  `}
                >
                  {type === FilterType.ALL && 'ทั้งหมด'}
                  {type === FilterType.DAILY && 'วันนี้'}
                  {type === FilterType.WEEKLY && 'สัปดาห์นี้'}
                  {type === FilterType.MONTHLY && 'เดือนนี้'}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400 italic">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            บันทึกข้อมูลอัตโนมัติแล้ว
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredTasks.length === 0 ? (
              <motion.div 
                key="empty-state"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center py-16 bg-white rounded-xl border border-dashed border-blue-200 shadow-sm"
              >
                <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                   <svg className="w-8 h-8 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                </div>
                <p className="text-gray-500 text-lg font-medium">ยังไม่มีรายการงานที่นี่</p>
                <p className="text-gray-400 text-sm mt-1">ข้อมูลของคุณจะถูกเก็บไว้อย่างปลอดภัยที่นี่</p>
              </motion.div>
            ) : (
              filteredTasks.map(task => {
                const due = new Date(task.dueDate);
                const isOverdue = !task.isCompleted && due.getTime() < new Date().getTime();
                const diffHours = (due.getTime() - new Date().getTime()) / (1000 * 60 * 60);
                const isUrgent = !task.isCompleted && diffHours > 0 && diffHours < 24;

                return (
                  <motion.div 
                    key={task.id} 
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className={`
                      relative bg-white rounded-xl p-5 shadow-sm border transition-all duration-300 hover:shadow-md
                      ${task.isCompleted ? 'border-blue-100 bg-blue-50/50' : isUrgent ? 'border-red-200 bg-red-50/30' : 'border-white hover:border-blue-200'}
                    `}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <button 
                          onClick={() => toggleTask(task.id)}
                          className={`
                            mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300
                            ${task.isCompleted 
                              ? 'bg-blue-600 border-blue-600 text-white scale-110' 
                              : 'border-gray-300 text-transparent hover:border-blue-400'}
                          `}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                        </button>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className={`text-lg font-semibold truncate transition-all duration-300 ${task.isCompleted ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                                {task.title}
                              </h3>
                              <span className={`
                                px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider
                                ${getCategoryColor(task.category || Category.OTHER)}
                              `}>
                                {task.category || 'Other'}
                              </span>
                              <span className={`
                                px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider
                                ${task.priority === Priority.HIGH ? 'bg-red-50 text-red-600 border border-red-100' : 
                                  task.priority === Priority.MEDIUM ? 'bg-orange-50 text-orange-600 border border-orange-100' : 
                                  'bg-green-50 text-green-600 border border-green-100'}
                              `}>
                                {task.priority}
                              </span>
                          </div>

                          {task.description && (
                            <p className={`text-sm mb-2 break-words whitespace-pre-line ${task.isCompleted ? 'text-gray-400' : 'text-gray-600'}`}>
                              {task.description}
                            </p>
                          )}
                          
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-gray-500">
                            <span className={`flex items-center gap-1.5 ${isOverdue ? 'text-red-500 font-bold' : isUrgent ? 'text-orange-500 font-bold' : ''}`}>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                              {new Date(task.dueDate).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {isUrgent && (
                              <span className="text-red-500 text-[11px] font-bold animate-pulse px-2 py-0.5 bg-red-100 rounded flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                                ครบกำหนดใน 24 ชม.
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleAskAI(task)}
                          className="p-2 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition"
                          title="ให้ AI ช่วยวางแผน"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </button>
                        <button
                          onClick={() => requestEdit(task)}
                          className="p-2 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="แก้ไขงาน"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button
                          onClick={() => requestDelete(task.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                          title="ลบงาน"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Edit Modal */}
      <EditTaskModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onUpdate={updateTask}
        task={taskToEdit}
      />

      {/* AI Assistant Modal */}
      <AIAssistantModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        isLoading={isAILoading}
        taskTitle={activeTaskTitle}
        steps={aiSteps}
        motivation={aiMotivation}
      />

      {/* Confirmation Modal (Reused for single and clear all) */}
      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={cancelAction}
        onConfirm={confirmAction}
        title={deleteConfirmation.mode === 'all' ? "ล้างฐานข้อมูล (Reset Database)" : "ยืนยันการลบงาน"}
        message={deleteConfirmation.mode === 'all' 
          ? "คุณต้องการลบข้อมูลงานทั้งหมดในฐานข้อมูลใช่หรือไม่? ข้อมูลทั้งหมดจะหายไปถาวร" 
          : "คุณแน่ใจหรือไม่ที่จะลบงานนี้ออกจากฐานข้อมูล?"}
      />
    </div>
  );
};

export default App;
