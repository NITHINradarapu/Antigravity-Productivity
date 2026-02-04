import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart2, LogOut } from 'lucide-react';

import Greeting from '../components/Greeting';
import CalendarView from '../components/CalendarView';
import TodoPanel from '../components/TodoPanel';

const Home = () => {
    const [username, setUsername] = useState('');
    const [tasks, setTasks] = useState({}); // Key: "yyyy-MM-dd", Value: Array of tasks
    const [selectedDate, setSelectedDate] = useState(null);
    const navigate = useNavigate();

    // Load Data
    useEffect(() => {
        const user = localStorage.getItem('student-user');
        if (!user) {
            navigate('/login');
            return;
        }
        setUsername(user);

        const storedTasks = localStorage.getItem('student-productivity-tasks');
        if (storedTasks) {
            setTasks(JSON.parse(storedTasks));
        }
    }, [navigate]);

    // Save Data whenever tasks change
    useEffect(() => {
        if (Object.keys(tasks).length > 0) {
            localStorage.setItem('student-productivity-tasks', JSON.stringify(tasks));
        }
    }, [tasks]);

    const handleDateSelect = (date) => {
        setSelectedDate(date);
    };

    const handleClosePanel = () => {
        setSelectedDate(null);
    };

    const handleLogout = () => {
        localStorage.removeItem('student-user');
        navigate('/login');
    };

    // CRUD Operations
    const addTask = (title) => {
        if (!selectedDate) return;
        const dateKey = format(selectedDate, 'yyyy-MM-dd');
        const newTask = {
            id: crypto.randomUUID(),
            title,
            status: 'pending',
            timeSpent: 0,
            isTimerRunning: false,
            lastStartTime: null
        };

        setTasks(prev => ({
            ...prev,
            [dateKey]: [...(prev[dateKey] || []), newTask]
        }));
    };

    const updateTask = (updatedTask) => {
        if (!selectedDate) return;
        const dateKey = format(selectedDate, 'yyyy-MM-dd');

        setTasks(prev => ({
            ...prev,
            [dateKey]: prev[dateKey].map(t => t.id === updatedTask.id ? updatedTask : t)
        }));
    };

    const deleteTask = (taskId) => {
        if (!selectedDate) return;
        const dateKey = format(selectedDate, 'yyyy-MM-dd');

        setTasks(prev => ({
            ...prev,
            [dateKey]: prev[dateKey].filter(t => t.id !== taskId)
        }));
    };

    const selectedDateKey = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null;
    const currentTasks = selectedDateKey ? (tasks[selectedDateKey] || []) : [];

    return (
        <div className="min-h-screen bg-slate-50 relative pb-20">
            {/* Navigation Header */}
            <nav className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-100">
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                    StudentFocus
                </h1>
                <div className="flex items-center space-x-4">
                    <Link to="/analytics" className="flex items-center space-x-2 text-slate-600 hover:text-indigo-600 transition-colors px-3 py-2 rounded-lg hover:bg-slate-50">
                        <BarChart2 size={20} />
                        <span className="font-medium hidden sm:inline">Analytics</span>
                    </Link>
                    <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 transition-colors p-2">
                        <LogOut size={20} />
                    </button>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto px-6 pt-10">
                <Greeting username={username} />

                <div className="mt-8">
                    <CalendarView
                        onDateSelect={handleDateSelect}
                        taskData={tasks}
                    />
                </div>
            </main>

            <AnimatePresence>
                {selectedDate && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.3 }}
                            exit={{ opacity: 0 }}
                            onClick={handleClosePanel}
                            className="fixed inset-0 bg-black z-40 backdrop-blur-sm"
                        />
                        <TodoPanel
                            date={selectedDate}
                            tasks={currentTasks}
                            onClose={handleClosePanel}
                            onAddTask={addTask}
                            onUpdateTask={updateTask}
                            onDeleteTask={deleteTask}
                        />
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Home;
