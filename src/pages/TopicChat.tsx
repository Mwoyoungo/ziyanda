import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import ChatInterface from '@/components/ChatInterface';
import CodeEditor from '@/components/CodeEditor';
import OutputConsole from '@/components/OutputConsole';
import LanguageSelector from '@/components/LanguageSelector';
import PerformanceTracker from '@/components/PerformanceTracker';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Terminal, ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import { ConversationStateService } from '@/services/conversationState';

const TopicChat = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [showConsole, setShowConsole] = useState(false);
  const [conversationState, setConversationState] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<'python' | 'javascript'>(
    location.state?.language || 'python'
  );
  const chatRef = useRef<any>(null);

  const topicName = location.state?.topicName || 'Unknown Topic';

  useEffect(() => {
    if (!topicId) {
      navigate('/topics');
      return;
    }

    console.log('TopicChat mounted for topic:', topicId, topicName, 'language:', selectedLanguage);
    initializeConversation();
  }, [topicId, topicName, selectedLanguage, navigate]);

  // Refresh conversation state when performance updates
  const refreshConversationState = () => {
    if (topicId) {
      const conversationKey = `${selectedLanguage}_${topicId}`;
      const latest = ConversationStateService.loadConversation(conversationKey);
      if (latest) {
        setConversationState(latest);
      }
    }
  };

  const initializeConversation = async () => {
    setIsLoading(true);
    
    // Load existing conversation or create new one with language prefix
    const conversationKey = `${selectedLanguage}_${topicId}`;
    const existing = ConversationStateService.loadConversation(conversationKey);
    
    if (existing && existing.messages.length > 1) {
      // Existing conversation found
      console.log('Loading existing conversation:', existing);
      setConversationState(existing);
      setIsInitialized(true);
      setIsLoading(false);
    } else {
      // Create new conversation and send initial message
      console.log('Creating new conversation and sending initial message');
      const newConversation = ConversationStateService.createNewConversation(conversationKey, topicName, selectedLanguage);
      setConversationState(newConversation);
      
      // Send the initial topic selection message to AI
      setTimeout(() => {
        sendInitialTopicMessage(topicName, newConversation);
      }, 100);
    }
  };

  const sendInitialTopicMessage = async (topic: string, conversation: any) => {
    const message = `i want to do ${topic}`;
    console.log('Sending initial message to AI:', message);
    
    try {
      setIsLoading(true);
      
      // Actually send the message to the AI API
      const apiService = selectedLanguage === 'python' ? 
        (await import('@/services/flowiseApi')).FlowiseApiService : 
        (await import('@/services/flowiseJsApi')).FlowiseJsApiService;
      
      const { humanText, jsonData, chatId } = await apiService.sendMessage(message);
      console.log('Received initial AI response:', { humanText, jsonData, chatId });
      
      // Create AI response message
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai' as const,
        content: humanText,
        timestamp: new Date(),
        isChallenge: jsonData?.status === 'awaiting_answer',
        difficulty: (jsonData?.difficulty as 'easy' | 'medium' | 'hard') || 'easy',
      };
      
      // Update conversation with the AI response
      const updatedConversation = {
        ...conversation,
        messages: [...conversation.messages, aiMessage],
        questionsAsked: jsonData?.status === 'awaiting_answer' ? 1 : 0,
        questionsCompleted: 0,
        chatId: chatId,
        language: selectedLanguage,
        lastUpdated: new Date()
      };
      
      console.log('Updated conversation with AI response:', updatedConversation);
      setConversationState(updatedConversation);
      ConversationStateService.saveConversation(`${selectedLanguage}_${topicId}`, updatedConversation);
      
      setIsInitialized(true);
    } catch (error) {
      console.error('Failed to initialize conversation:', error);
      setIsInitialized(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunCode = () => {
    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }
    
    // Trigger the ChatInterface to send the code
    if (chatRef.current && chatRef.current.sendCode) {
      chatRef.current.sendCode(code);
    } else {
      // Fallback: directly call handleSendCode
      handleSendCode(code);
    }
  };

  const handleSendCode = (codeToSend: string) => {
    console.log('Code sent for review:', codeToSend);
  };

  const handleUpdateConversation = (messages: any[], questionsAsked: number, questionsCompleted: number) => {
    if (!conversationState || !topicId) return;
    
    // Get the latest performance data from localStorage to ensure it's up to date
    const conversationKey = `${selectedLanguage}_${topicId}`;
    const latestConversation = ConversationStateService.loadConversation(conversationKey);
    
    const updated = {
      ...conversationState,
      messages,
      questionsAsked,
      questionsCompleted,
      language: selectedLanguage,
      lastUpdated: new Date(),
      // Include the latest performance data
      performance: latestConversation?.performance || conversationState.performance
    };
    
    setConversationState(updated);
    ConversationStateService.saveConversation(conversationKey, updated);
  };

  const handleResetConversation = () => {
    if (!topicId) return;
    
    ConversationStateService.resetConversation(`${selectedLanguage}_${topicId}`);
    toast.success('Conversation reset! Starting fresh...');
    
    // Reinitialize the conversation
    initializeConversation();
  };

  const handleLanguageChange = (language: 'python' | 'javascript') => {
    setSelectedLanguage(language);
    toast.success(`🔄 Switched to ${language === 'python' ? 'Python 🐍' : 'JavaScript ⚡'}`);
  };

  const progressPercentage = conversationState ? (conversationState.questionsCompleted / 5) * 100 : 0;
  const isCompleted = conversationState?.questionsCompleted >= 5;
  const languageEmoji = selectedLanguage === 'python' ? '🐍' : '⚡';

  if (isLoading || !conversationState) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse text-2xl mb-4">
            🚀 Starting your {topicName} journey in {selectedLanguage === 'python' ? 'Python 🐍' : 'JavaScript ⚡'}...
          </div>
          <div className="text-muted-foreground">Setting up the conversation with AI</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50 p-4">
        <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/topics')}
              className="hover:bg-muted"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Topics
            </Button>
            
            <div className="border-l border-border pl-4">
              <h1 className="text-xl font-bold">{topicName} Challenge {languageEmoji}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Progress value={progressPercentage} className="w-32 h-2" />
                <span className="text-sm text-muted-foreground">
                  {conversationState.questionsCompleted}/5 completed
                </span>
                {isCompleted && <Trophy className="w-4 h-4 text-yellow-500" />}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSelector
              selectedLanguage={selectedLanguage}
              onLanguageChange={handleLanguageChange}
            />
            
            <div className="flex items-center gap-2">
              <Badge variant={isCompleted ? "default" : "secondary"}>
                {isCompleted ? 'Completed!' : `Question ${conversationState.questionsAsked}/5`}
              </Badge>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetConversation}
                className="hover:bg-muted"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-80px)]">
        {/* Chat Panel */}
        <div className="w-1/2 border-r border-border">
          <ChatInterface
            ref={chatRef}
            onSendCode={handleSendCode}
            currentCode={code}
            topicId={topicId!}
            language={selectedLanguage}
            initialMessages={conversationState.messages}
            onUpdateConversation={handleUpdateConversation}
            onPerformanceUpdate={refreshConversationState}
            isInitialized={isInitialized}
          />
        </div>

        {/* Right Panel - Code Editor and Performance */}
        <div className="w-1/2 flex flex-col">
          {/* Code Editor */}
          <div className={`${showConsole ? 'flex-1' : 'flex-1'}`}>
            <CodeEditor
              code={code}
              onChange={setCode}
              onRun={handleRunCode}
              language={selectedLanguage}
            />
          </div>
          
          {/* Performance Tracker */}
          <div className="border-t border-border p-4 bg-muted/20">
            <PerformanceTracker
              performance={{
                correctAnswers: conversationState.performance?.correctAnswers || 0,
                incorrectAnswers: conversationState.performance?.incorrectAnswers || 0,
                totalAttempts: conversationState.performance?.totalAttempts || 0,
                questionsAsked: conversationState.questionsAsked || 0,
              }}
              language={selectedLanguage}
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

export default TopicChat;
