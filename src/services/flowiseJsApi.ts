
interface FlowiseJsResponse {
  text: string;
  question: string;
  chatId: string;
  chatMessageId: string;
  executionId: string;
}

interface JsQuestionData {
  questionNumber: number;
  difficulty: string;
  question: string;
  status: string;
  userAnswerCorrect?: boolean;
  explanation?: string;
  correctAnswer?: string;
}

export class FlowiseJsApiService {
  private static readonly API_URL = 'https://cloud.flowiseai.com/api/v1/prediction/b4eff0d6-2c1d-4036-acf7-8acba5f524f3';
  
  static async sendMessage(question: string, chatId?: string): Promise<{ humanText: string; jsonData: JsQuestionData | null; chatId: string }> {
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

      const data: FlowiseJsResponse = await response.json();
      
      // Extract JSON from the text response
      const jsonMatch = data.text.match(/```json\n([\s\S]*?)\n```/);
      let jsonData: JsQuestionData | null = null;
      
      if (jsonMatch) {
        try {
          jsonData = JSON.parse(jsonMatch[1]);
        } catch (e) {
          console.warn('Failed to parse JSON from JavaScript API response:', e);
        }
      }

      // Extract human-readable text (everything before the JSON section)
      const humanText = data.text.split('### 📃 JSON:')[0].replace('### 👤 Human-readable:', '').trim();

      return { humanText, jsonData, chatId: data.chatId };
    } catch (error) {
      console.error('Flowise JavaScript API error:', error);
      throw error;
    }
  }
}
