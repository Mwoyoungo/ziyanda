interface ConversationMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  isChallenge?: boolean;
  difficulty?: 'easy' | 'medium' | 'hard';
}

interface ConversationState {
  topicId: string;
  topicName: string;
  messages: ConversationMessage[];
  questionsAsked: number;
  questionsCompleted: number;
  currentDifficulty: 'easy' | 'medium' | 'hard';
  lastUpdated: Date;
  chatId?: string; // Add chatId to persist API conversation
  language?: 'python' | 'javascript'; // Track conversation language
  performance?: {
    correctAnswers: number;
    incorrectAnswers: number;
    totalAttempts: number;
  };
}

export class ConversationStateService {
  private static getStorageKey(topicId: string): string {
    return `conversation_${topicId}`;
  }

  private static getProgressKey(topicId: string): string {
    return `topic_progress_${topicId}`;
  }

  static saveConversation(topicId: string, state: ConversationState): void {
    const key = this.getStorageKey(topicId);
    localStorage.setItem(key, JSON.stringify({
      ...state,
      lastUpdated: new Date().toISOString()
    }));
    
    // Update progress tracking
    this.updateProgress(topicId, state.questionsCompleted);
  }

  static loadConversation(topicId: string): ConversationState | null {
    const key = this.getStorageKey(topicId);
    const saved = localStorage.getItem(key);
    
    if (!saved) return null;
    
    try {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        messages: parsed.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })),
        lastUpdated: new Date(parsed.lastUpdated)
      };
    } catch (error) {
      console.error('Failed to parse saved conversation:', error);
      return null;
    }
  }

  static createNewConversation(topicId: string, topicName: string, language: 'python' | 'javascript' = 'python'): ConversationState {
    const languageEmoji = language === 'python' ? '🐍' : '⚡';
    const languageName = language === 'python' ? 'Python' : 'JavaScript';
    
    return {
      topicId,
      topicName,
      language,
      messages: [
        {
          id: '1',
          type: 'ai',
          content: `🎯 Welcome to the ${topicName} challenge! I'm ready to guide you through 5 questions that will test and improve your understanding.\n\n${languageEmoji} Let's start with an easy question and work our way up. Ready to begin your ${languageName} journey with ${topicName}? ✨`,
          timestamp: new Date(),
        }
      ],
      questionsAsked: 0,
      questionsCompleted: 0,
      currentDifficulty: 'easy',
      lastUpdated: new Date(),
      performance: {
        correctAnswers: 0,
        incorrectAnswers: 0,
        totalAttempts: 0,
      }
    };
  }

  static updateChatId(topicId: string, chatId: string): void {
    const current = this.loadConversation(topicId);
    if (!current) return;

    current.chatId = chatId;
    current.lastUpdated = new Date();
    this.saveConversation(topicId, current);
  }

  static addMessage(topicId: string, message: ConversationMessage): void {
    const current = this.loadConversation(topicId);
    if (!current) return;

    current.messages.push(message);
    
    // If it's an AI message with a challenge, increment questions asked
    if (message.type === 'ai' && message.isChallenge) {
      current.questionsAsked++;
    }
    
    current.lastUpdated = new Date();
    this.saveConversation(topicId, current);
  }

  static markQuestionCompleted(topicId: string, isCorrect: boolean): void {
    const current = this.loadConversation(topicId);
    if (!current) return;

    if (isCorrect) {
      current.questionsCompleted++;
      
      // Increase difficulty if appropriate
      if (current.currentDifficulty === 'easy' && current.questionsCompleted >= 2) {
        current.currentDifficulty = 'medium';
      } else if (current.currentDifficulty === 'medium' && current.questionsCompleted >= 4) {
        current.currentDifficulty = 'hard';
      }
    }
    
    this.saveConversation(topicId, current);
  }

  static updatePerformance(topicId: string, isCorrect: boolean): void {
    const current = this.loadConversation(topicId);
    if (!current) return;

    if (!current.performance) {
      current.performance = {
        correctAnswers: 0,
        incorrectAnswers: 0,
        totalAttempts: 0,
      };
    }

    current.performance.totalAttempts++;
    
    if (isCorrect) {
      current.performance.correctAnswers++;
    } else {
      current.performance.incorrectAnswers++;
    }
    
    current.lastUpdated = new Date();
    this.saveConversation(topicId, current);
  }

  private static updateProgress(topicId: string, completed: number): void {
    const progressKey = this.getProgressKey(topicId);
    const progress = {
      completed: Math.min(completed, 5),
      total: 5,
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem(progressKey, JSON.stringify(progress));
  }

  static getProgress(topicId: string): { completed: number; total: number } {
    const progressKey = this.getProgressKey(topicId);
    const saved = localStorage.getItem(progressKey);
    return saved ? JSON.parse(saved) : { completed: 0, total: 5 };
  }

  static getAllConversations(): Array<{topicId: string; state: ConversationState}> {
    const conversations: Array<{topicId: string; state: ConversationState}> = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('conversation_')) {
        const topicId = key.replace('conversation_', '');
        const state = this.loadConversation(topicId);
        if (state) {
          conversations.push({ topicId, state });
        }
      }
    }
    
    return conversations.sort((a, b) => 
      new Date(b.state.lastUpdated).getTime() - new Date(a.state.lastUpdated).getTime()
    );
  }

  static resetConversation(topicId: string): void {
    const key = this.getStorageKey(topicId);
    const progressKey = this.getProgressKey(topicId);
    localStorage.removeItem(key);
    localStorage.removeItem(progressKey);
  }
}
