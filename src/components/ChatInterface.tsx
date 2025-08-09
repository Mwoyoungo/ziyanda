
import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Zap, Brain, Code2, Loader2 } from 'lucide-react';
import { FlowiseApiService } from '@/services/flowiseApi';
import { FlowiseJsApiService } from '@/services/flowiseJsApi';
import { ConversationStateService } from '@/services/conversationState';
import { toast } from 'sonner';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  isChallenge?: boolean;
  difficulty?: 'easy' | 'medium' | 'hard';
  questionData?: {
    questionNumber?: number;
    userAnswerCorrect?: boolean;
    explanation?: string;
    correctAnswer?: string;
  };
}

interface ChatInterfaceProps {
  onSendCode: (code: string) => void;
  currentCode: string;
  topicId?: string;
  language?: 'python' | 'javascript';
  initialMessages?: Message[];
  onUpdateConversation?: (messages: Message[], questionsAsked: number, questionsCompleted: number) => void;
  onPerformanceUpdate?: () => void;
  isInitialized?: boolean;
}

export interface ChatInterfaceRef {
  sendCode: (code: string) => void;
}

const ChatInterface = forwardRef<ChatInterfaceRef, ChatInterfaceProps>(({ 
  onSendCode, 
  currentCode, 
  topicId,
  language = 'python',
  initialMessages = [],
  onUpdateConversation,
  onPerformanceUpdate,
  isInitialized = true
}, ref) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [questionsCompleted, setQuestionsCompleted] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    sendCode: (code: string) => {
      handleSendCode(code);
    }
  }));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    console.log('ChatInterface: Received initial messages:', initialMessages);
    if (initialMessages.length > 0) {
      setMessages(initialMessages);
      // Count questions from initial messages
      const challenges = initialMessages.filter(msg => msg.type === 'ai' && msg.isChallenge);
      const codeSubmissionText = language === 'javascript' ? 'SUBMITTED JAVASCRIPT CODE' : 'SUBMITTED CODE';
      const completedQuestions = initialMessages.filter(msg => msg.type === 'user' && msg.content.includes(codeSubmissionText)).length;
      setQuestionsAsked(challenges.length);
      setQuestionsCompleted(completedQuestions);
    }
  }, [initialMessages, language]);

  const updateConversationState = (newMessages: Message[], newQuestionsAsked: number, newQuestionsCompleted: number) => {
    setMessages(newMessages);
    setQuestionsAsked(newQuestionsAsked);
    setQuestionsCompleted(newQuestionsCompleted);
    
    if (onUpdateConversation) {
      onUpdateConversation(newMessages, newQuestionsAsked, newQuestionsCompleted);
    }
  };

  const getApiService = () => {
    return language === 'python' ? FlowiseApiService : FlowiseJsApiService;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || !topicId) return;

    console.log('Sending message:', inputValue);

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    const questionToSend = inputValue;
    setInputValue('');
    setIsLoading(true);

    try {
      // Get stored chatId for this conversation
      const conversationKey = `${language}_${topicId}`;
      const storedConversation = ConversationStateService.loadConversation(conversationKey);
      const existingChatId = storedConversation?.chatId;

      const apiService = getApiService();
      const { humanText, jsonData, chatId } = await apiService.sendMessage(questionToSend, existingChatId);
      console.log('Received AI response:', { humanText, jsonData, chatId });
      
      // Update stored chatId if we got a new one
      if (chatId && chatId !== existingChatId) {
        ConversationStateService.updateChatId(conversationKey, chatId);
      }
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: humanText,
        timestamp: new Date(),
        isChallenge: jsonData?.status === 'awaiting_answer',
        difficulty: jsonData?.difficulty as 'easy' | 'medium' | 'hard' || 'easy',
        questionData: jsonData ? {
          questionNumber: jsonData.questionNumber,
          userAnswerCorrect: jsonData.userAnswerCorrect,
          explanation: jsonData.explanation,
          correctAnswer: jsonData.correctAnswer,
        } : undefined,
      };

      const finalMessages = [...currentMessages, aiMessage];
      const newQuestionsAsked = jsonData?.status === 'awaiting_answer' ? questionsAsked + 1 : questionsAsked;
      const newQuestionsCompleted = jsonData?.userAnswerCorrect ? questionsCompleted + 1 : questionsCompleted;
      
      // Track performance when we get feedback on an answer
      if (jsonData?.userAnswerCorrect !== undefined) {
        ConversationStateService.updatePerformance(conversationKey, jsonData.userAnswerCorrect);
        // Notify parent that performance was updated
        if (onPerformanceUpdate) {
          onPerformanceUpdate();
        }
      }
      
      updateConversationState(finalMessages, newQuestionsAsked, newQuestionsCompleted);
    } catch (error) {
      console.error('Failed to get AI response:', error);
      toast.error('Failed to get AI response. Please try again.');
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: "🚨 Oops! I'm having trouble connecting right now. Please try again in a moment! 🔄",
        timestamp: new Date(),
      };
      
      const finalMessages = [...currentMessages, errorMessage];
      updateConversationState(finalMessages, questionsAsked, questionsCompleted);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendCode = async (codeToSubmit?: string) => {
    const codeToSend = codeToSubmit || currentCode;
    
    if (!codeToSend.trim() || !topicId) {
      toast.error('No code to submit!');
      return;
    }
    
    console.log('Sending code for review:', codeToSend);
    
    const languageLabel = language === 'python' ? 'PYTHON' : 'JAVASCRIPT';
    const codeMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: `📤 **SUBMITTED ${languageLabel} CODE:**\n\n\`\`\`${language}\n${codeToSend}\n\`\`\``,
      timestamp: new Date(),
    };

    const currentMessages = [...messages, codeMessage];
    setMessages(currentMessages);
    onSendCode(codeToSend);
    setIsLoading(true);

    try {
      // Get stored chatId for this conversation
      const conversationKey = `${language}_${topicId}`;
      const storedConversation = ConversationStateService.loadConversation(conversationKey);
      const existingChatId = storedConversation?.chatId;

      const apiService = getApiService();
      const { humanText, jsonData, chatId } = await apiService.sendMessage(codeToSend, existingChatId);
      console.log('Received code review response:', { humanText, jsonData, chatId });
      
      // Update stored chatId if we got a new one
      if (chatId && chatId !== existingChatId) {
        ConversationStateService.updateChatId(conversationKey, chatId);
      }
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: humanText,
        timestamp: new Date(),
        isChallenge: jsonData?.status === 'awaiting_answer',
        difficulty: jsonData?.difficulty as 'easy' | 'medium' | 'hard' || 'easy',
        questionData: jsonData ? {
          questionNumber: jsonData.questionNumber,
          userAnswerCorrect: jsonData.userAnswerCorrect,
          explanation: jsonData.explanation,
          correctAnswer: jsonData.correctAnswer,
        } : undefined,
      };
      
      const finalMessages = [...currentMessages, aiMessage];
      const newQuestionsCompleted = jsonData?.userAnswerCorrect ? questionsCompleted + 1 : questionsCompleted;
      
      // Track performance when we get feedback on code submission
      if (jsonData?.userAnswerCorrect !== undefined) {
        ConversationStateService.updatePerformance(conversationKey, jsonData.userAnswerCorrect);
        // Notify parent that performance was updated
        if (onPerformanceUpdate) {
          onPerformanceUpdate();
        }
      }
      
      updateConversationState(finalMessages, questionsAsked, newQuestionsCompleted);
    } catch (error) {
      console.error('Failed to get code review:', error);
      toast.error('Failed to get code review. Please try again.');
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: "🚨 I couldn't process your code right now. Please try submitting it again! 🔄",
        timestamp: new Date(),
      };
      
      const finalMessages = [...currentMessages, errorMessage];
      updateConversationState(finalMessages, questionsAsked, questionsCompleted);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeButtonClick = () => {
    handleSendCode();
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'hard': return 'text-red-400';
      default: return 'text-accent';
    }
  };

  const formatMessage = (content: string) => {
    // Remove raw JSON sections and format the content nicely
    let formatted = content
      // Remove the JSON sections completely (they're already parsed)
      .replace(/\*\*📃 JSON:\*\*[\s\S]*?```json[\s\S]*?```/g, '')
      .replace(/### 📃 JSON:[\s\S]*?```json[\s\S]*?```/g, '')
      // Clean up human readable section
      .replace(/\*\*👤 Human-readable:\*\*/g, '')
      .replace(/### 👤 Human-readable:/g, '')
      // Format markdown
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-accent font-bold">$1</strong>')
      .replace(/```python\n([\s\S]*?)\n```/g, '<pre class="bg-muted p-3 rounded mt-2 mb-2 text-sm overflow-x-auto font-mono"><code class="language-python">$1</code></pre>')
      .replace(/```javascript\n([\s\S]*?)\n```/g, '<pre class="bg-muted p-3 rounded mt-2 mb-2 text-sm overflow-x-auto font-mono"><code class="language-javascript">$1</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="bg-muted px-1 rounded text-sm font-mono">$1</code>')
      // Clean up extra whitespace
      .trim();
    
    return formatted;
  };

  const languageInfo = language === 'python' 
    ? { name: 'Python CodeChat AI', subtitle: 'Your Python mentor 🐍', emoji: '🐍' }
    : { name: 'JavaScript CodeChat AI', subtitle: 'Your JavaScript mentor ⚡', emoji: '⚡' };

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="p-4 border-b border-border bg-muted">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent/20 rounded-lg">
            <Brain className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gradient">{languageInfo.name}</h2>
            <p className="text-sm text-muted-foreground">{languageInfo.subtitle}</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] p-3 rounded-2xl ${
                  message.type === 'user'
                    ? 'bg-accent text-accent-foreground ml-4'
                    : message.isChallenge
                    ? 'bg-gradient-to-r from-accent/20 to-accent/10 border border-accent/20'
                    : 'bg-muted'
                }`}
              >
                {message.isChallenge && (
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className={`w-4 h-4 ${getDifficultyColor(message.difficulty)}`} />
                    <span className={`text-sm font-semibold ${getDifficultyColor(message.difficulty)}`}>
                      CODING CHALLENGE
                    </span>
                    {message.questionData?.questionNumber && (
                      <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded-full">
                        Question {message.questionData.questionNumber}
                      </span>
                    )}
                  </div>
                )}
                
                {message.questionData?.userAnswerCorrect !== undefined && (
                  <div className={`flex items-center gap-2 mb-3 p-2 rounded-lg ${
                    message.questionData.userAnswerCorrect 
                      ? 'bg-green-500/10 border border-green-500/20' 
                      : 'bg-red-500/10 border border-red-500/20'
                  }`}>
                    {message.questionData.userAnswerCorrect ? (
                      <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    ) : (
                      <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✗</span>
                      </div>
                    )}
                    <span className={`text-sm font-semibold ${
                      message.questionData.userAnswerCorrect ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {message.questionData.userAnswerCorrect ? 'Correct!' : 'Incorrect'}
                    </span>
                  </div>
                )}
                
                {message.questionData?.correctAnswer && (
                  <div className="bg-muted/50 p-3 rounded-lg mb-3 border-l-4 border-accent">
                    <div className="text-xs text-muted-foreground mb-1 font-semibold">CORRECT SOLUTION:</div>
                    <pre className="text-sm font-mono text-accent overflow-x-auto">
                      <code>{message.questionData.correctAnswer}</code>
                    </pre>
                  </div>
                )}
                <div 
                  className="text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
                />
                <div className="text-xs text-muted-foreground mt-2">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted p-3 rounded-2xl max-w-[85%]">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-accent" />
                  <span className="text-sm text-muted-foreground">AI is thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </ScrollArea>

      <div className="p-4 border-t border-border space-y-3">
        <Button
          onClick={handleCodeButtonClick}
          disabled={!currentCode.trim() || isLoading || !isInitialized}
          className="w-full bg-gradient-to-r from-accent to-yellow-500 hover:from-accent/90 hover:to-yellow-500/90 text-black font-semibold"
        >
          <Code2 className="w-4 h-4 mr-2" />
          {isLoading ? 'Sending...' : `Send ${language === 'python' ? 'Python' : 'JavaScript'} Code for Review ${languageInfo.emoji}`}
        </Button>
        
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={isInitialized ? `Ask about ${language === 'python' ? 'Python' : 'JavaScript'} topics... ${languageInfo.emoji}💬` : "Initializing..."}
            className="flex-1 bg-input border-border focus:border-accent"
            disabled={isLoading || !isInitialized}
          />
          <Button 
            type="submit" 
            disabled={!inputValue.trim() || isLoading || !isInitialized}
            className="bg-accent hover:bg-accent/90 text-black"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
});

ChatInterface.displayName = 'ChatInterface';

export default ChatInterface;
