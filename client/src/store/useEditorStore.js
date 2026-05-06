import { create } from 'zustand';

const getLanguageFromExtension = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  const map = { js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', json: 'json', html: 'html', css: 'css', py: 'python', md: 'markdown' };
  return map[ext] || 'plaintext';
};

const initialFiles = [
  { id: 'root-1', type: 'file', name: 'server.js', parentId: null, language: 'javascript', content: '// 🚀 CloudCode Next Server\nconst express = require(\'express\');\nconst app = express();\n\napp.get(\'/\', (req, res) => {\n  res.send(\'<h1>Hello from CloudCode Next!</h1>\');\n});\n\napp.listen(5000, () => console.log(\'Server running...\'));' },
];

export const useEditorStore = create((set, get) => ({
  projectId: 'demo-project-123',
  files: initialFiles,
  activeFileId: 'root-1',
  previewUrl: null,
  isSaving: false,
  createModal: { isOpen: false, type: 'file', parentId: null },
  isCommandPaletteOpen: false,

  // ==========================================
  // 🤖 HEXA COPILOT ENGINE
  // ==========================================
  aiMessages: [{ role: 'assistant', text: "Hello! I'm Hexa Copilot. I can see the code you're currently working on. How can I help?" }],
  isAiTyping: false,
  
  // Auto-Error Tracking State
  codeErrors: [],
  setCodeErrors: (errors) => set({ codeErrors: errors }),

  askAiToFixErrors: () => {
    const { codeErrors, sendAiMessage } = get();
    if (codeErrors.length === 0) return;

    const errorList = codeErrors.map(e => `- ${e}`).join('\n');
    const prompt = `I have the following syntax errors in my code:\n${errorList}\n\nCan you explain why this is happening and provide the corrected code?`;
    
    sendAiMessage(prompt);
  },

  sendAiMessage: async (prompt) => {
    const { getActiveFile, aiMessages } = get();
    const activeFile = getActiveFile();
    
    set({ aiMessages: [...aiMessages, { role: 'user', text: prompt }], isAiTyping: true });

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
      const response = await fetch(`${backendUrl}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          fileContent: activeFile ? activeFile.content : '',
          fileName: activeFile ? activeFile.name : 'No active file'
        })
      });

      const data = await response.json();
      
      set((state) => ({ 
        aiMessages: [...state.aiMessages, { role: 'assistant', text: data.text }],
        isAiTyping: false 
      }));

    } catch (error) {
      set((state) => ({ 
        aiMessages: [...state.aiMessages, { role: 'assistant', text: 'Error connecting to AI server.' }],
        isAiTyping: false 
      }));
    }
  },

  // ==========================================
  // GITHUB ENGINE
  // ==========================================
  githubToken: localStorage.getItem('github_pat') || '',
  githubRepos: [],
  isFetchingGithub: false,

  setGithubToken: (token) => { localStorage.setItem('github_pat', token); set({ githubToken: token }); },

  fetchGithubRepos: async () => {
    const { githubToken } = get();
    if (!githubToken) return;
    set({ isFetchingGithub: true });
    try {
      const response = await fetch('https://api.github.com/user/repos?sort=updated&per_page=20', { headers: { 'Authorization': `Bearer ${githubToken}` }});
      if (!response.ok) throw new Error('Invalid Token');
      set({ githubRepos: await response.json() });
    } catch (error) { console.error(error); } finally { set({ isFetchingGithub: false }); }
  },

  importGithubRepo: async (repoFullName, branch = 'main') => {
    const { githubToken } = get();
    set({ isFetchingGithub: true });
    try {
      const treeResponse = await fetch(`https://api.github.com/repos/${repoFullName}/git/trees/${branch}?recursive=1`, { headers: { 'Authorization': `Bearer ${githubToken}` }});
      const treeData = await treeResponse.json();
      if (!treeData.tree) throw new Error('Could not fetch tree');

      set({ files: [], activeFileId: null });
      const pathMap = { '': null };

      // 1. Map all folders first
      treeData.tree.filter(item => item.type === 'tree').forEach(folder => {
        const parts = folder.path.split('/'); 
        const name = parts.pop(); 
        const parentPath = parts.join('/');
        const id = `folder-${folder.sha}`; 
        pathMap[folder.path] = id;
        
        set(state => ({ files: [...state.files, { id, type: 'folder', name, parentId: pathMap[parentPath] }] }));
      });

      // 2. Map all files
      const filePromises = treeData.tree.filter(item => item.type === 'blob').map(async (file) => {
        const parts = file.path.split('/'); 
        const name = parts.pop(); 
        const parentPath = parts.join('/');
        const id = `file-${file.sha}`;
        
        if (file.path.includes('node_modules') || file.path.includes('.git')) return;
        
        const rawResponse = await fetch(`https://raw.githubusercontent.com/${repoFullName}/${branch}/${file.path}`, { headers: { 'Authorization': `Bearer ${githubToken}` }});
        
        const content = await rawResponse.text();
        
        set(state => ({ 
          files: [...state.files, { id, type: 'file', name, parentId: pathMap[parentPath], content: content, language: getLanguageFromExtension(name) }] 
        }));
      });

      await Promise.all(filePromises);
    } catch (error) { 
      alert('Failed to import repository.'); 
    } finally { 
      set({ isFetchingGithub: false }); 
    }
  },

  // --- ACTIONS ---
  setActiveFile: (id) => set({ activeFileId: id }),
  setPreviewUrl: (url) => set({ previewUrl: url }),
  
  updateFileContent: (id, newContent) => set((state) => ({ 
    files: state.files.map((f) => f.id === id ? { ...f, content: newContent } : f) 
  })),
  
  openCreateModal: (type, parentId = null) => set({ createModal: { isOpen: true, type, parentId }, isCommandPaletteOpen: false }),
  closeCreateModal: () => set({ createModal: { isOpen: false, type: 'file', parentId: null } }),
  toggleCommandPalette: () => set((state) => ({ isCommandPaletteOpen: !state.isCommandPaletteOpen })),
  closeCommandPalette: () => set({ isCommandPaletteOpen: false }),
  
  createNode: (name, type, parentId = null) => {
    const id = `${type}-${Date.now()}`;
    const newNode = { id, type, name, parentId, ...(type === 'file' && { content: '', language: getLanguageFromExtension(name) }) };
    set((state) => ({ files: [...state.files, newNode] }));
    if (type === 'file') get().setActiveFile(id);
  },
  
  deleteNode: (id) => {
    set((state) => {
      const newFiles = state.files.filter(f => f.id !== id && f.parentId !== id);
      return { files: newFiles, activeFileId: state.activeFileId === id ? null : state.activeFileId };
    });
  },
  
  saveProjectToCloud: async () => {
    const { projectId, files } = get();
    set({ isSaving: true, isCommandPaletteOpen: false });
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
      await fetch(`${backendUrl}/api/projects/save`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, name: 'Project', files }) });
    } catch (error) { console.error(error); } finally { set({ isSaving: false }); }
  },
  
  getActiveFile: () => { const { files, activeFileId } = get(); return files.find((f) => f.id === activeFileId); },
  getFilesByParentId: (parentId) => get().files.filter((f) => f.parentId === parentId)
}));