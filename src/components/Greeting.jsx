import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const Greeting = ({ username }) => {
    const [displayText, setDisplayText] = useState('');
    const fullText = `Hi, ${username} 👋`;

    useEffect(() => {
        let index = 0;
        const timer = setInterval(() => {
            setDisplayText(fullText.slice(0, index));
            index++;
            if (index > fullText.length) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [username, fullText]);

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-8"
        >
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 h-16">
                {displayText}
                <motion.span
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="inline-block ml-1 w-1 h-10 bg-indigo-600 align-middle"
                />
            </h1>
            <p className="text-slate-500 mt-2 text-lg">Ready to seize the day?</p>
        </motion.div>
    );
};

export default Greeting;
