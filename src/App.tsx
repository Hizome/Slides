/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Sun, Moon, Menu, X } from 'lucide-react';
import { SlideData } from './types';

import { page_1 } from './slides/page_1';
import { page_4 } from './slides/page_4';
import { page_5 } from './slides/page_5';
import { page_6 } from './slides/page_6';
import { page_7 } from './slides/page_7';
import { page_9 } from './slides/page_9';
import { page_10 } from './slides/page_10';

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isDark, setIsDark] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const slides: SlideData[] = [
    { id: 0, ...page_1 },
    { id: 1, ...page_7 },
    { id: 2, ...page_9 },
    { id: 3, ...page_4 },
    { id: 4, ...page_6 },
    { id: 5, ...page_10 },
    { id: 6, ...page_5 },
  ];

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setDirection(1);
      setCurrentSlide(s => s + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide(s => s - 1);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if sidebar is open
      if (isSidebarOpen) return;
      
      if (e.key === 'ArrowRight' || e.key === ' ') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide, isSidebarOpen]);

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 20 : -20,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 20 : -20,
      opacity: 0
    })
  };

  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-sepia selection:text-ink overflow-hidden flex flex-col transition-colors duration-700">
      
      {/* Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-ink/20 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-80 bg-paper border-r border-ink/10 z-[70] p-8 flex flex-col shadow-2xl"
            >
              <div className="flex justify-between items-center mb-12">
                <h2 className="font-serif italic text-2xl">Table of Contents</h2>
                <button 
                  onClick={() => setIsSidebarOpen(false)} 
                  className="p-2 hover:bg-ink/5 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2">
                {slides.map((slide, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setDirection(idx > currentSlide ? 1 : -1);
                      setCurrentSlide(idx);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full text-left p-4 rounded-sm transition-colors flex items-center gap-4 group ${
                      idx === currentSlide ? 'bg-ink/5' : 'hover:bg-ink/5'
                    }`}
                  >
                    <span className="text-[10px] uppercase tracking-widest opacity-40 group-hover:opacity-100 w-6">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-serif text-lg italic">
                      {slide.title}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Header / Navigation Rail */}
      <header className="fixed top-0 left-0 w-full p-8 flex justify-between items-center z-50">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="w-10 h-10 border border-ink/20 flex items-center justify-center rounded-full hover:bg-ink/5 transition-colors"
            aria-label="Open Table of Contents"
          >
            <Menu className="w-4 h-4" />
          </button>
          {/* <div className="hidden md:block">
            <p className="text-[10px] uppercase tracking-[0.3em] font-medium opacity-40">Portfolio Presentation</p>
            <p className="font-serif italic text-sm">Harry Deng</p>
          </div> */}
        </div>
        
        <nav className="flex items-center gap-8">
          {/* <div className="hidden md:flex gap-6 text-[10px] uppercase tracking-widest opacity-40">
            {slides.map((_, idx) => (
              <button 
                key={idx}
                onClick={() => {
                  setDirection(idx > currentSlide ? 1 : -1);
                  setCurrentSlide(idx);
                }}
                className={`transition-opacity hover:opacity-100 ${idx === currentSlide ? 'opacity-100 font-bold' : ''}`}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            ))}
          </div> */}
          <div className="flex gap-2 items-center">
            <button 
              onClick={prevSlide}
              disabled={currentSlide === 0}
              className="p-2 hover:bg-ink/5 rounded-full transition-colors disabled:opacity-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={nextSlide}
              disabled={currentSlide === slides.length - 1}
              className="p-2 hover:bg-ink/5 rounded-full transition-colors disabled:opacity-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="w-px h-6 bg-ink/20 mx-2"></div>
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 hover:bg-ink/5 rounded-full transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative flex items-center justify-center">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.4 }
            }}
            className="w-full max-w-5xl px-8 md:px-16"
          >
            <div className="space-y-12">
              <div className="space-y-4">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl md:text-5xl font-serif font-light tracking-tight leading-tight"
                >
                  {slides[currentSlide].title}
                </motion.h1>
                {slides[currentSlide].subtitle && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    transition={{ delay: 0.5 }}
                    className="text-lg md:text-xl italic font-serif"
                  >
                    {slides[currentSlide].subtitle}
                  </motion.p>
                )}
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="pt-8 border-t border-ink/5"
              >
                {slides[currentSlide].content}
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer / Progress */}
      <footer className="p-8 flex justify-between items-end">
        <div className="text-[10px] uppercase tracking-[0.2em] opacity-30">
          Folio No. {String(currentSlide + 1).padStart(3, '0')}
        </div>
        <div className="flex-1 mx-12 h-px bg-ink/5 relative">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-ink/20"
            initial={false}
            animate={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
          />
        </div>
        <div className="text-[10px] uppercase tracking-[0.2em] opacity-30">
          {Math.round(((currentSlide + 1) / slides.length) * 100)}% Complete
        </div>
      </footer>

      {/* Decorative Book Texture Overlay */}
      <div className={`fixed inset-0 pointer-events-none mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')] ${isDark ? 'opacity-[0.06]' : 'opacity-[0.03]'}`}></div>
    </div>
  );
}
