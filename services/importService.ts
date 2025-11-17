import { GoogleGenAI, Type, GenerateContentResponse } from '@google/genai';
import { Question, QuestionType, Option, TrueFalseStatement, MultipleChoiceQuestion, TrueFalseQuestion, EssayQuestion, CognitiveLevel } from '../types';

// Per instructions, API key is in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      questionText: { type: Type.STRING, description: "Nội dung câu hỏi chính, hỗ trợ cú pháp KaTeX." },
      level: { type: Type.STRING, description: `Mức độ nhận thức, một trong các giá trị: '${CognitiveLevel.KNOWLEDGE}', '${CognitiveLevel.COMPREHENSION}', '${CognitiveLevel.APPLICATION}'` },
      explanation: { type: Type.STRING, description: "Lời giải thích chi tiết cho câu hỏi (tùy chọn, không dành cho câu tự luận)." },
      type: { type: Type.STRING, description: `Loại câu hỏi, một trong các giá trị: '${QuestionType.MULTIPLE_CHOICE}', '${QuestionType.TRUE_FALSE}', '${QuestionType.ESSAY}'` },
      options: {
        type: Type.ARRAY,
        description: `Các lựa chọn cho câu hỏi trắc nghiệm (chỉ dành cho type: ${QuestionType.MULTIPLE_CHOICE}). Phải có đúng 4 lựa chọn.`,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "Nội dung lựa chọn" },
          },
          required: ['text'],
        },
      },
      correctOptionIndex: {
        type: Type.NUMBER,
        description: `Chỉ số (bắt đầu từ 0) của đáp án đúng trong mảng 'options' (chỉ dành cho type: ${QuestionType.MULTIPLE_CHOICE}).`,
      },
      statements: {
        type: Type.ARRAY,
        description: `Các mệnh đề cho câu hỏi Đúng/Sai (chỉ dành cho type: ${QuestionType.TRUE_FALSE}).`,
        items: {
          type: Type.OBJECT,
          properties: {
            statement: { type: Type.STRING, description: "Nội dung mệnh đề" },
            isCorrect: { type: Type.BOOLEAN, description: "Mệnh đề này là đúng hay sai" },
          },
          required: ['statement', 'isCorrect'],
        },
      },
    },
    required: ['questionText', 'level', 'type'],
  },
};

export interface ExamParams {
    grade: string;
    chapter: string;
    lesson: string;
    numMC: number;
    numTF: number;
    numEssay: number;
    numKnowledge: number;
    numComprehension: number;
    numApplication: number;
}

export const generateExam = async (params: ExamParams): Promise<Question[]> => {
  const { grade, chapter, lesson, numMC, numTF, numEssay, numKnowledge, numComprehension, numApplication } = params;
  
  const model = 'gemini-2.5-pro';
  
  let prompt = `Bạn là một trợ lý chuyên gia tạo đề thi Hóa học. Hãy tạo một đề thi dựa trên các yêu cầu sau:
- **Lớp:** ${grade}
- **Chương:** ${chapter}
- **Bài:** ${lesson}

**Cấu trúc đề thi:**
- **Số câu trắc nghiệm (4 lựa chọn):** ${numMC}
- **Số câu Đúng/Sai:** ${numTF}
- **Số câu Tự luận:** ${numEssay}
- **Tổng số câu:** ${numMC + numTF + numEssay}

**Phân bổ mức độ nhận thức:**
- **Số câu mức độ Biết:** ${numKnowledge}
- **Số câu mức độ Hiểu:** ${numComprehension}
- **Số câu mức độ Vận dụng:** ${numApplication}

**Yêu cầu quan trọng:**
1.  Tạo chính xác số lượng câu hỏi cho mỗi loại và mỗi mức độ nhận thức đã yêu cầu.
2.  Nội dung câu hỏi phải phù hợp chặt chẽ với chương trình Hóa học của lớp, chương, và bài đã chỉ định.
3.  Tất cả câu hỏi phải ở định dạng KaTeX nếu có công thức hóa học.
4.  Cung cấp lời giải thích chi tiết và rõ ràng cho TẤT CẢ các câu hỏi trắc nghiệm và đúng/sai.
5.  Đảm bảo đầu ra là một mảng JSON hợp lệ, tuân thủ nghiêm ngặt schema đã cung cấp.
`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonString = response.text.trim();
    if (!jsonString) {
        console.warn("AI returned an empty response.");
        alert("AI không thể tạo đề thi. Vui lòng thử lại với yêu cầu khác.");
        return [];
    }
    const parsedData: any[] = JSON.parse(jsonString);

    const questions: Question[] = parsedData.map((item: any, idx: number): Question | null => {
      const id = `q-${Date.now()}-${idx}`;
      const baseData = {
          id,
          grade,
          chapter,
          lesson,
          questionText: item.questionText,
          explanation: item.explanation || undefined,
          level: item.level as CognitiveLevel,
      };

      if (item.type === QuestionType.MULTIPLE_CHOICE && Array.isArray(item.options) && typeof item.correctOptionIndex === 'number') {
        const options: Option[] = item.options.map((opt: any, index: number) => ({
          id: `opt-${id}-${index}`,
          text: opt.text,
        }));
        const correctOptionId = options[item.correctOptionIndex]?.id || '';
        if (!correctOptionId || options.length < 2) return null; 
        
        const mcq: MultipleChoiceQuestion = { ...baseData, type: QuestionType.MULTIPLE_CHOICE, options, correctOptionId };
        return mcq;

      } else if (item.type === QuestionType.TRUE_FALSE && Array.isArray(item.statements)) {
         const statements: TrueFalseStatement[] = item.statements.map((stmt: any, index: number) => ({
          id: `stmt-${id}-${index}`,
          statement: stmt.statement,
          isCorrect: stmt.isCorrect,
        }));
        if (statements.length === 0) return null;
        const tfq: TrueFalseQuestion = { ...baseData, type: QuestionType.TRUE_FALSE, statements };
        return tfq;
      
      } else if (item.type === QuestionType.ESSAY) {
        const essayQ: EssayQuestion = { ...baseData, type: QuestionType.ESSAY, explanation: undefined }; // Essay questions shouldn't have explanations
        return essayQ;
      }
      return null;
    }).filter((q): q is Question => q !== null);

    return questions;

  } catch (error) {
    console.error("Lỗi khi tạo đề thi bằng AI:", error);
    alert("Đã xảy ra lỗi khi giao tiếp với AI. Vui lòng thử lại.");
    return [];
  }
};

// FIX: Added the missing `generateExamWithAI` function to select questions from an existing list based on a prompt.
export const generateExamWithAI = async (prompt: string, questions: Question[]): Promise<string[]> => {
    const model = 'gemini-2.5-pro';

    const questionsForPrompt = questions.map(q => ({
        id: q.id,
        questionText: q.questionText,
        type: q.type,
        level: q.level,
    }));

    const aiPrompt = `
        Dựa vào yêu cầu của người dùng, hãy chọn ra một danh sách các câu hỏi phù hợp từ danh sách câu hỏi có sẵn dưới đây.
        
        **Yêu cầu của người dùng:**
        "${prompt}"

        **Danh sách câu hỏi có sẵn (định dạng JSON):**
        ${JSON.stringify(questionsForPrompt, null, 2)}

        **Yêu cầu đầu ra:**
        Chỉ trả về một mảng JSON chứa các ID của các câu hỏi được chọn. Ví dụ: ["q-123", "q-456"]. Không trả về bất cứ thứ gì khác.
    `;

    const responseSchema = {
        type: Type.ARRAY,
        description: "Một mảng chứa các ID của các câu hỏi được chọn.",
        items: {
            type: Type.STRING,
            description: "ID của một câu hỏi."
        }
    };

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: aiPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });
        const jsonString = response.text.trim();
        if (!jsonString) {
            console.warn("AI returned an empty list of question IDs.");
            alert("AI không tìm thấy câu hỏi phù hợp. Vui lòng thử lại với yêu cầu khác.");
            return [];
        }
        const questionIds = JSON.parse(jsonString);
        if (Array.isArray(questionIds) && questionIds.every(id => typeof id === 'string')) {
            return questionIds;
        } else {
            throw new Error("AI returned data in an unexpected format.");
        }
    } catch (error) {
        console.error("Lỗi khi dùng AI để chọn câu hỏi:", error);
        alert("Đã xảy ra lỗi khi giao tiếp với AI để chọn câu hỏi. Vui lòng thử lại.");
        return [];
    }
};


export const generateQuestionTextFromImage = async (base64Data: string, mimeType: string): Promise<string> => {
    const model = 'gemini-2.5-flash';

    const prompt = "Mô tả hình ảnh này một cách chi tiết để sử dụng làm ngữ cảnh cho một câu hỏi Hóa học. Tập trung vào các chi tiết quan trọng như dụng cụ thí nghiệm, hóa chất được sử dụng, màu sắc, hiện tượng quan sát được (sủi bọt, kết tủa, thay đổi màu,...). Chỉ trả về phần mô tả thuần túy, không thêm lời dẫn hay các câu như 'Hình ảnh cho thấy...'.";

    try {
        const imagePart = {
            inlineData: {
                data: base64Data,
                mimeType: mimeType,
            },
        };

        const textPart = {
            text: prompt,
        };

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: [{ parts: [imagePart, textPart] }],
        });
        
        const description = response.text;
        if (!description) {
            throw new Error("AI did not return a description.");
        }
        return description;

    } catch (error) {
        console.error("Lỗi khi tạo văn bản từ hình ảnh bằng AI:", error);
        throw new Error("Đã xảy ra lỗi khi giao tiếp với AI để phân tích hình ảnh.");
    }
};