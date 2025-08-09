
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Terminal, AlertCircle, CheckCircle, Info, X } from 'lucide-react';

interface ConsoleOutput {
  id: string;
  type: 'log' | 'error' | 'warn' | 'info' | 'success';
  message: string;
  timestamp: Date;
}

interface OutputConsoleProps {
  isVisible: boolean;
  onClose: () => void;
}

const OutputConsole: React.FC<OutputConsoleProps> = ({ isVisible, onClose }) => {
  const [outputs, setOutputs] = useState<ConsoleOutput[]>([
    {
      id: '1',
      type: 'info',
      message: '🎯 Console ready! Run your code to see output here.',
      timestamp: new Date(),
    }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addOutput = (type: ConsoleOutput['type'], message: string) => {
    const newOutput: ConsoleOutput = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date(),
    };
    setOutputs(prev => [...prev, newOutput]);
  };

  const clearConsole = () => {
    setOutputs([]);
  };

  const getIcon = (type: ConsoleOutput['type']) => {
    switch (type) {
      case 'error': return <AlertCircle className="w-4 h-4 text-red-400" />;
      case 'warn': return <AlertCircle className="w-4 h-4 text-yellow-400" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'info': return <Info className="w-4 h-4 text-blue-400" />;
      default: return <Terminal className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTextColor = (type: ConsoleOutput['type']) => {
    switch (type) {
      case 'error': return 'text-red-300';
      case 'warn': return 'text-yellow-300';
      case 'success': return 'text-green-300';
      case 'info': return 'text-blue-300';
      default: return 'text-foreground';
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [outputs]);

  // Simulate code execution output
  useEffect(() => {
    const timer = setTimeout(() => {
      if (outputs.length === 1) {
        addOutput('log', '> Waiting for code execution...');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="h-64 border-t border-border bg-card flex flex-col">
      <div className="p-3 border-b border-border bg-muted flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-accent" />
          <h3 className="font-semibold text-accent">Console Output</h3>
          <div className="px-2 py-1 bg-accent/20 rounded text-xs font-mono">
            {outputs.length}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={clearConsole}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-red-500/20"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div ref={scrollRef} className="p-3 space-y-2 font-mono text-sm">
          {outputs.map((output) => (
            <div
              key={output.id}
              className="flex items-start gap-3 p-2 rounded hover:bg-muted/50 transition-colors"
            >
              {getIcon(output.type)}
              <div className="flex-1">
                <div className={`${getTextColor(output.type)} leading-relaxed`}>
                  {output.message}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {output.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
          
          {outputs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>Console cleared 🧹</p>
              <p className="text-xs mt-1">Run your code to see output here</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default OutputConsole;
