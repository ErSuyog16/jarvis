import React, { useState, useEffect, useCallback, useRef } from 'react';
import DraggableSearchBar from './components/DraggableSearchBar';
import { SparklesIcon } from './components/Icons';

const App: React.FC = () => {
    const [isSearchBarVisible, setSearchBarVisible] = useState(false);
    const lastSPressRef = useRef(0);

    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        const target = event.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
            return;
        }

        if (event.key.toLowerCase() === 's') {
            const now = Date.now();
            if (now - lastSPressRef.current < 400) { // 400ms window for double press
                event.preventDefault();
                setSearchBarVisible(prev => !prev);
                lastSPressRef.current = 0; // Reset after trigger
            } else {
                lastSPressRef.current = now;
            }
        }
    }, []);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleKeyDown]);

    return (
        <div className="relative w-screen h-screen overflow-hidden flex items-center justify-center font-sans">
            <div className="absolute inset-0 bg-grid-slate-700/[0.2] [mask-image:linear-gradient(to_bottom,white_0%,white_75%,transparent_100%)]"></div>
            
            <div className="text-center p-8 z-10">
                <div className="flex justify-center items-center mb-6">
                    <SparklesIcon className="w-16 h-16 text-cyan-400" />
                </div>
                <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 mb-4">
                    Quick AI Assistant
                </h1>
                <p className="text-slate-300 text-lg max-w-2xl mx-auto">
                    Your personal AI assistant, just a shortcut away. Ask anything, anytime, without leaving your current task.
                </p>
                <div className="mt-8 flex justify-center items-center gap-2 bg-slate-800/50 border border-slate-700 rounded-lg px-6 py-3 max-w-sm mx-auto">
                    <p className="text-slate-200">Press</p>
                     <kbd className="px-3 py-1.5 text-sm font-semibold text-slate-200 bg-slate-700/50 border border-slate-600 rounded-md">S</kbd>
                    <p className="text-slate-200">twice quickly to start</p>
                </div>
            </div>

            {isSearchBarVisible && <DraggableSearchBar onClose={() => setSearchBarVisible(false)} />}
        </div>
    );
};

export default App;
