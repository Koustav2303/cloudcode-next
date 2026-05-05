import { WebContainer } from '@webcontainer/api';
import { useEditorStore } from '../store/useEditorStore';

/** @type {import('@webcontainer/api').WebContainer}  */
let webcontainerInstance = null;
let bootPromise = null; // Tracks the booting state to prevent React StrictMode double-boots

// ==========================================
// 1. Boot Engine (Singleton Pattern)
// ==========================================
export const bootWebContainer = async () => {
  // SAFETY CHECK: Ensure browser security headers are active
  if (!window.crossOriginIsolated) {
    throw new Error(
      "Browser security headers missing! Check your vite.config.js for COOP/COEP headers and do a Hard Refresh."
    );
  }

  // If it's already fully booted, return the instance
  if (webcontainerInstance) return webcontainerInstance;
  
  // If it is currently booting, wait for that process to finish
  if (bootPromise) return bootPromise;

  console.log('Booting WebContainer...');
  bootPromise = WebContainer.boot().then(instance => {
    webcontainerInstance = instance;
    console.log('WebContainer Booted Successfully!');

    // Catch when a web server (like Express or Vite) starts inside the WebContainer
    instance.on('server-ready', (port, url) => {
      console.log(`Live Preview Server Ready on port ${port}: ${url}`);
      // Send the dynamic URL to the Zustand store so the PreviewPanel can render it
      useEditorStore.getState().setPreviewUrl(url);
    });

    return instance;
  });

  return bootPromise;
};

// ==========================================
// 2. Get Engine (Synchronous getter)
// ==========================================
export const getWebContainer = () => {
  if (!webcontainerInstance) {
    throw new Error('WebContainer is not booted yet.');
  }
  return webcontainerInstance;
};

// ==========================================
// 3. Mount Files (Zustand -> WebContainer API)
// ==========================================
export const mountFilesToContainer = async (container, zustandFiles) => {
  const tree = {};

  // Helper to recursively find the full path of a file from our flat Zustand structure
  const getPath = (fileId) => {
    const file = zustandFiles.find(f => f.id === fileId);
    if (!file) return null;
    
    if (!file.parentId) return file.name;
    const parentPath = getPath(file.parentId);
    return parentPath ? `${parentPath}/${file.name}` : file.name;
  };

  // Build the hierarchical tree object expected by WebContainers
  zustandFiles.forEach(file => {
    if (file.type === 'file') {
      const fullPath = getPath(file.id);
      if (!fullPath) return;

      const pathParts = fullPath.split('/');
      let currentLevel = tree;
      
      // Traverse and build nested directories in the tree object
      for (let i = 0; i < pathParts.length - 1; i++) {
        const part = pathParts[i];
        if (!currentLevel[part]) currentLevel[part] = { directory: {} };
        currentLevel = currentLevel[part].directory;
      }
      
      // Add the actual file content at the deepest level
      const fileName = pathParts[pathParts.length - 1];
      currentLevel[fileName] = {
        file: { contents: file.content || '' }
      };
    }
  });

  console.log('Syncing files to WebContainer...');
  await container.mount(tree);
};