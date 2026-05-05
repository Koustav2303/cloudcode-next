import { create } from 'zustand';

// Initial mock data using the Adjacency List model
const initialFiles = [
  { id: 'root-1', type: 'file', name: 'server.js', parentId: null, language: 'javascript', content: `// 🚀 CloudCode Next Server\nconst express = require('express');\nconst app = express();\n\napp.get('/', (req, res) => {\n  res.send('<h1>Hello from CloudCode Next WebContainer!</h1>');\n});\n\napp.listen(5000, () => console.log('Server running...'));` },
  { id: 'root-2', type: 'file', name: 'package.json', parentId: null, language: 'json', content: `{\n  "name": "cloudcode-project",\n  "version": "1.0.0",\n  "scripts": {\n    "dev": "node server.js"\n  },\n  "dependencies": {\n    "express": "^4.18.2"\n  }\n}` },
  { id: 'dir-1', type: 'folder', name: 'src', parentId: null, content: '' },
  { id: 'dir-2', type: 'folder', name: 'components', parentId: 'dir-1', content: '' },
  { id: 'file-1', type: 'file', name: 'App.jsx', parentId: 'dir-1', language: 'javascript', content: `import React from 'react';\n\nexport default function App() {\n  return <h1>Hello CloudCode Next!</h1>;\n}` },
  { id: 'file-2', type: 'file', name: 'Editor.jsx', parentId: 'dir-2', language: 'javascript', content: `// Editor Component Logic` }
];

export const useEditorStore = create((set, get) => ({
  // --- STATE ---
  files: initialFiles,
  activeFileId: 'root-1',
  previewUrl: null,

  // --- ACTIONS ---
  setActiveFile: (id) => set({ activeFileId: id }),
  setPreviewUrl: (url) => set({ previewUrl: url }),

  updateFileContent: (id, newContent) => set((state) => ({
    files: state.files.map((file) => 
      file.id === id ? { ...file, content: newContent } : file
    )
  })),

  // --- HELPERS ---
  getActiveFile: () => {
    const { files, activeFileId } = get();
    return files.find((f) => f.id === activeFileId);
  },

  getFilesByParentId: (parentId) => {
    return get().files.filter((f) => f.parentId === parentId);
  }
}));