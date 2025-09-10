'use client';

import { useState, useRef } from 'react';
import { Copy, Check } from 'lucide-react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  readOnly?: boolean;
}

export default function CodeEditor({ 
  value, 
  onChange, 
  placeholder = "Enter your K6 script here...", 
  rows = 20, 
  readOnly = false 
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (readOnly) return;
    
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const newValue = value.substring(0, start) + '  ' + value.substring(end);
        onChange(newValue);
        
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        }, 0);
      }
    }
  };

  const handleCopy = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="relative group">
      {/* Copy button */}
      {value && (
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 z-10 p-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          title="Copy to clipboard"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      )}
      
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => !readOnly && onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        readOnly={readOnly}
        className={`
          w-full p-4 border rounded-lg font-mono text-sm leading-relaxed resize-y transition-colors duration-200
          ${readOnly 
            ? 'bg-gray-800 text-gray-200 border-gray-600 cursor-default' 
            : 'bg-gray-900 text-gray-100 border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          }
          placeholder-gray-400
          scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800
        `}
        style={{
          fontFamily: 'Monaco, Menlo, "Ubuntu Mono", "Courier New", monospace',
          fontSize: '14px',
          lineHeight: '1.6',
          tabSize: 2
        }}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
      />
      
      {/* Status indicator */}
      <div className="absolute bottom-2 right-2 text-xs text-gray-500">
        {value.split('\n').length} lines
      </div>
    </div>
  );
}