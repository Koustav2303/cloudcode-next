import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { 
  Folder, FileJson, FileCode2, FileType2, ChevronRight, ChevronDown, 
  Search, GitBranch, Play, Terminal, LayoutPanelLeft, Sparkles, 
  Settings, Bell, Share2, X, Plus, Cpu, FileText
} from 'lucide-react';

// Component Imports
import TerminalPanel from './TerminalPanel';
import { useEditorStore } from '../store/useEditorStore';

// ==========================================
// HELPER: File Icon Selector
// ==========================================
const getFileIcon = (filename) => {
  if (filename.endsWith('.js') || filename.endsWith('.jsx')) return <FileType2 size={14} className="text-yellow-400" />;
  if (filename.endsWith('.json')) return <FileJson size={14} className="text-green-500" />;
  if (filename.endsWith('.css')) return <FileCode2 size={14} className="text-blue-400" />;
  return <FileText size={14} className="text-gray-400" />;
};

// ==========================================
// COMPONENT: Recursive File Tree Node
// ==========================================
const FileTreeNode = ({ fileId, level = 0 }) => {
  const { files, activeFileId, setActiveFile, getFilesByParentId } = useEditorStore();
  const [isOpen, setIsOpen] = useState(level === 0); // Keep root folders open by default

  const file = files.find(f => f.id === fileId);
  if (!file) return null;

  const children = getFilesByParentId(file.id);
  const isFolder = file.type === 'folder';
  const isActive = activeFileId === file.id;

  return (
    <div className="flex flex-col w-full">
      {/* Node Row */}
      <div 
        className={`flex items-center gap-1.5 py-1 px-2 cursor-pointer transition-colors select-none rounded-md
          ${isActive && !isFolder ? 'bg-blue-600/20 text-blue-400' : 'text-gray-400 hover:bg-white/5 hover:text-gray-300'}
        `}
        style={{ paddingLeft: `${(level * 12) + 8}px` }}
        onClick={() => isFolder ? setIsOpen(!isOpen) : setActiveFile(file.id)}
      >
        {isFolder ? (
          <>
            {isOpen ? <ChevronDown size={14} className="text-gray-500" /> : <ChevronRight size={14} className="text-gray-500" />}
            <Folder size={14} className={isOpen ? "text-blue-400" : "text-gray-500"} fill="currentColor" />
          </>
        ) : (
          <>
            <span className="w-3" /> {/* Spacer to align files with folders */}
            {getFileIcon(file.name)}
          </>
        )}
        <span className="text-sm truncate">{file.name}</span>
      </div>

      {/* Recursive Children (Only render if folder is open) */}
      {isFolder && isOpen && children.length > 0 && (
        <div className="flex flex-col w-full relative">
          {/* Vertical indentation line */}
          <div 
            className="absolute left-0 top-0 bottom-0 w-[1px] bg-white/5" 
            style={{ left: `${(level * 12) + 14}px` }} 
          />
          {children.map(child => (
            <FileTreeNode key={child.id} fileId={child.id} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};


// ==========================================
// MAIN COMPONENT: Editor Workspace
// ==========================================
const EditorWorkspace = () => {
  // --- ZUSTAND GLOBAL STATE ---
  const { activeFileId, updateFileContent, getActiveFile, getFilesByParentId } = useEditorStore();
  const activeFile = getActiveFile();
  const rootFiles = getFilesByParentId(null); // Get all top-level files/folders

  // --- LOCAL UI STATE ---
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePanel, setActivePanel] = useState('TERMINAL');

  return (
    <div className="flex flex-col h-screen w-full bg-[#09090b] text-gray-300 font-sans overflow-hidden selection:bg-blue-500/30">
      
      {/* ================= TOP NAVIGATION BAR ================= */}
      <div className="h-11 bg-[#09090b] border-b border-white/10 flex items-center justify-between px-4 shrink-0 shadow-sm z-20">
        
        {/* Left: Window Controls & Project Name */}
        <div className="flex items-center gap-6">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56] hover:bg-[#ff5f56]/80 cursor-pointer shadow-sm"></div>
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e] hover:bg-[#ffbd2e]/80 cursor-pointer shadow-sm"></div>
            <div className="w-3 h-3 rounded-full bg-[#27c93f] hover:bg-[#27c93f]/80 cursor-pointer shadow-sm"></div>
          </div>
          <div className="flex items-center text-xs text-gray-400 font-medium tracking-wide">
            <Cpu size={14} className="text-blue-500 mr-2" />
            <span>CloudCode Next</span>
            <span className="mx-2 text-gray-600">/</span>
            <span className="text-gray-200">AwesomeProject</span>
          </div>
        </div>

        {/* Center: Action Bar */}
        <div className="hidden md:flex items-center bg-[#18181b] border border-white/5 rounded-lg px-3 py-1.5 w-96 shadow-inner">
          <Search size={14} className="text-gray-500 mr-2" />
          <input 
            type="text" 
            placeholder="Search files, AI commands (⌘K)" 
            className="bg-transparent border-none outline-none text-xs w-full text-gray-200 placeholder-gray-600"
          />
          <div className="flex items-center gap-1 border border-white/10 rounded px-1.5 py-0.5 bg-black/20">
            <span className="text-[10px] text-gray-400">⌘</span>
            <span className="text-[10px] text-gray-400">K</span>
          </div>
        </div>

        {/* Right: Multiplayer & Run */}
        <div className="flex items-center gap-4">
          <div className="flex items-center -space-x-2 mr-2">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" className="w-7 h-7 rounded-full border-2 border-[#09090b] bg-indigo-500 z-10 hover:-translate-y-1 transition-transform cursor-pointer" title="You" />
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka" alt="User" className="w-7 h-7 rounded-full border-2 border-[#09090b] bg-emerald-500 z-0 hover:-translate-y-1 transition-transform cursor-pointer" title="Collaborator" />
          </div>
          <button className="flex items-center gap-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-600/30 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer">
            <Share2 size={14} /> Share
          </button>
          <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-md text-xs font-medium shadow-[0_0_15px_rgba(5,150,105,0.4)] transition-all cursor-pointer">
            <Play size={14} fill="currentColor" /> Run
          </button>
        </div>
      </div>

      {/* ================= MAIN WORKSPACE ================= */}
      <div className="flex-1 flex min-h-0">
        
        {/* 1. Activity Bar (Far Left Icon Menu) */}
        <div className="w-14 bg-[#09090b] border-r border-white/5 flex flex-col items-center py-4 z-10 shrink-0">
          <div className="flex flex-col gap-4 w-full items-center">
            <div className="relative group w-full flex justify-center cursor-pointer" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen && <div className="absolute left-0 w-0.5 h-full bg-white rounded-r-full"></div>}
              <Folder size={24} className={`${sidebarOpen ? 'text-white' : 'text-gray-500'} hover:text-white transition-colors`} />
            </div>
            <div className="relative group w-full flex justify-center cursor-pointer text-gray-500 hover:text-gray-300">
              <Search size={24} />
            </div>
            <div className="relative group w-full flex justify-center cursor-pointer text-gray-500 hover:text-gray-300">
              <GitBranch size={24} />
            </div>
            <div className="relative group w-full flex justify-center cursor-pointer text-gray-500 hover:text-gray-300">
              <LayoutPanelLeft size={24} />
            </div>
          </div>
          
          <div className="mt-auto flex flex-col gap-5 w-full items-center">
            <div className="relative group w-full flex justify-center cursor-pointer text-purple-400 hover:text-purple-300 hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.8)] transition-all">
              <Sparkles size={24} />
            </div>
            <div className="relative group w-full flex justify-center cursor-pointer text-gray-500 hover:text-gray-300">
              <Bell size={24} />
            </div>
            <div className="relative group w-full flex justify-center cursor-pointer text-gray-500 hover:text-gray-300 mb-2">
              <Settings size={24} />
            </div>
          </div>
        </div>

        {/* 2. Sidebar (Dynamic File Explorer) */}
        {sidebarOpen && (
          <div className="w-64 bg-[#0c0c0f] border-r border-white/5 flex flex-col shrink-0 transition-all duration-300">
            <div className="h-10 flex items-center px-4 text-xs font-semibold tracking-wider text-gray-400 uppercase">
              Explorer
            </div>
            
            <div className="flex-1 overflow-y-auto overflow-x-hidden pt-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-white/20">
              
              {/* Render the recursive tree starting from root files */}
              {rootFiles.map((file) => (
                <FileTreeNode key={file.id} fileId={file.id} level={0} />
              ))}

            </div>
          </div>
        )}

        {/* 3. Main Split Area (Editor + Terminal) */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#000000]">
          
          {/* --- Editor Section --- */}
          <div className="flex-1 flex flex-col min-h-0 relative">
            
            {/* Dynamic Editor Tabs */}
            <div className="flex bg-[#09090b] h-10 border-b border-white/5 overflow-x-auto [&::-webkit-scrollbar]:hidden">
              {activeFile && (
                <div className="flex bg-[#0c0c0f] items-center px-4 py-2 border-t border-t-blue-500 border-r border-white/5 text-sm cursor-pointer min-w-max">
                  {getFileIcon(activeFile.name)}
                  <span className="text-white ml-2">{activeFile.name}</span>
                  <X size={14} className="ml-3 text-gray-500 hover:text-white rounded hover:bg-white/20 p-0.5" />
                </div>
              )}
            </div>

            {/* Breadcrumbs */}
            <div className="h-7 bg-[#000000] border-b border-white/5 flex items-center px-4 text-xs text-gray-500 shadow-sm z-10">
              <span className="hover:text-gray-300 cursor-pointer">AwesomeProject</span>
              {activeFile && (
                <>
                  <ChevronRight size={14} className="mx-1" />
                  <span className="text-gray-300">{activeFile.name}</span>
                </>
              )}
            </div>
            
            {/* Dynamic Monaco Editor */}
            <div className="flex-1 w-full relative pt-2">
              {activeFile ? (
                <Editor
                  height="100%"
                  language={activeFile.language || 'javascript'}
                  theme="vs-dark"
                  value={activeFile.content || ''}
                  onChange={(value) => updateFileContent(activeFile.id, value)}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    fontLigatures: true,
                    wordWrap: 'on',
                    padding: { top: 16 },
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    cursorBlinking: 'smooth',
                    cursorSmoothCaretAnimation: 'on',
                    formatOnPaste: true,
                  }}
                  className="absolute inset-0"
                />
              ) : (
                <div className="flex-1 h-full flex items-center justify-center text-gray-600">
                  Select a file to start editing.
                </div>
              )}
              
              {/* Floating AI Prompt Input */}
              <div className="absolute top-4 right-8 bg-[#18181b] border border-purple-500/30 rounded-lg p-2 shadow-2xl backdrop-blur-md flex items-center gap-2 w-80 opacity-0 hover:opacity-100 transition-opacity focus-within:opacity-100">
                <Sparkles size={16} className="text-purple-400" />
                <input type="text" placeholder="Cmd+I to ask AI to edit..." className="bg-transparent border-none outline-none text-xs text-white w-full placeholder-gray-500" />
              </div>
            </div>
          </div>

          {/* --- Terminal / Bottom Panel Section --- */}
          <div className="h-64 border-t border-white/10 bg-[#09090b] flex flex-col shrink-0 relative">
            
            {/* Panel Tabs */}
            <div className="flex items-center justify-between px-4 border-b border-white/5 bg-[#09090b]">
              <div className="flex text-xs space-x-6">
                {['PROBLEMS', 'OUTPUT', 'TERMINAL'].map((tab) => (
                  <button 
                    key={tab}
                    className={`py-2 flex items-center gap-1.5 transition-colors relative ${activePanel === tab ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
                    onClick={() => setActivePanel(tab)}
                  >
                    {tab}
                    {activePanel === tab && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500"></span>}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-gray-500">
                <Terminal size={14} className="hover:text-white cursor-pointer transition-colors" />
                <X size={16} className="hover:text-white cursor-pointer transition-colors" />
              </div>
            </div>
            
            {/* Terminal Content Panel */}
            <div className="flex-1 overflow-hidden relative">
              {activePanel === 'TERMINAL' && (
                <TerminalPanel />
              )}
              {activePanel !== 'TERMINAL' && (
                <div className="h-full flex items-center justify-center text-gray-600 text-xs italic p-4">
                  No {activePanel.toLowerCase()} generated yet.
                </div>
              )}
            </div>
            
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default EditorWorkspace;