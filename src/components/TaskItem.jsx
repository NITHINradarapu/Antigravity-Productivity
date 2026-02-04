import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Trash2, CheckCircle, Circle, Clock, Edit2, Save, X } from 'lucide-react';
import { motion } from 'framer-motion';

const TaskItem = ({ task, onUpdate, onDelete }) => {
    const [elapsed, setElapsed] = useState(task.timeSpent || 0);
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(task.title);
    const [editDesc, setEditDesc] = useState(task.description || '');

    // Timer Tick Logic
    useEffect(() => {
        let interval;
        if (task.isTimerRunning && task.lastStartTime) {
            // Calculate initial elapsed time based on current time
            const now = Date.now();
            const currentSession = Math.floor((now - task.lastStartTime) / 1000);
            setElapsed((task.timeSpent || 0) + currentSession);

            interval = setInterval(() => {
                const now = Date.now();
                const currentSession = Math.floor((now - task.lastStartTime) / 1000);
                setElapsed((task.timeSpent || 0) + currentSession);
            }, 1000);
        } else {
            setElapsed(task.timeSpent || 0);
        }
        return () => clearInterval(interval);
    }, [task.isTimerRunning, task.lastStartTime, task.timeSpent]);

    const toggleTimer = () => {
        if (task.isTimerRunning) {
            // Stop Timer
            const now = Date.now();
            const sessionDuration = Math.floor((now - task.lastStartTime) / 1000);
            onUpdate({
                ...task,
                isTimerRunning: false,
                lastStartTime: null,
                timeSpent: (task.timeSpent || 0) + sessionDuration
            });
        } else {
            // Start Timer
            onUpdate({
                ...task,
                isTimerRunning: true,
                lastStartTime: Date.now()
            });
        }
    };

    const resetTimer = () => {
        onUpdate({
            ...task,
            isTimerRunning: false,
            lastStartTime: null,
            timeSpent: 0
        });
    };

    const toggleStatus = () => {
        onUpdate({
            ...task,
            status: task.status === 'done' ? 'pending' : 'done'
        });
    };

    const handleSaveEdit = () => {
        if (editTitle.trim()) {
            onUpdate({
                ...task,
                title: editTitle.trim(),
                description: editDesc.trim()
            });
            setIsEditing(false);
        }
    };

    const handleCancelEdit = () => {
        setEditTitle(task.title);
        setEditDesc(task.description || '');
        setIsEditing(false);
    };

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (isEditing) {
        return (
            <motion.div layout className="bg-white rounded-xl p-4 shadow-md border border-indigo-100 dark:border-slate-700">
                <div className="space-y-3">
                    <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full text-sm font-semibold text-slate-800 border-b border-slate-200 focus:border-indigo-500 focus:outline-none pb-1"
                        placeholder="Task Title"
                        autoFocus
                    />
                    <textarea
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full text-xs text-slate-600 border border-slate-100 rounded-md p-2 focus:border-indigo-500 focus:outline-none resize-none bg-slate-50"
                        placeholder="Description (optional)"
                        rows={2}
                    />
                    <div className="flex justify-end space-x-2">
                        <button onClick={handleCancelEdit} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-md transition-colors">
                            <X size={16} />
                        </button>
                        <button onClick={handleSaveEdit} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors">
                            <Save size={16} />
                        </button>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className={`bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex items-center justify-between group ${task.status === 'done' ? 'opacity-60' : ''}`}
        >
            <div className="flex items-center space-x-3 flex-1 min-w-0 pr-4">
                <button onClick={toggleStatus} className="text-slate-400 hover:text-indigo-600 transition-colors shrink-0">
                    {task.status === 'done' ? (
                        <CheckCircle className="w-6 h-6 text-green-500" />
                    ) : (
                        <Circle className="w-6 h-6" />
                    )}
                </button>
                <div className="truncate">
                    <h3 className={`font-medium truncate ${task.status === 'done' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {task.title}
                    </h3>
                    {task.description && <p className="text-xs text-slate-500 truncate">{task.description}</p>}
                </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
                <div className={`flex items-center space-x-1 px-2 py-1 rounded-lg ${task.isTimerRunning ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-500'}`}>
                    <Clock size={14} />
                    <span className="font-mono text-sm font-medium w-16 text-right">
                        {formatTime(elapsed)}
                    </span>
                </div>

                <div className="flex bg-slate-100 rounded-lg p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={toggleTimer} className={`p-1.5 rounded-md transition-colors ${task.isTimerRunning ? 'bg-amber-100 text-amber-600' : 'hover:bg-white text-slate-600'}`}>
                        {task.isTimerRunning ? <Pause size={16} /> : <Play size={16} />}
                    </button>
                    <button onClick={resetTimer} className="p-1.5 rounded-md hover:bg-white text-slate-600 transition-colors">
                        <Square size={16} />
                    </button>
                </div>

                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setIsEditing(true)} className="p-2 text-slate-400 hover:text-indigo-500 transition-colors">
                        <Edit2 size={16} />
                    </button>
                    <button onClick={() => onDelete(task.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default TaskItem;
