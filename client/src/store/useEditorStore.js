import { create } from 'zustand';

const initialFiles = [
  { id: 'root-1', type: 'file', name: 'server.js', parentId: null, language: 'javascript', content: '// 🚀 CloudCode Next Server\nconst express = require(\'express\');\nconst app = express();\n\napp.get(\'/\', (req, res) => {\n  res.send(\'<h1>Hello from CloudCode Next!</h1>\');\n});\n\napp.listen(5000, () => console.log(\'Server running...\'));' },
  { id: 'root-2', type: 'file', name: 'package.json', parentId: null, language: 'json', content: '{\n  "name": "cloudcode-project",\n  "version": "1.0.0",\n  "scripts": {\n    "dev": "node server.js"\n  },\n  "dependencies": {\n    "express": "^4.18.2"\n  }\n}' },
];

export const useEditorStore = create((set, get) => ({
  // --- STATE ---
  projectId: 'demo-project-123', // Hardcoded for now, would be dynamic in production
  files: initialFiles,
  activeFileId: 'root-1',
  previewUrl: null,
  isSaving: false,

  // --- ACTIONS ---
  setActiveFile: (id) => set({ activeFileId: id }),
  setPreviewUrl: (url) => set({ previewUrl: url }),

  updateFileContent: (id, newContent) => set((state) => ({
    files: state.files.map((file) => 
      file.id === id ? { ...file, content: newContent } : file
    )
  })),

  // NEW: Save to MongoDB Backend
  saveProjectToCloud: async () => {
    const { projectId, files } = get();
    set({ isSaving: true });

    try {
      const response = await fetch('http://localhost:3001/api/projects/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: projectId,
          name: 'My Awesome Project',
          files: files
        })
      });

      if (!response.ok) throw new Error('Network response was not ok');
      console.log('✅ Project saved to MongoDB!');
      
    } catch (error) {
      console.error('❌ Failed to save project:', error);
    } finally {
      set({ isSaving: false });
    }
  },

  // --- HELPERS ---
  getActiveFile: () => {
    const { files, activeFileId } = get();
    return files.find((f) => f.id === activeFileId);
  },

  getFilesByParentId: (parentId) => {
    return get().files.filter((f) => f.parentId === parentId);
  }
}));