import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Database, Wrench, Building, Zap, Play, CheckCircle } from 'lucide-react';
import LanguageSelector from '@/components/LanguageSelector';

interface Topic {
  id: string;
  name: string;
  description: string;
}

interface TopicCategory {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  topics: Topic[];
}

const TopicSelection = () => {
  const navigate = useNavigate();
  const [selectedLanguage, setSelectedLanguage] = useState<'python' | 'javascript'>('python');

  // Get progress from localStorage with language prefix
  const getTopicProgress = (topicId: string) => {
    const saved = localStorage.getItem(`topic_progress_${selectedLanguage}_${topicId}`);
    return saved ? JSON.parse(saved) : { completed: 0, total: 5 };
  };

  const handleTopicSelect = (topicId: string, topicName: string) => {
    // Navigate to chat with the selected topic and language
    navigate(`/chat/${topicId}`, { 
      state: { 
        topicName,
        language: selectedLanguage 
      } 
    });
  };

  const getLanguageSpecificContent = () => {
    if (selectedLanguage === 'javascript') {
      return {
        title: 'JavaScript Learning Journey ⚡',
        subtitle: 'Choose a topic to start your 5-question challenge!',
        categories: [
          {
            id: 'basic',
            title: '📘 Basic Syntax & Logic',
            icon: <BookOpen className="w-6 h-6" />,
            color: 'bg-blue-500',
            topics: [
              { id: 'variables', name: 'Variables', description: 'Learn about let, const, and var declarations' },
              { id: 'data-types', name: 'Data types', description: 'Understand JavaScript data types and primitives' },
              { id: 'operators', name: 'Operators', description: 'Master arithmetic and logical operators' },
              { id: 'control-flow', name: 'Control flow', description: 'If statements and conditionals' },
              { id: 'loops', name: 'Loops', description: 'For, while, and for...of loops' },
            ]
          },
          {
            id: 'data',
            title: '📚 Data Handling',
            icon: <Database className="w-6 h-6" />,
            color: 'bg-green-500',
            topics: [
              { id: 'strings', name: 'Strings', description: 'String manipulation and template literals' },
              { id: 'arrays', name: 'Arrays', description: 'Array methods and manipulation' },
              { id: 'objects', name: 'Objects', description: 'Object creation and property access' },
              { id: 'destructuring', name: 'Destructuring', description: 'Array and object destructuring' },
            ]
          },
          {
            id: 'functional',
            title: '🔧 Functional Programming',
            icon: <Wrench className="w-6 h-6" />,
            color: 'bg-yellow-500',
            topics: [
              { id: 'functions', name: 'Functions', description: 'Function declarations and expressions' },
              { id: 'arrow-functions', name: 'Arrow Functions', description: 'ES6 arrow function syntax' },
              { id: 'callbacks', name: 'Callbacks', description: 'Higher-order functions and callbacks' },
              { id: 'closures', name: 'Closures', description: 'Understanding closures and scope' },
            ]
          },
          {
            id: 'modern',
            title: '🧱 Modern JavaScript',
            icon: <Building className="w-6 h-6" />,
            color: 'bg-purple-500',
            topics: [
              { id: 'promises', name: 'Promises', description: 'Asynchronous programming with promises' },
              { id: 'async-await', name: 'Async/Await', description: 'Modern async programming' },
              { id: 'modules', name: 'ES6 Modules', description: 'Import and export statements' },
            ]
          },
          {
            id: 'advanced',
            title: '⚡ Advanced Features',
            icon: <Zap className="w-6 h-6" />,
            color: 'bg-red-500',
            topics: [
              { id: 'classes', name: 'Classes', description: 'ES6 class syntax and inheritance' },
              { id: 'dom-manipulation', name: 'DOM Manipulation', description: 'Working with the DOM' },
              { id: 'event-handling', name: 'Event Handling', description: 'Event listeners and delegation' },
              { id: 'fetch-api', name: 'Fetch API', description: 'Making HTTP requests' },
            ]
          }
        ]
      };
    }
    
    // Python content (existing)
    return {
      title: 'Python Learning Journey 🐍',
      subtitle: 'Choose a topic to start your 5-question challenge!',
      categories: [
        {
          id: 'basic',
          title: '📘 Basic Syntax & Logic',
          icon: <BookOpen className="w-6 h-6" />,
          color: 'bg-blue-500',
          topics: [
            { id: 'variables', name: 'Variables', description: 'Learn about variable assignment and naming' },
            { id: 'data-types', name: 'Data types', description: 'Understand Python data types' },
            { id: 'operators', name: 'Operators', description: 'Master arithmetic and logical operators' },
            { id: 'control-flow', name: 'Control flow', description: 'If statements and conditionals' },
            { id: 'loops', name: 'Loops', description: 'For and while loops' },
          ]
        },
        {
          id: 'data',
          title: '📚 Data Handling',
          icon: <Database className="w-6 h-6" />,
          color: 'bg-green-500',
          topics: [
            { id: 'strings', name: 'Strings', description: 'String manipulation and methods' },
            { id: 'collections', name: 'Lists, Dicts, Sets, Tuples', description: 'Python data structures' },
            { id: 'comprehensions', name: 'Comprehensions', description: 'List and dict comprehensions' },
            { id: 'file-io', name: 'File I/O', description: 'Reading and writing files' },
          ]
        },
        {
          id: 'functional',
          title: '🔧 Functional Thinking',
          icon: <Wrench className="w-6 h-6" />,
          color: 'bg-yellow-500',
          topics: [
            { id: 'functions', name: 'Functions', description: 'Function definition and usage' },
            { id: 'arguments', name: 'Arguments (*args, **kwargs)', description: 'Advanced function arguments' },
            { id: 'lambdas', name: 'Lambdas', description: 'Anonymous functions' },
            { id: 'generators', name: 'Generators', description: 'Generator functions and expressions' },
          ]
        },
        {
          id: 'structure',
          title: '🧱 Structuring Code',
          icon: <Building className="w-6 h-6" />,
          color: 'bg-purple-500',
          topics: [
            { id: 'oop', name: 'OOP', description: 'Object-oriented programming' },
            { id: 'modules', name: 'Modules and Packages', description: 'Code organization and imports' },
            { id: 'error-handling', name: 'Error Handling', description: 'Try-catch and exceptions' },
          ]
        },
        {
          id: 'advanced',
          title: '⚡ Advanced Features',
          icon: <Zap className="w-6 h-6" />,
          color: 'bg-red-500',
          topics: [
            { id: 'decorators', name: 'Decorators', description: 'Function and class decorators' },
            { id: 'async', name: 'Async programming', description: 'Async/await and concurrency' },
            { id: 'testing', name: 'Testing', description: 'Unit testing and test-driven development' },
            { id: 'api-interaction', name: 'API interaction', description: 'HTTP requests and API calls' },
          ]
        }
      ]
    };
  };

  const content = getLanguageSpecificContent();

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-4">{content.title}</h1>
          <p className="text-xl text-muted-foreground mb-6">{content.subtitle}</p>
          
          <div className="flex justify-center">
            <LanguageSelector
              selectedLanguage={selectedLanguage}
              onLanguageChange={setSelectedLanguage}
            />
          </div>
        </div>

        <div className="grid gap-8">
          {content.categories.map((category) => (
            <Card key={category.id} className="border-border/50 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  {category.icon}
                  {category.title}
                </CardTitle>
                <CardDescription>
                  Master the fundamentals of {category.title.toLowerCase()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {category.topics.map((topic) => {
                    const progress = getTopicProgress(topic.id);
                    const isCompleted = progress.completed >= progress.total;
                    const progressPercentage = (progress.completed / progress.total) * 100;

                    return (
                      <Card key={topic.id} className="relative hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-lg">{topic.name}</h3>
                            {isCompleted && (
                              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                            )}
                          </div>
                          
                          <p className="text-sm text-muted-foreground mb-4">
                            {topic.description}
                          </p>

                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-muted-foreground">
                                Progress: {progress.completed}/{progress.total}
                              </span>
                              <Badge variant={isCompleted ? "default" : "secondary"} className="text-xs">
                                {isCompleted ? 'Completed' : `${progressPercentage.toFixed(0)}%`}
                              </Badge>
                            </div>
                            
                            <Progress value={progressPercentage} className="h-2" />
                            
                            <Button 
                              onClick={() => handleTopicSelect(topic.id, topic.name)}
                              className="w-full"
                              variant={isCompleted ? "outline" : "default"}
                            >
                              <Play className="w-4 h-4 mr-2" />
                              {isCompleted ? 'Practice Again' : 'Start Learning'}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TopicSelection;
