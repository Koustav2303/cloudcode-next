import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { 
  Folder, FileJson, FileCode2, FileType2, ChevronRight, ChevronDown, 
  Search, GitBranch, Play, Terminal, Sparkles, Settings, Share2, 
  X, Cpu, FileText, FilePlus, FolderPlus, Trash2, Save, Command,
  Bot, Send, User, AlertCircle
} from 'lucide-react';

import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { MonacoBinding } from 'y-monaco';
import randomColor from 'randomcolor';

import TerminalPanel from './TerminalPanel';
import PreviewPanel from './PreviewPanel';
import { useEditorStore } from '../store/useEditorStore';
import { registerCustomSnippets } from '../utils/snippets';

// ==========================================
// 🤖 COMPONENT: Hexa Copilot AI Panel
// ==========================================
const AiCopilotPanel = () => {
  const { aiMessages, isAiTyping, sendAiMessage, codeErrors, askAiToFixErrors } = useEditorStore();
  const [prompt, setPrompt] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, isAiTyping]);

  const handleSend = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isAiTyping) {
      sendAiMessage(prompt);
      setPrompt('');
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-300 bg-[#0c0c0f]">
      {/* Header */}
      <div className="h-10 flex items-center justify-between px-4 border-b border-white/5 shrink-0 bg-[#0c0c0f]">
        <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase flex items-center gap-2">
          <Sparkles size={14} className="text-blue-400" /> Hexa Copilot
        </span>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10">
        {aiMessages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className="flex items-center gap-2 mb-1">
              {msg.role === 'user' ? (
                <><span className="text-[10px] text-gray-500">You</span><User size={12} className="text-gray-400" /></>
              ) : (
                <><Bot size={12} className="text-blue-400" /><span className="text-[10px] text-blue-400 font-medium">Hexa</span></>
              )}
            </div>
            <div className={`text-xs p-3 rounded-lg max-w-[95%] leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white/5 text-gray-300 rounded-tl-none border border-white/5 shadow-inner whitespace-pre-wrap'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        
        {isAiTyping && (
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-2 mb-1">
              <Bot size={12} className="text-blue-400" /><span className="text-[10px] text-blue-400 font-medium">Hexa is thinking...</span>
            </div>
            <div className="flex gap-1 p-3 bg-white/5 rounded-lg rounded-tl-none border border-white/5">
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ERROR TRACKING UI */}
      {codeErrors.length > 0 && (
        <div className="mx-3 mb-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg animate-in slide-in-from-bottom-2">
          <div className="flex items-center gap-2 text-red-400 text-xs font-semibold mb-2">
            <AlertCircle size={14} /> Detected {codeErrors.length} Error{codeErrors.length > 1 ? 's' : ''}
          </div>
          <button 
            onClick={askAiToFixErrors}
            disabled={isAiTyping}
            className="w-full flex items-center justify-center gap-2 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs rounded transition-colors disabled:opacity-50"
          >
            <Sparkles size={12} /> Auto-Fix with Hexa
          </button>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 bg-[#18181b] border-t border-white/5 shrink-0">
        <div className="relative flex items-center">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isAiTyping}
            placeholder="Ask anything about your code..."
            className="w-full bg-[#09090b] border border-white/10 rounded-full pl-4 pr-10 py-2.5 text-xs text-gray-200 outline-none focus:border-blue-500/50 transition-all placeholder-gray-600 disabled:opacity-50"
          />
          <button type="submit" disabled={!prompt.trim() || isAiTyping} className="absolute right-2 p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-full disabled:opacity-50 transition-colors shadow-[0_0_10px_rgba(37,99,235,0.4)]">
            <Send size={12} />
          </button>
        </div>
      </form>
    </div>
  );
};

// ==========================================
// COMPONENT: Cinematic Command Palette
// ==========================================
const CommandPalette = () => {
  const { isCommandPaletteOpen, closeCommandPalette, files, setActiveFile, openCreateModal, saveProjectToCloud } = useEditorStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isCommandPaletteOpen) { setSearchQuery(''); setSelectedIndex(0); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [isCommandPaletteOpen]);

  const allCommands = [
    { id: 'cmd-save', name: '> Save Project to Cloud', icon: <Save size={14} className="text-blue-400"/>, action: saveProjectToCloud },
    { id: 'cmd-new-file', name: '> Create New File', icon: <FilePlus size={14} className="text-emerald-400"/>, action: () => openCreateModal('file') },
    { id: 'cmd-new-folder', name: '> Create New Folder', icon: <FolderPlus size={14} className="text-yellow-400"/>, action: () => openCreateModal('folder') },
    ...files.filter(f => f.type === 'file').map(f => ({ id: f.id, name: f.name, icon: getFileIcon(f.name), action: () => { setActiveFile(f.id); closeCommandPalette(); } }))
  ];

  const filteredCommands = allCommands.filter(cmd => cmd.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') closeCommandPalette();
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex((p) => (p < filteredCommands.length - 1 ? p + 1 : p)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex((p) => (p > 0 ? p - 1 : p)); }
    if (e.key === 'Enter' && filteredCommands.length > 0) { e.preventDefault(); filteredCommands[selectedIndex].action(); }
  };

  if (!isCommandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={closeCommandPalette}>
      <div className="bg-[#121217] border border-white/10 rounded-xl w-[500px] shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden scale-in-95 animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center px-4 py-3 border-b border-white/5 bg-[#18181b]">
          <Search size={16} className="text-gray-500 mr-3" />
          <input ref={inputRef} value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setSelectedIndex(0); }} onKeyDown={handleKeyDown} placeholder="Type a command or search files..." className="w-full bg-transparent border-none text-sm text-gray-200 outline-none placeholder-gray-600" />
          <div className="flex items-center gap-1 text-[10px] text-gray-500 bg-white/5 px-2 py-1 rounded"><kbd>ESC</kbd></div>
        </div>
        <div className="max-h-[300px] overflow-y-auto p-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10">
          {filteredCommands.length === 0 ? <div className="p-4 text-xs text-center text-gray-500">No results found.</div> : (
            filteredCommands.map((cmd, index) => (
              <div key={cmd.id} onMouseEnter={() => setSelectedIndex(index)} onClick={() => cmd.action()} className={`flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors text-sm ${index === selectedIndex ? 'bg-blue-600/20 text-blue-400' : 'text-gray-400 hover:bg-white/5'}`}>
                {cmd.icon} <span className={cmd.name.startsWith('>') ? 'font-medium text-gray-200' : ''}>{cmd.name}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// COMPONENT: Cinematic Input Modal
// ==========================================
const CreateNodeModal = () => {
  const { createModal, closeCreateModal, createNode } = useEditorStore();
  const [name, setName] = useState('');
  const inputRef = useRef(null);

  useEffect(() => { if (createModal.isOpen) { setName(''); setTimeout(() => inputRef.current?.focus(), 50); } }, [createModal.isOpen]);

  if (!createModal.isOpen) return null;

  const handleSubmit = (e) => { e.preventDefault(); if (name.trim()) { createNode(name.trim(), createModal.type, createModal.parentId); closeCreateModal(); } };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0c0c0f] border border-white/10 rounded-xl w-96 shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden scale-in-95 animate-in zoom-in-95 duration-200">
        <div className="flex items-center px-4 py-3 border-b border-white/5 bg-[#18181b]">
          {createModal.type === 'file' ? <FilePlus size={16} className="text-blue-400 mr-2" /> : <FolderPlus size={16} className="text-emerald-400 mr-2" />}
          <span className="text-sm font-medium text-gray-200">Create New {createModal.type === 'file' ? 'File' : 'Folder'}</span>
        </div>
        <form onSubmit={handleSubmit} className="p-4">
          <input ref={inputRef} type="text" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && closeCreateModal()} placeholder={`e.g., ${createModal.type === 'file' ? 'index.html' : 'components'}`} className="w-full bg-[#000000] border border-white/10 rounded-md px-3 py-2 text-sm text-gray-200 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder-gray-600" />
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={closeCreateModal} className="text-xs font-medium text-gray-500 hover:text-gray-300">Cancel</button>
            <button type="submit" className="text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-md shadow-[0_0_15px_rgba(37,99,235,0.3)]">Create</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// COMPONENT: GitHub Source Control Panel
// ==========================================
const GithubPanel = () => {
  const { githubToken, setGithubToken, fetchGithubRepos, githubRepos, isFetchingGithub, importGithubRepo } = useEditorStore();
  const [tokenInput, setTokenInput] = useState('');

  useEffect(() => { if (githubToken && githubRepos.length === 0) fetchGithubRepos(); }, [githubToken, githubRepos.length, fetchGithubRepos]);

  const handleConnect = (e) => { e.preventDefault(); if (tokenInput.trim()) { setGithubToken(tokenInput.trim()); fetchGithubRepos(); } };

  if (!githubToken) {
    return (
      <div className="p-4 flex flex-col gap-4 animate-in fade-in duration-300">
        <div className="text-sm text-gray-300 font-medium flex items-center gap-2"><GitBranch size={16} className="text-purple-400" /> Connect GitHub</div>
        <p className="text-xs text-gray-500 leading-relaxed">Enter a Personal Access Token (Classic) to clone repositories directly into CloudCode Next.</p>
        <form onSubmit={handleConnect} className="flex flex-col gap-3">
          <input type="password" placeholder="ghp_xxxxxxxxxxxxxxxxx" value={tokenInput} onChange={(e) => setTokenInput(e.target.value)} className="w-full bg-[#000000] border border-white/10 rounded-md px-3 py-2 text-xs text-gray-200 outline-none focus:border-purple-500/50" />
          <button type="submit" className="w-full text-xs font-medium bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/30 text-purple-400 py-2 rounded-md shadow-[0_0_15px_rgba(168,85,247,0.1)]">Authenticate</button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-300">
      <div className="h-10 flex items-center justify-between px-4 border-b border-white/5 shrink-0 group">
        <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase flex items-center gap-2"><GitBranch size={14} className="text-purple-400" /> Repositories</span>
        <button onClick={() => setGithubToken('')} className="text-[10px] text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">Logout</button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10 hover:[&::-webkit-scrollbar-thumb]:bg-white/20">
        {isFetchingGithub ? <div className="text-xs text-gray-500 text-center mt-6 animate-pulse">Loading repositories...</div> : githubRepos.length === 0 ? <div className="text-xs text-gray-500 text-center mt-6">No repositories found.</div> : (
          githubRepos.map(repo => (
            <div key={repo.id} onClick={() => importGithubRepo(repo.full_name, repo.default_branch)} className="group p-2 rounded-md cursor-pointer hover:bg-white/5 border border-transparent hover:border-white/5 transition-all">
              <div className="text-sm text-gray-300 group-hover:text-purple-400 truncate transition-colors">{repo.name}</div>
              <div className="text-[10px] text-gray-600 truncate mt-0.5">{repo.full_name}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ==========================================
// HELPER: File Icon Selector
// ==========================================
const getFileIcon = (filename) => {
  if (filename.endsWith('.js') || filename.endsWith('.jsx')) return <FileType2 size={14} className="text-yellow-400" />;
  if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return <FileType2 size={14} className="text-blue-400" />;
  if (filename.endsWith('.json')) return <FileJson size={14} className="text-green-500" />;
  if (filename.endsWith('.css')) return <FileCode2 size={14} className="text-blue-300" />;
  if (filename.endsWith('.html')) return <FileCode2 size={14} className="text-orange-500" />;
  if (filename.endsWith('.py')) return <FileText size={14} className="text-yellow-500" />;
  return <FileText size={14} className="text-gray-400" />;
};

// ==========================================
// COMPONENT: Recursive File Tree Node
// ==========================================
const FileTreeNode = ({ fileId, level = 0 }) => {
  const { files, activeFileId, setActiveFile, getFilesByParentId, openCreateModal, deleteNode } = useEditorStore();
  const [isOpen, setIsOpen] = useState(level === 0);
  const file = files.find(f => f.id === fileId);
  if (!file) return null;

  const children = getFilesByParentId(file.id);
  const isFolder = file.type === 'folder';
  const isActive = activeFileId === file.id;

  const handleCreateClick = (e, type) => { e.stopPropagation(); openCreateModal(type, file.id); setIsOpen(true); };
  const handleDelete = (e) => { e.stopPropagation(); if (window.confirm(`Are you sure you want to delete ${file.name}?`)) deleteNode(file.id); };

  return (
    <div className="flex flex-col w-full">
      <div onClick={() => isFolder ? setIsOpen(!isOpen) : setActiveFile(file.id)} className={`group flex items-center justify-between py-1 px-2 cursor-pointer transition-colors select-none rounded-md ${isActive && !isFolder ? 'bg-blue-600/20 text-blue-400' : 'text-gray-400 hover:bg-white/5 hover:text-gray-300'}`} style={{ paddingLeft: `${(level * 12) + 8}px` }}>
        <div className="flex items-center gap-1.5 overflow-hidden">
          {isFolder ? (
            <>
              {isOpen ? <ChevronDown size={14} className="text-gray-500 shrink-0" /> : <ChevronRight size={14} className="text-gray-500 shrink-0" />}
              <Folder size={14} className={isOpen ? "text-blue-400 shrink-0" : "text-gray-500 shrink-0"} fill="currentColor" />
            </>
          ) : (
            <>
              <span className="w-3 shrink-0" />
              {getFileIcon(file.name)}
            </>
          )}
          <span className="text-sm truncate">{file.name}</span>
        </div>
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity pr-1">
          {isFolder && <><FilePlus size={13} className="text-gray-500 hover:text-white" onClick={(e) => handleCreateClick(e, 'file')} title="New File" /><FolderPlus size={13} className="text-gray-500 hover:text-white" onClick={(e) => handleCreateClick(e, 'folder')} title="New Folder" /></>}
          <Trash2 size={13} className="text-gray-500 hover:text-red-400" onClick={handleDelete} title="Delete" />
        </div>
      </div>
      {isFolder && isOpen && children.length > 0 && (
        <div className="flex flex-col w-full relative">
          <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-white/5" style={{ left: `${(level * 12) + 14}px` }} />
          {children.map(child => <FileTreeNode key={child.id} fileId={child.id} level={level + 1} />)}
        </div>
      )}
    </div>
  );
};

// ==========================================
// MAIN COMPONENT: Editor Workspace
// ==========================================
const EditorWorkspace = () => {
  const { activeFileId, updateFileContent, getActiveFile, getFilesByParentId, openCreateModal, saveProjectToCloud, isSaving, toggleCommandPalette } = useEditorStore();
  const activeFile = getActiveFile();
  const rootFiles = getFilesByParentId(null);

  const [activeSidebarView, setActiveSidebarView] = useState('EXPLORER'); 
  const [activePanel, setActivePanel] = useState('TERMINAL');

  const editorRef = useRef(null);
  const ydocRef = useRef(null);
  const providerRef = useRef(null);
  const bindingRef = useRef(null);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); toggleCommandPalette(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveProjectToCloud(); }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [toggleCommandPalette, saveProjectToCloud]);

  useEffect(() => {
    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;
    const provider = new WebrtcProvider('cloudcode-next-global-room', ydoc, { signaling: ['wss://signaling.yjs.dev', 'wss://y-webrtc-signaling-eu.herokuapp.com'] });
    providerRef.current = provider;
    provider.awareness.setLocalStateField('user', { name: `Dev-${Math.floor(Math.random() * 1000)}`, color: randomColor({ luminosity: 'light' }) });
    return () => { provider.disconnect(); ydoc.destroy(); };
  }, []);

  useEffect(() => {
    if (!editorRef.current || !ydocRef.current || !activeFile) return;
    if (bindingRef.current) bindingRef.current.destroy();
    const ytext = ydocRef.current.getText(activeFileId);
    if (ytext.toString() === '') ytext.insert(0, activeFile.content || '');
    bindingRef.current = new MonacoBinding(ytext, editorRef.current.getModel(), new Set([editorRef.current]), providerRef.current.awareness);
  }, [activeFileId, activeFile]);

  const handleEditorWillMount = (monaco) => registerCustomSnippets(monaco);
  const handleEditorDidMount = (editor) => { editorRef.current = editor; };

  return (
    <div className="flex flex-col h-screen w-full bg-[#09090b] text-gray-300 font-sans overflow-hidden selection:bg-blue-500/30">
      
      <CommandPalette />
      <CreateNodeModal />

      {/* --- TOP NAVIGATION BAR --- */}
      <div className="h-11 bg-[#09090b] border-b border-white/10 flex items-center justify-between px-4 shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-6">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56] cursor-pointer"></div>
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e] cursor-pointer"></div>
            <div className="w-3 h-3 rounded-full bg-[#27c93f] cursor-pointer"></div>
          </div>
          <div className="flex items-center text-xs text-gray-400 font-medium tracking-wide">
            <Cpu size={14} className="text-blue-500 mr-2" />
            <span>CloudCode Next</span>
            <span className="mx-2 text-gray-600">/</span>
            <span className="text-gray-200">AwesomeProject</span>
          </div>
        </div>

        <div onClick={toggleCommandPalette} className="hidden md:flex items-center bg-[#18181b] border border-white/5 hover:border-white/10 rounded-lg px-3 py-1.5 w-96 shadow-inner cursor-pointer transition-colors group">
          <Search size={14} className="text-gray-500 mr-2 group-hover:text-gray-400 transition-colors" />
          <span className="text-xs w-full text-gray-500">Search files, run commands...</span>
          <div className="flex items-center gap-1 text-[10px] text-gray-600 bg-black/50 px-1.5 py-0.5 rounded"><Command size={10} /><span>K</span></div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={saveProjectToCloud} disabled={isSaving} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer disabled:opacity-50">
            <Save size={14} /> {isSaving ? 'Saving...' : 'Save Cloud'}
          </button>
          <button className="flex items-center gap-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-600/30 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer">
            <Share2 size={14} /> Share
          </button>
          <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-md text-xs font-medium shadow-[0_0_15px_rgba(5,150,105,0.4)] transition-all cursor-pointer">
            <Play size={14} fill="currentColor" /> Run
          </button>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        
        {/* --- ACTIVITY BAR --- */}
        <div className="w-14 bg-[#09090b] border-r border-white/5 flex flex-col items-center py-4 z-10 shrink-0">
          <div className="flex flex-col gap-4 w-full items-center">
            
            {/* Explorer Icon */}
            <div className="relative group w-full flex justify-center cursor-pointer" onClick={() => setActiveSidebarView(activeSidebarView === 'EXPLORER' ? null : 'EXPLORER')}>
              {activeSidebarView === 'EXPLORER' && <div className="absolute left-0 w-0.5 h-full bg-white rounded-r-full"></div>}
              <Folder size={24} className={`${activeSidebarView === 'EXPLORER' ? 'text-white' : 'text-gray-500'} hover:text-white transition-colors`} />
            </div>
            
            {/* Search Icon */}
            <div className="relative group w-full flex justify-center cursor-pointer" onClick={toggleCommandPalette}>
              <Search size={24} className={`text-gray-500 hover:text-white transition-colors`} />
            </div>
            
            {/* GitHub Icon */}
            <div className="relative group w-full flex justify-center cursor-pointer" onClick={() => setActiveSidebarView(activeSidebarView === 'GITHUB' ? null : 'GITHUB')}>
               {activeSidebarView === 'GITHUB' && <div className="absolute left-0 w-0.5 h-full bg-purple-500 rounded-r-full"></div>}
              <GitBranch size={24} className={`${activeSidebarView === 'GITHUB' ? 'text-purple-400' : 'text-gray-500'} hover:text-purple-400 transition-colors`} />
            </div>

            {/* 🤖 HEXA COPILOT ICON */}
            <div className="relative group w-full flex justify-center cursor-pointer mt-4 pt-4 border-t border-white/5" onClick={() => setActiveSidebarView(activeSidebarView === 'COPILOT' ? null : 'COPILOT')}>
               {activeSidebarView === 'COPILOT' && <div className="absolute left-0 w-0.5 h-full bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>}
              <Sparkles size={24} className={`${activeSidebarView === 'COPILOT' ? 'text-blue-400' : 'text-gray-500'} hover:text-blue-400 transition-all ${activeSidebarView === 'COPILOT' ? 'drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]' : ''}`} />
            </div>

          </div>
        </div>

        {/* --- DYNAMIC SIDEBAR PANELS --- */}
        {activeSidebarView && (
          <div className="w-72 bg-[#0c0c0f] border-r border-white/5 flex flex-col shrink-0 transition-all duration-300">
            {activeSidebarView === 'EXPLORER' && (
              <>
                <div className="h-10 flex items-center justify-between px-4 text-xs font-semibold tracking-wider text-gray-400 uppercase group shrink-0 border-b border-white/5">
                  <span>Explorer</span>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <FilePlus size={14} className="hover:text-white cursor-pointer" onClick={() => openCreateModal('file')} title="New File" />
                    <FolderPlus size={14} className="hover:text-white cursor-pointer" onClick={() => openCreateModal('folder')} title="New Folder" />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto overflow-x-hidden pt-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10 hover:[&::-webkit-scrollbar-thumb]:bg-white/20">
                  {rootFiles.map((file) => <FileTreeNode key={file.id} fileId={file.id} level={0} />)}
                </div>
              </>
            )}
            {activeSidebarView === 'GITHUB' && <GithubPanel />}
            {activeSidebarView === 'COPILOT' && <AiCopilotPanel />}
          </div>
        )}

        {/* --- MAIN CONTENT AREA --- */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#000000]">
          <div className="flex-1 flex min-h-0 relative">
            <div className="w-1/2 flex flex-col min-h-0 border-r border-white/5 relative">
              <div className="flex bg-[#09090b] h-10 border-b border-white/5 overflow-x-auto shrink-0">
                {activeFile && (
                  <div className="flex bg-[#0c0c0f] items-center px-4 py-2 border-t border-t-blue-500 border-r border-white/5 text-sm cursor-pointer min-w-max">
                    {getFileIcon(activeFile.name)}
                    <span className="text-white ml-2">{activeFile.name}</span>
                    <X size={14} className="ml-3 text-gray-500 hover:text-white rounded hover:bg-white/20 p-0.5" onClick={() => updateFileContent(activeFile.id, activeFile.content)} />
                  </div>
                )}
              </div>

              <div className="flex-1 w-full relative pt-2">
                {activeFile ? (
                  <Editor
                    height="100%"
                    language={activeFile.language || 'plaintext'}
                    theme="vs-dark"
                    beforeMount={handleEditorWillMount}
                    onChange={(value) => updateFileContent(activeFile.id, value)}
                    onMount={handleEditorDidMount}
                    
                    // 🚀 CATCH MONACO ERRORS FOR AI
                    onValidate={(markers) => {
                      const errors = markers
                        .filter(marker => marker.severity === 8)
                        .map(marker => `Line ${marker.startLineNumber}: ${marker.message}`);
                      useEditorStore.getState().setCodeErrors(errors);
                    }}

                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                      wordWrap: 'on',
                      padding: { top: 16 },
                      smoothScrolling: true,
                      quickSuggestions: { other: true, comments: false, strings: false },
                      snippetSuggestions: 'top',
                      suggestOnTriggerCharacters: true,
                      tabCompletion: 'on',
                      wordBasedSuggestions: 'all',
                    }}
                    className="absolute inset-0"
                  />
                ) : (
                  <div className="flex-1 h-full flex items-center justify-center text-gray-600">Select a file to start editing.</div>
                )}
              </div>
            </div>

            <div className="w-1/2 flex flex-col min-h-0 relative">
               <PreviewPanel />
            </div>
          </div>

          <div className="h-64 border-t border-white/10 bg-[#09090b] flex flex-col shrink-0 relative">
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
            <div className="flex-1 overflow-hidden relative">
              {activePanel === 'TERMINAL' && <TerminalPanel />}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default EditorWorkspace;