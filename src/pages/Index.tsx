
import React, { useState } from 'react';
import ChatInterface from '@/components/ChatInterface';
import CodeEditor from '@/components/CodeEditor';
import OutputConsole from '@/components/OutputConsole';
import { Button } from '@/components/ui/button';
import { Terminal } from 'lucide-react';
import { toast } from 'sonner';

const Index = () => {
  const [code, setCode] = useState('');
  const [showConsole, setShowConsole] = useState(false);

  const handleRunCode = () => {
    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }
    
    // Send code to AI chat instead of running
    toast.success('📤 Code sent to AI for review!');
    console.log('Code sent to AI:', code);
  };

  const handleSendCode = (codeToSend: string) => {
    toast.success('📤 Code sent to AI for review!');
    console.log('Code sent for review:', codeToSend);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <div className="flex h-screen">
        {/* Chat Panel */}
        <div className="w-1/2 border-r border-border">
          <ChatInterface
            onSendCode={handleSendCode}
            currentCode={code}
          />
        </div>

        {/* Code Editor Panel */}
        <div className="w-1/2 flex flex-col">
          <div className={`${showConsole ? 'flex-1' : 'h-full'}`}>
            <CodeEditor
              code={code}
              onChange={setCode}
              onRun={handleRunCode}
            />
          </div>
          
          {/* Console Output */}
          <OutputConsole
            isVisible={showConsole}
            onClose={() => setShowConsole(false)}
          />
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button
          onClick={() => setShowConsole(!showConsole)}
          className="h-14 w-14 rounded-full bg-gradient-to-r from-accent to-yellow-500 hover:from-accent/90 hover:to-yellow-500/90 text-black shadow-lg glow-accent"
        >
          <Terminal className="w-6 h-6" />
        </Button>
      </div>

      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-accent/10 to-yellow-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-accent/5 to-yellow-500/5 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
};

export default Index;
