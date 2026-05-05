import React from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { RefreshCw, ExternalLink, Globe } from 'lucide-react';

const PreviewPanel = () => {
  const { previewUrl } = useEditorStore();

  return (
    <div className="flex flex-col w-full h-full bg-white overflow-hidden">
      
      {/* Mock Browser Top Bar */}
      <div className="h-10 bg-[#18181b] border-b border-white/10 flex items-center px-4 gap-3 shrink-0 shadow-sm">
        <div className="flex gap-2 mr-2">
          <div className="w-2.5 h-2.5 rounded-full bg-gray-600"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-gray-600"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-gray-600"></div>
        </div>
        
        {/* Address Bar */}
        <div className="flex-1 bg-[#09090b] border border-white/5 rounded-md h-6 flex items-center px-3 text-xs text-gray-400 font-mono truncate">
          <Globe size={12} className="mr-2 text-gray-500" />
          {previewUrl || 'Waiting for server port...'}
        </div>
        
        {/* Browser Actions */}
        <div className="flex items-center gap-3 text-gray-500">
          <RefreshCw 
            size={14} 
            className={`transition-colors ${previewUrl ? 'cursor-pointer hover:text-white' : 'opacity-50 cursor-not-allowed'}`}
            onClick={() => {
              if (previewUrl) {
                const iframe = document.getElementById('preview-iframe');
                if (iframe) iframe.src = iframe.src;
              }
            }} 
          />
          <a href={previewUrl} target="_blank" rel="noreferrer" className={previewUrl ? 'hover:text-white' : 'pointer-events-none opacity-50'}>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Iframe Viewport */}
      <div className="flex-1 relative bg-white">
        {previewUrl ? (
          <iframe 
            id="preview-iframe"
            src={previewUrl} 
            className="w-full h-full border-none" 
            title="Live Preview" 
            allow="cross-origin-isolated"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full bg-[#0c0c0f] text-gray-500 text-sm">
            <Globe size={32} className="mb-3 text-gray-700" />
            <p>No preview detected.</p>
            <p className="text-xs text-gray-600 mt-1">Run a server (e.g., node server.js) in the terminal.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewPanel;