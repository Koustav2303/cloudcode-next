import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

// Import WebContainer Utilities and Zustand Store
import { bootWebContainer, mountFilesToContainer } from '../utils/webcontainer';
import { useEditorStore } from '../store/useEditorStore';

const TerminalPanel = () => {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const shellProcessRef = useRef(null);
  const [isBooted, setIsBooted] = useState(false);
  const { files } = useEditorStore(); 

  useEffect(() => {
    if (!terminalRef.current) return;

    // 1. Initialize xterm.js (Visual Interface)
    const term = new Terminal({
      theme: { background: '#09090b', foreground: '#e4e4e7', cursor: '#3b82f6' },
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: 13,
      cursorBlink: true,
      convertEol: true, // Crucial for proper line breaks from WebContainers
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    
    // Fit to container after a tiny delay
    setTimeout(() => {
      fitAddon.fit();
    }, 10);
    
    xtermRef.current = term;

    term.writeln('\x1b[1;36m>\x1b[0m \x1b[1;1mStarting CloudCode Next WebContainer Engine...\x1b[0m');

    // 2. Boot WebContainer & Spawn Shell (The Brains)
    const startShell = async () => {
      try {
        const webcontainerInstance = await bootWebContainer();
        term.writeln('\x1b[1;32m>\x1b[0m \x1b[1;1mEngine Booted.\x1b[0m');
        
        // Mount initial file system from Zustand
        term.writeln('\x1b[1;33m>\x1b[0m \x1b[1;1mMounting Virtual Workspace...\x1b[0m');
        await mountFilesToContainer(webcontainerInstance, useEditorStore.getState().files);

        // Spawn a JSH (JavaScript Shell) process
        const shellProcess = await webcontainerInstance.spawn('jsh', {
          terminal: { cols: term.cols, rows: term.rows },
        });
        shellProcessRef.current = shellProcess;

        // PIPE OUT: Send WebContainer output -> to -> xterm.js
        shellProcess.output.pipeTo(
          new WritableStream({
            write(data) {
              term.write(data);
            },
          })
        );

        // PIPE IN: Send xterm.js keystrokes -> to -> WebContainer
        const input = shellProcess.input.getWriter();
        term.onData((data) => {
          input.write(data);
        });

        setIsBooted(true);
      } catch (error) {
        term.writeln(`\r\n\x1b[1;31m[System Error] Failed to boot engine: ${error.message}\x1b[0m`);
      }
    };

    startShell();

    // 3. Handle Window Resizing
    const handleResize = () => {
      fitAddon.fit();
      if (shellProcessRef.current) {
         shellProcessRef.current.resize({ cols: term.cols, rows: term.rows });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      term.dispose();
    };
  }, []); // Only run once on mount

  // 4. Auto-Sync Zustand Files to WebContainer (Debounced)
  useEffect(() => {
    if (!isBooted) return;

    const syncFiles = async () => {
      try {
        const webcontainerInstance = await bootWebContainer();
        // Overwrite the container's files whenever you type in the Monaco Editor
        await mountFilesToContainer(webcontainerInstance, files);
      } catch (error) {
        console.error("Failed to sync files to container:", error);
      }
    };
    
    // Wait 1 second after you stop typing before syncing to avoid freezing the UI
    const timeout = setTimeout(() => {
      syncFiles();
    }, 1000);

    return () => clearTimeout(timeout);
  }, [files, isBooted]);

  return (
    <div className="w-full h-full p-2 pl-4 overflow-hidden relative">
      <div ref={terminalRef} className="w-full h-full absolute inset-0 pl-2 pt-2" />
    </div>
  );
};

export default TerminalPanel;