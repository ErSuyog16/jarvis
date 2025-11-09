import React, { useState, useRef, useEffect, useCallback } from 'react';
import { queryWithText } from '../services/geminiService';
import { CloseIcon, LoadingSpinnerIcon, SparklesIcon } from './Icons';

declare global {
    interface Window {
        marked: any;
        hljs: any;
    }
}

interface DraggableSearchBarProps {
    onClose: () => void;
}

const DraggableSearchBar: React.FC<DraggableSearchBarProps> = ({ onClose }) => {
    const [position, setPosition] = useState({ x: window.innerWidth / 2 - 225, y: 100 });
    const [isDragging, setIsDragging] = useState(false);
    const dragOffset = useRef({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const responseContainerRef = useRef<HTMLDivElement>(null);

    const [prompt, setPrompt] = useState('');
    const [response, setResponse] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current || (e.target as HTMLElement).closest('button')) return;
        const draggableArea = (e.currentTarget as HTMLElement);
        if(!draggableArea.classList.contains('cursor-move')) return;

        setIsDragging(true);
        const rect = containerRef.current.getBoundingClientRect();
        dragOffset.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        };
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isDragging) return;
        setPosition({
            x: e.clientX - dragOffset.current.x,
            y: e.clientY - dragOffset.current.y,
        });
    }, [isDragging]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);
    
    useEffect(() => {
        if (response && responseContainerRef.current) {
            const pres = responseContainerRef.current.querySelectorAll('pre');
            pres.forEach(pre => {
                if (pre.querySelector('.copy-button')) return;

                pre.style.position = 'relative';

                const copyButton = document.createElement('button');
                copyButton.className = 'copy-button absolute top-2 right-2 p-1.5 bg-slate-800 rounded-md text-slate-400 hover:bg-slate-700 hover:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500';
                copyButton.title = 'Copy code';
                const copyIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 8.25V6a2.25 2.25 0 00-2.25-2.25H6A2.25 2.25 0 003.75 6v8.25A2.25 2.25 0 006 16.5h2.25m8.25-8.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-7.5A2.25 2.25 0 018.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 00-2.25 2.25v6" /></svg>`;
                const checkIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 text-green-400"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>`;
                copyButton.innerHTML = copyIcon;
                
                copyButton.onclick = () => {
                    const code = pre.querySelector('code')?.innerText;
                    if (code) {
                        navigator.clipboard.writeText(code).then(() => {
                            copyButton.innerHTML = checkIcon;
                            setTimeout(() => {
                                copyButton.innerHTML = copyIcon;
                            }, 2000);
                        });
                    }
                };
                pre.appendChild(copyButton);
            });

            const codeBlocks = responseContainerRef.current.querySelectorAll('pre code');
            codeBlocks.forEach((block) => {
                window.hljs.highlightElement(block);
            });
        }
    }, [response]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt || isLoading) return;

        setIsLoading(true);
        setResponse(null);
        setError(null);
        
        try {
            const result = await queryWithText(prompt);
            setResponse(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            ref={containerRef}
            className="fixed w-[550px] max-w-[90vw] bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl z-50 flex flex-col"
            style={{ top: `${position.y}px`, left: `${position.x}px` }}
        >
            <div
                className="h-10 px-4 flex items-center justify-between text-slate-400 cursor-move"
                onMouseDown={handleMouseDown}
            >
                <div className="flex items-center gap-2">
                    <SparklesIcon className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm font-medium">Quick AI</span>
                </div>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700">
                    <CloseIcon className="w-4 h-4" />
                </button>
            </div>

            <div className="p-4 pt-0 flex flex-col gap-3">
                <form onSubmit={handleSubmit} className="relative">
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Ask AI anything..."
                        disabled={isLoading}
                        className="w-full bg-slate-700/50 border border-slate-600 rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all disabled:opacity-50"
                        autoFocus
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                       <SparklesIcon className="w-5 h-5" />
                    </div>
                </form>

                {isLoading && (
                    <div className="flex items-center justify-center gap-2 text-slate-300 py-4">
                        <LoadingSpinnerIcon className="w-5 h-5" />
                        <span>Thinking...</span>
                    </div>
                )}
                
                {error && (
                    <div className="bg-red-900/50 border border-red-700 text-red-300 text-sm rounded-lg p-3">
                        <p className="font-semibold">Error</p>
                        <p>{error}</p>
                    </div>
                )}

                {response && (
                    <div 
                        ref={responseContainerRef}
                        className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 max-h-[60vh] overflow-y-auto text-slate-200 text-sm prose prose-sm prose-invert max-w-none prose-p:my-2 prose-headings:text-cyan-400 prose-strong:text-slate-100 prose-code:bg-slate-700 prose-code:rounded prose-code:px-1.5 prose-code:py-1 prose-code:font-mono prose-code:text-sm prose-pre:bg-slate-800 prose-pre:p-4 prose-pre:rounded-lg"
                        dangerouslySetInnerHTML={{ __html: window.marked.parse(response) }}
                    />
                )}
            </div>
        </div>
    );
};

export default DraggableSearchBar;