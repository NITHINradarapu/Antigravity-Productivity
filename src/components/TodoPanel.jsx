import React, { useState } from 'react';
import { format } from 'date-fns';
import { X, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TaskItem from './TaskItem';

const TodoPanel = ({ date, tasks, onClose, onAddTask, onUpdateTask, onDeleteTask }) => {
    const [newTaskTitle, setNewTaskTitle] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (newTaskTitle.trim()) {
            onAddTask(newTaskTitle.trim());
            setNewTaskTitle('');
        }
    };

    return (
        <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 right-0 w-full md:w-[480px] bg-white shadow-2xl z-50 border-l border-slate-100 flex flex-col"
        >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        {format(date, 'EEEE')}
                    </h2>
                    <div className="flex items-center text-slate-500 mt-1 space-x-2">
                        <CalendarIcon size={16} />
                        <span>{format(date, 'MMMM d, yyyy')}</span>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 text-slate-500 transition-colors">
                    <X size={24} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {tasks.length === 0 ? (
                    <div className="text-center py-20 opacity-50">
                        <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CalendarIcon className="text-indigo-200 w-12 h-12" />
                        </div>
                        <p className="text-slate-500 text-lg">No tasks for today yet.</p>
                        <p className="text-slate-400 text-sm">Add one to get started!</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <AnimatePresence>
                            {tasks.map(task => (
                                <TaskItem
                                    key={task.id}
                                    task={task}
                                    onUpdate={onUpdateTask}
                                    onDelete={onDeleteTask}
                                />
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            <div className="p-6 border-t border-slate-100 bg-white">
                <form onSubmit={handleSubmit} className="flex gap-3">
                    <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Add a new task..."
                        className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        autoFocus
                    />
                    <button
                        type="submit"
                        disabled={!newTaskTitle.trim()}
                        className="px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold flex items-center"
                    >
                        <Plus size={20} />
                    </button>
                </form>
            </div>
        </motion.div>
    );
};

export default TodoPanel;
