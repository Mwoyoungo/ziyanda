
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface LanguageSelectorProps {
  selectedLanguage: 'python' | 'javascript';
  onLanguageChange: (language: 'python' | 'javascript') => void;
  className?: string;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageChange,
  className = ''
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-sm font-medium text-muted-foreground">Language:</span>
      <Select value={selectedLanguage} onValueChange={onLanguageChange}>
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="python">
            <div className="flex items-center gap-2">
              <span>🐍</span>
              <span>Python</span>
            </div>
          </SelectItem>
          <SelectItem value="javascript">
            <div className="flex items-center gap-2">
              <span>⚡</span>
              <span>JavaScript</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
      <Badge variant="outline" className="text-xs">
        {selectedLanguage === 'python' ? '🐍 Python' : '⚡ JavaScript'}
      </Badge>
    </div>
  );
};

export default LanguageSelector;
