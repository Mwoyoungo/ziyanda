import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Target, TrendingUp, CheckCircle, XCircle } from 'lucide-react';

interface PerformanceData {
  correctAnswers: number;
  incorrectAnswers: number;
  totalAttempts: number;
  questionsAsked: number;
}

interface PerformanceTrackerProps {
  performance: PerformanceData;
  language: 'python' | 'javascript';
}

const PerformanceTracker: React.FC<PerformanceTrackerProps> = ({ performance, language }) => {
  const { correctAnswers, incorrectAnswers, totalAttempts, questionsAsked } = performance;
  
  // Calculate percentage based on questions asked vs correct answers
  const accuracyPercentage = questionsAsked > 0 ? (correctAnswers / questionsAsked) * 100 : 0;
  const attemptAccuracyPercentage = totalAttempts > 0 ? (correctAnswers / totalAttempts) * 100 : 0;
  
  const languageEmoji = language === 'javascript' ? '⚡' : '🐍';
  const languageName = language === 'javascript' ? 'JavaScript' : 'Python';

  const getAccuracyColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-400';
    if (percentage >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getAccuracyBadgeColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500/20 text-green-400 border-green-500/30';
    if (percentage >= 60) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    return 'bg-red-500/20 text-red-400 border-red-500/30';
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Target className="w-5 h-5 text-accent" />
          Performance Tracker {languageEmoji}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Accuracy based on questions asked vs correct */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Question Accuracy</span>
            <Badge className={`text-xs border ${getAccuracyBadgeColor(accuracyPercentage)}`}>
              {accuracyPercentage.toFixed(1)}%
            </Badge>
          </div>
          <Progress value={accuracyPercentage} className="h-2" />
          <div className="text-xs text-muted-foreground">
            {correctAnswers} correct out of {questionsAsked} questions asked
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 p-2 bg-green-500/10 rounded-lg border border-green-500/20">
            <CheckCircle className="w-4 h-4 text-green-400" />
            <div>
              <div className="text-sm font-semibold text-green-400">{correctAnswers}</div>
              <div className="text-xs text-muted-foreground">Correct</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-2 bg-red-500/10 rounded-lg border border-red-500/20">
            <XCircle className="w-4 h-4 text-red-400" />
            <div>
              <div className="text-sm font-semibold text-red-400">{incorrectAnswers}</div>
              <div className="text-xs text-muted-foreground">Incorrect</div>
            </div>
          </div>
        </div>

        {/* Additional metrics if there are multiple attempts */}
        {totalAttempts > questionsAsked && (
          <div className="pt-2 border-t border-border/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Overall Accuracy</span>
              <span className={`text-sm font-bold ${getAccuracyColor(attemptAccuracyPercentage)}`}>
                {attemptAccuracyPercentage.toFixed(1)}%
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              {correctAnswers}/{totalAttempts} total attempts
            </div>
          </div>
        )}

        {/* Motivational message */}
        {questionsAsked > 0 && (
          <div className="pt-2 border-t border-border/50">
            <div className="text-xs text-center text-muted-foreground italic">
              {accuracyPercentage >= 80 ? `🎉 Excellent work in ${languageName}!` :
               accuracyPercentage >= 60 ? `👍 Good progress in ${languageName}!` :
               `💪 Keep practicing ${languageName}!`}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PerformanceTracker;