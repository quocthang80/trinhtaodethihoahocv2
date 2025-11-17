export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TRUE_FALSE = 'TRUE_FALSE',
  ESSAY = 'ESSAY',
}

export enum CognitiveLevel {
    KNOWLEDGE = 'Biết',
    COMPREHENSION = 'Hiểu',
    APPLICATION = 'Vận dụng',
}

export interface Option {
  id: string;
  text: string;
}

export interface TrueFalseStatement {
  id: string;
  statement: string;
  isCorrect: boolean;
}

export interface BaseQuestion {
  id: string;
  grade: string;
  chapter: string;
  lesson: string;
  questionText: string;
  explanation?: string;
  level: CognitiveLevel;
  imageUrl?: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: QuestionType.MULTIPLE_CHOICE;
  options: Option[];
  correctOptionId: string;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: QuestionType.TRUE_FALSE;
  statements: TrueFalseStatement[];
}

export interface EssayQuestion extends BaseQuestion {
    type: QuestionType.ESSAY;
}

export type Question = MultipleChoiceQuestion | TrueFalseQuestion | EssayQuestion;

// FIX: Added QuestionBank type for mock data.
export interface QuestionBank {
  [grade: string]: {
    [chapterId: string]: {
      name: string;
      lessons: {
        [lessonId: string]: {
          name: string;
          questions: Question[];
        };
      };
    };
  };
}

// FIX: Added Exam type for mock data and exam form.
export interface Exam {
  id: string;
  name: string;
  grade: number;
  questionIds: string[];
}