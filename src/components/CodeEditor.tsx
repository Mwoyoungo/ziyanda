import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs/components/prism-core';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  onRun: () => void;
  language?: 'python' | 'javascript';
}

const CodeEditor: React.FC<CodeEditorProps> = ({ code, onChange, onRun, language = 'python' }) => {
  const [copied, setCopied] = useState(false);

  const getSampleCode = () => {
    if (language === 'javascript') {
      return `// ⚡ Welcome to your JavaScript coding playground!
// AI will give you challenges - write your solutions here

// Example: Variables challenge
let x = 5;
let y = 10;
x = y + 3;

// Answer: What is the value of x now?
console.log(\`The value of x is: \${x}\`);

// 💡 Tip: Use console.log() statements to test your solutions!
`;
    }
    
    return `# 🐍 Welcome to your Python coding playground!
# AI will give you challenges - write your solutions here

# Example: Variables challenge
x = 5
y = 10
x = y + 3

# Answer: What is the value of x now?
print(f"The value of x is: {x}")

# 💡 Tip: Use print() statements to test your solutions!
`;
  };

  const sampleCode = getSampleCode();

  useEffect(() => {
    if (!code) {
      onChange(sampleCode);
    }
  }, [language]); // Re-run when language changes

  const handleReset = () => {
    onChange(sampleCode);
    toast.success('🔄 Code reset to template!');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('📋 Code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy code');
    }
  };

  const handleSubmit = () => {
    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }
    
    onRun();
    toast.success('📤 Code sent to AI for review!');
  };

  const highlightCode = (code: string) => {
    try {
      if (language === 'javascript') {
        // Ensure JavaScript language is available
        if (languages.javascript) {
          return highlight(code, languages.javascript, 'javascript');
        } else {
          // Fallback to basic highlighting if JavaScript isn't loaded
          return code;
        }
      } else {
        // Python highlighting
        if (languages.python) {
          return highlight(code, languages.python, 'python');
        } else {
          return code;
        }
      }
    } catch (error) {
      console.error('Syntax highlighting error:', error);
      return code; // Fallback to plain text if highlighting fails
    }
  };

  useEffect(() => {
    // Add custom CSS for syntax highlighting
    const style = document.createElement('style');
    style.textContent = `
      .code-editor {
        font-family: 'Fira Code', 'Monaco', 'Cascadia Code', 'Roboto Mono', monospace !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
        background: #2d3748 !important;
        color: #e2e8f0 !important;
        border: none !important;
        outline: none !important;
      }
      
      .code-editor textarea {
        font-family: 'Fira Code', 'Monaco', 'Cascadia Code', 'Roboto Mono', monospace !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
        background: transparent !important;
        color: #e2e8f0 !important;
        caret-color: #fbbf24 !important;
      }
      
      .code-editor pre {
        font-family: 'Fira Code', 'Monaco', 'Cascadia Code', 'Roboto Mono', monospace !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
        background: transparent !important;
      }

      .token.keyword {
        color: #f78c6c !important;
        font-weight: bold !important;
      }
      
      .token.string {
        color: #c3e88d !important;
      }
      
      .token.comment {
        color: #546e7a !important;
        font-style: italic !important;
      }
      
      .token.number {
        color: #f78c6c !important;
      }
      
      .token.function {
        color: #82aaff !important;
      }
      
      .token.operator {
        color: #89ddff !important;
      }
      
      .token.punctuation {
        color: #89ddff !important;
      }
      
      .token.builtin {
        color: #ffcb6b !important;
      }
      
      .token.class-name {
        color: #ffcb6b !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const languageInfo = language === 'python' 
    ? { name: 'Python Editor 🐍', emoji: '🐍', lang: 'Python' }
    : { name: 'JavaScript Editor ⚡', emoji: '⚡', lang: 'JavaScript' };

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="p-4 border-b border-border bg-muted">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gradient">{languageInfo.name}</h2>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={handleSubmit}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold"
          >
            <Play className="w-4 h-4 mr-2" />
            Submit Answer 🚀
          </Button>
          
          <Button
            onClick={handleReset}
            variant="outline"
            className="border-yellow-500/20 hover:bg-yellow-500/10"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          
          <Button
            onClick={handleCopy}
            variant="outline"
            className="border-blue-500/20 hover:bg-blue-500/10"
          >
            {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
            {copied ? 'Copied!' : 'Copy'}
          </Button>
        </div>
      </div>

      <div className="flex-1 relative bg-[#2d3748] overflow-hidden">
        <Editor
          value={code}
          onValueChange={onChange}
          highlight={highlightCode}
          padding={20}
          className="code-editor h-full w-full"
          style={{
            fontFamily: '"Fira Code", "Monaco", "Cascadia Code", "Roboto Mono", monospace',
            fontSize: '14px',
            lineHeight: '1.6',
            background: '#2d3748',
            color: '#e2e8f0',
            minHeight: '100%',
            tabSize: 4,
          }}
          textareaId="code-editor"
          placeholder={`// Write your ${languageInfo.lang} solution here... ${languageInfo.emoji}`}
        />
        
        <div className="absolute bottom-4 right-4 text-xs text-muted-foreground bg-muted/80 px-2 py-1 rounded backdrop-blur-sm">
          Lines: {code.split('\n').length} | Characters: {code.length}
        </div>
      </div>

      <div className="p-4 border-t border-border bg-muted/50">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>{languageInfo.lang} Editor Ready</span>
          </div>
          <span>•</span>
          <span className="flex items-center gap-1">
            {languageInfo.emoji} <span>Syntax highlighting enabled</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;
