import React, { useEffect, useRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css'; // Required for xterm to render correctly

const TerminalPanel = () => {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    // Initialize xterm.js with our custom dark theme
    const term = new Terminal({
      theme: {
        background: '#09090b', // Matches our panel background
        foreground: '#e4e4e7',
        cursor: '#3b82f6',     // Blue cursor
        selectionBackground: '#2563eb40',
        black: '#000000',
        red: '#ef4444',
        green: '#22c55e',
        yellow: '#eab308',
        blue: '#3b82f6',
        magenta: '#d946ef',
        cyan: '#06b6d4',
        white: '#ffffff',
      },
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: 13,
      cursorBlink: true,
    });

    // The FitAddon makes the terminal fill the container
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);

    // Open terminal inside the div
    term.open(terminalRef.current);
    
    // Crucial: Wait a tiny bit for the DOM to settle before fitting
    setTimeout(() => {
      fitAddon.fit();
    }, 10);

    // Write initial welcome text
    term.writeln('\x1b[1;36m>\x1b[0m \x1b[1;1mCloudCode Next Terminal Initialized.\x1b[0m');
    term.writeln('\x1b[1;33m>\x1b[0m Local shell environment ready.');
    term.write('\r\n\x1b[1;32mcloudcode@workspace:~/project$\x1b[0m ');

    // Basic local echo functionality (makes it type-able)
    term.onData((data) => {
      const code = data.charCodeAt(0);
      if (code === 13) { 
        // Enter key pressed
        term.write('\r\n\x1b[1;32mcloudcode@workspace:~/project$\x1b[0m ');
      } else if (code === 127) { 
        // Backspace key pressed
        term.write('\b \b');
      } else {
        // Normal typing
        term.write(data);
      }
    });

    xtermRef.current = term;

    // Handle window resizing
    const handleResize = () => {
      fitAddon.fit();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      term.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full p-2 pl-4 overflow-hidden relative">
      <div ref={terminalRef} className="w-full h-full absolute inset-0 pl-2 pt-2" />
    </div>
  );
};

export default TerminalPanel;