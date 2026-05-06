import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function CreateModal({ isOpen, onClose, onSubmit }) {
  const [type, setType] = useState('file'); // 'file' or 'folder'
  const [name, setName] = useState('');
  
  const overlayRef = useRef(null);
  const modalRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setName(''); // Reset input
      
      // Animate overlay fade in
      gsap.fromTo(overlayRef.current, 
        { opacity: 0 }, 
        { opacity: 1, duration: 0.3, ease: "power2.out" }
      );
      
      // Animate modal pop-in with a cinematic back-ease
      gsap.fromTo(modalRef.current,
        { y: 40, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.5)" }
      );

      // Auto-focus input after animation completes
      setTimeout(() => inputRef.current?.focus(), 500);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    // Reverse animation before actually closing
    gsap.to(modalRef.current, { y: 20, opacity: 0, scale: 0.95, duration: 0.2, ease: "power2.in" });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.2, onComplete: onClose });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Add appropriate extension if it's a file and doesn't have one
    let finalName = name.trim();
    if (type === 'file' && !finalName.includes('.')) {
      finalName += '.js'; // Default to .js if they just type "main"
    }

    gsap.to(modalRef.current, { 
      y: -20, opacity: 0, scale: 0.95, duration: 0.2, ease: "power2.in",
      onComplete: () => {
        onSubmit(type, finalName);
        onClose();
      }
    });
  };

  return (
    <div ref={overlayRef} className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      
      {/* Click away to close */}
      <div className="absolute inset-0" onClick={handleClose}></div>

      {/* Glassmorphism Modal Card */}
      <div 
        ref={modalRef} 
        className="relative w-full max-w-md bg-white/60 backdrop-blur-2xl border border-white/80 shadow-2xl rounded-3xl p-6 sm:p-8 overflow-hidden"
      >
        {/* Decorative background glow */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-400/30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-indigo-400/30 rounded-full blur-3xl pointer-events-none"></div>

        <h2 className="relative text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-800 tracking-tight mb-6 text-center">
          Create New Item
        </h2>

        <form onSubmit={handleSubmit} className="relative z-10 flex flex-col gap-6">
          
          {/* Custom Segmented Toggle (File vs Folder) */}
          <div className="flex p-1 bg-white/40 border border-white/50 rounded-xl shadow-inner">
            <button
              type="button"
              onClick={() => setType('file')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                type === 'file' 
                ? 'bg-white text-blue-700 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/20'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              File
            </button>
            <button
              type="button"
              onClick={() => setType('folder')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                type === 'folder' 
                ? 'bg-white text-blue-700 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/20'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path></svg>
              Folder
            </button>
          </div>

          {/* Creative Input Field */}
          <div className="relative group">
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === 'file' ? "e.g., script.js or styles.css" : "e.g., components or utils"}
              className="w-full bg-white/50 border-2 border-white/60 text-slate-800 placeholder-slate-400 font-mono text-sm rounded-xl px-4 py-3 outline-none transition-all duration-300 focus:bg-white/80 focus:border-blue-400 focus:shadow-[0_0_15px_rgba(96,165,250,0.4)]"
            />
            {/* Input icon that changes based on type */}
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 transition-colors duration-300 group-focus-within:text-blue-500">
               {type === 'file' ? '{ }' : '/'}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 bg-white/40 hover:bg-white/60 border border-slate-200 text-slate-600 font-semibold rounded-xl transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Create {type === 'file' ? 'File' : 'Folder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}