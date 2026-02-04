import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    LineChart, Line
} from 'recharts';
import { ArrowLeft, Clock, CheckCircle, Award } from 'lucide-react';
import { format, subDays, eachDayOfInterval, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isSameDay, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

const Analytics = () => {
    const [tasks, setTasks] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        const user = localStorage.getItem('student-user');
        if (!user) {
            navigate('/login');
            return;
        }

        const storedTasks = localStorage.getItem('student-productivity-tasks');
        if (storedTasks) {
            setTasks(JSON.parse(storedTasks));
        }
    }, [navigate]);

    // --- Data Processing ---

    // 1. Overall Stats
    const allTasks = Object.values(tasks).flat();
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(t => t.status === 'done').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const totalTimeSeconds = allTasks.reduce((acc, curr) => acc + (curr.timeSpent || 0), 0);
    const totalHours = (totalTimeSeconds / 3600).toFixed(1);

    // 2. Pie Chart Data: Time per Task (Top 5)
    const taskTimeMap = {};
    allTasks.forEach(t => {
        if (t.timeSpent > 0) {
            taskTimeMap[t.title] = (taskTimeMap[t.title] || 0) + t.timeSpent;
        }
    });

    const pieData = Object.keys(taskTimeMap).map(title => ({
        name: title,
        value: Math.round(taskTimeMap[title] / 60) // minutes
    })).sort((a, b) => b.value - a.value).slice(0, 5);

    const COLORS = ['#6366f1', '#8b5cf6', '#d946ef', '#f43f5e', '#ec4899'];

    // 3. Bar Chart Data: Weekly Productivity (Last 7 days)
    const today = new Date();
    const last7Days = eachDayOfInterval({ start: subDays(today, 6), end: today });

    const barData = last7Days.map(day => {
        const dateKey = format(day, 'yyyy-MM-dd');
        const dayTasks = tasks[dateKey] || [];
        const minutes = dayTasks.reduce((acc, t) => acc + (t.timeSpent || 0), 0) / 60;
        return {
            day: format(day, 'EEE'),
            minutes: Math.round(minutes)
        };
    });

    // 4. Line Chart Data: Monthly Progress (Current Month)
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today); // or just today? Let's show full month context or up to today. 
    // Let's show up to today to avoid empty future dates looking weird, or full month for planning context.
    // Req: "Monthly progress trend". Let's show the whole month days.
    const monthDays = eachDayOfInterval({ start: monthStart, end: today });

    const lineData = monthDays.map(day => {
        const dateKey = format(day, 'yyyy-MM-dd');
        const dayTasks = tasks[dateKey] || [];
        const completedCount = dayTasks.filter(t => t.status === 'done').length;
        return {
            date: format(day, 'd'),
            completed: completedCount
        };
    });

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <nav className="flex items-center px-6 py-4 bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-100">
                <Link to="/" className="flex items-center space-x-2 text-slate-600 hover:text-indigo-600 transition-colors">
                    <ArrowLeft size={20} />
                    <span className="font-medium">Back to Dashboard</span>
                </Link>
            </nav>

            <main className="max-w-6xl mx-auto px-6 pt-10">
                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-slate-800">Productivity Analytics</h1>
                    <p className="text-slate-500 mt-2">Track your study habits and progress.</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
                        <div className="p-4 bg-indigo-50 text-indigo-600 rounded-xl">
                            <Clock size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Total Focus Time</p>
                            <h3 className="text-2xl font-bold text-slate-800">{totalHours} <span className="text-sm font-normal text-slate-400">hours</span></h3>
                        </div>
                    </motion.div>

                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
                        <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl">
                            <CheckCircle size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Tasks Completed</p>
                            <h3 className="text-2xl font-bold text-slate-800">{completedTasks} <span className="text-sm font-normal text-slate-400">/ {totalTasks}</span></h3>
                        </div>
                    </motion.div>

                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
                        <div className="p-4 bg-amber-50 text-amber-600 rounded-xl">
                            <Award size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Completion Rate</p>
                            <h3 className="text-2xl font-bold text-slate-800">{completionRate}%</h3>
                        </div>
                    </motion.div>
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Pie Chart */}
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Time Distribution (Top 5 Tasks)</h3>
                        <div className="h-64 w-full">
                            {pieData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex items-center justify-center h-full text-slate-400">No data available yet</div>
                            )}
                        </div>
                    </motion.div>

                    {/* Bar Chart */}
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.5 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Weekly Focus (Minutes)</h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                    <RechartsTooltip cursor={{ fill: '#f8fafc' }} />
                                    <Bar dataKey="minutes" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                    {/* Line Chart - Full Width */}
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.6 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Monthly Completion Trend</h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={lineData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} allowDecimals={false} />
                                    <RechartsTooltip />
                                    <Line type="monotone" dataKey="completed" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default Analytics;
