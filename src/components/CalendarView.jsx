import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, addMonths, subMonths, isSameMonth, isSameDay, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CalendarView = ({ onDateSelect, taskData }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Helper to count tasks
    const getTaskCount = (day) => {
        const key = format(day, 'yyyy-MM-dd');
        return taskData[key] ? taskData[key].length : 0;
    };

    return (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 bg-slate-50/50 backdrop-blur-sm border-b border-slate-100">
                <h2 className="text-2xl font-bold text-slate-800">
                    {format(currentDate, 'MMMM yyyy')}
                </h2>
                <div className="flex space-x-2">
                    <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-slate-200 text-slate-600 transition-colors">
                        <ChevronLeft size={24} />
                    </button>
                    <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-slate-200 text-slate-600 transition-colors">
                        <ChevronRight size={24} />
                    </button>
                </div>
            </div>

            {/* Grid */}
            <div className="p-6">
                <div className="grid grid-cols-7 mb-4">
                    {weekDays.map(d => (
                        <div key={d} className="text-center text-sm font-semibold text-slate-400 uppercase tracking-wider">
                            {d}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-2">
                    <AnimatePresence mode="popLayout" initial={false}>
                        {days.map((day, dayIdx) => {
                            const isCurrentMonth = isSameMonth(day, monthStart);
                            const isTodayDate = isToday(day);
                            const taskCount = getTaskCount(day);
                            const formattedDate = format(day, 'yyyy-MM-dd');

                            return (
                                <motion.button
                                    key={day.toString()}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ delay: dayIdx * 0.01 }}
                                    onClick={() => onDateSelect(day)}
                                    className={`
                     relative h-24 rounded-2xl flex flex-col items-start justify-start p-3 transition-all duration-200
                     hover:shadow-md hover:scale-[1.02] border
                     ${!isCurrentMonth ? 'text-slate-300 bg-slate-50/50 border-transparent' : 'bg-white border-slate-100'}
                     ${isTodayDate ? 'ring-2 ring-indigo-500 ring-offset-2' : ''}
                   `}
                                >
                                    <span className={`text-sm font-semibold ${isTodayDate ? 'text-indigo-600' : 'text-slate-700'}`}>
                                        {format(day, 'd')}
                                    </span>
                                    {taskCount > 0 && (
                                        <div className="mt-auto flex flex-wrap gap-1">
                                            <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-medium">
                                                {taskCount} Focus
                                            </span>
                                        </div>
                                    )}
                                </motion.button>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default CalendarView;
