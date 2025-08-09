
interface FlowiseResponse {
  text: string;
  question: string;
  chatId: string;
  chatMessageId: string;
  executionId: string;
}

interface QuestionData {
  questionNumber: number;
  difficulty: string;
  question: string;
  status: string;
  userAnswerCorrect?: boolean;
  explanation?: string;
  correctAnswer?: string;
}

export class FlowiseApiService {
  private static readonly API_URL = 'https://cloud.flowiseai.com/api/v1/prediction/4ecc2d88-792a-4cb9-9410-760b0c8c1278';
  
  static async sendMessage(question: string, chatId?: string): Promise<{ humanText: string; jsonData: QuestionData | null; chatId: string }> {
    try {
      const requestBody: any = { question };
      if (chatId) {
        requestBody.chatId = chatId;
      }

      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data: FlowiseResponse = await response.json();
      
      // Extract JSON from the text response
      const jsonMatch = data.text.match(/```json\n([\s\S]*?)\n```/);
      let jsonData: QuestionData | null = null;
      
      if (jsonMatch) {
        try {
          jsonData = JSON.parse(jsonMatch[1]);
        } catch (e) {
          console.warn('Failed to parse JSON from Python API response:', e);
        }
      }

      // Extract human-readable text (everything before the JSON section)
      const humanText = data.text.split('### 📃 JSON:')[0].replace('### 👤 Human-readable:', '').trim();

      return { humanText, jsonData, chatId: data.chatId };
    } catch (error) {
      console.error('Flowise Python API error:', error);
      throw error;
    }
  }
}
