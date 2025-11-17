import { QuestionBank, QuestionType, Exam, CognitiveLevel } from '../types';

export const mockQuestionBank: QuestionBank = {
  "8": {
    "ch-8-1": {
      name: "Chương 1: Chất - Nguyên tử - Phân tử",
      lessons: {
        "l-8-1-1": {
          name: "Bài 2: Chất",
          questions: [
            {
              id: '8-1',
              // FIX: Changed grade from number to string to match the type definition.
              grade: "8",
              chapter: "Chương 1: Chất - Nguyên tử - Phân tử",
              lesson: "Bài 2: Chất",
              questionText: "Dãy nào sau đây chỉ gồm các vật thể tự nhiên?",
              type: QuestionType.MULTIPLE_CHOICE,
              options: [
                { id: '8-1-1', text: "Con sông, ấm đun nước, cây bút" },
                { id: '8-1-2', text: "Mặt Trăng, con suối, cây mía" },
                { id: '8-1-3', text: "Xe đạp, quyển sách, Mặt Trời" },
                { id: '8-1-4', text: "Quả chanh, máy tính, ngôi nhà" },
              ],
              correctOptionId: '8-1-2',
              explanation: "Vật thể tự nhiên là những vật thể có sẵn trong tự nhiên. Ấm đun nước, cây bút, xe đạp, quyển sách, máy tính, ngôi nhà là các vật thể nhân tạo do con người tạo ra.",
              // FIX: Added missing 'level' property.
              level: CognitiveLevel.KNOWLEDGE,
            },
            {
              id: '8-2',
              // FIX: Changed grade from number to string to match the type definition.
              grade: "8",
              chapter: "Chương 1: Chất - Nguyên tử - Phân tử",
              lesson: "Bài 2: Chất",
              questionText: "Xác định các phát biểu sau là Đúng hay Sai về nước cất:",
              type: QuestionType.TRUE_FALSE,
              statements: [
                { id: '8-2-1', statement: "Nước cất là một chất tinh khiết.", isCorrect: true },
                { id: '8-2-2', statement: "Nước cất có nhiệt độ sôi là 100°C ở áp suất thường.", isCorrect: true },
                { id: '8-2-3', statement: "Nước cất dẫn điện tốt.", isCorrect: false },
              ],
              // FIX: Added missing 'level' property.
              level: CognitiveLevel.KNOWLEDGE,
            },
          ]
        }
      }
    }
  },
  "9": {
    "ch-9-1": {
      name: "Chương 1: Các loại hợp chất vô cơ",
      lessons: {
        "l-9-1-1": {
          name: "Bài 9: Axit cacbonic và muối cacbonat",
          questions: [
            {
              id: '9-1',
              // FIX: Changed grade from number to string to match the type definition.
              grade: "9",
              chapter: "Chương 1: Các loại hợp chất vô cơ",
              lesson: "Bài 9: Axit cacbonic và muối cacbonat",
              questionText: "Để nhận biết dung dịch muối $Na_2CO_3$, người ta có thể dùng thuốc thử nào sau đây?",
              type: QuestionType.MULTIPLE_CHOICE,
              options: [
                { id: '9-1-1', text: "Dung dịch $HCl$" },
                { id: '9-1-2', text: "Dung dịch $NaCl$" },
                { id: '9-1-3', text: "Dung dịch $KNO_3$" },
                { id: '9-1-4', text: "Dung dịch $Na_2SO_4$" },
              ],
              correctOptionId: '9-1-1',
              explanation: "Khi cho dung dịch $HCl$ vào dung dịch $Na_2CO_3$ sẽ có hiện tượng sủi bọt khí do phản ứng: $Na_2CO_3 + 2HCl \\rightarrow 2NaCl + H_2O + CO_2\\uparrow$. Các dung dịch còn lại không tạo ra hiện tượng đặc trưng.",
              // FIX: Added missing 'level' property.
              level: CognitiveLevel.COMPREHENSION,
            }
          ]
        }
      }
    }
  },
  "10": {
    "ch-10-1": {
      name: "Chương 1: Nguyên tử",
      lessons: {
        "l-10-1-1": {
          name: "Bài 1: Thành phần nguyên tử",
          questions: [
            {
              id: '1',
              // FIX: Changed grade from number to string to match the type definition.
              grade: "10",
              chapter: "Chương 1: Nguyên tử",
              lesson: "Bài 1: Thành phần nguyên tử",
              questionText: "Hạt nhân của hầu hết các nguyên tử được cấu tạo bởi các hạt nào?",
              type: QuestionType.MULTIPLE_CHOICE,
              options: [
                { id: '1-1', text: "Proton và notron" },
                { id: '1-2', text: "Electron và proton" },
                { id: '1-3', text: "Notron và electron" },
                { id: '1-4', text: "Chỉ có proton" },
              ],
              correctOptionId: '1-1',
              explanation: "Hạt nhân nguyên tử được cấu tạo bởi các hạt proton (mang điện tích dương) và notron (không mang điện). Riêng nguyên tử hiđro ($^1_1H$) chỉ có 1 proton trong hạt nhân.",
              // FIX: Added missing 'level' property.
              level: CognitiveLevel.KNOWLEDGE,
            },
            {
              id: '2',
              // FIX: Changed grade from number to string to match the type definition.
              grade: "10",
              chapter: "Chương 1: Nguyên tử",
              lesson: "Bài 1: Thành phần nguyên tử",
              questionText: "Xác định các phát biểu sau là Đúng hay Sai về nguyên tử Oxi ($Z=8, A=16$):",
              type: QuestionType.TRUE_FALSE,
              statements: [
                { id: '2-1', statement: "Nguyên tử Oxi có 8 proton.", isCorrect: true },
                { id: '2-2', statement: "Nguyên tử Oxi có 16 notron.", isCorrect: false },
                { id: '2-3', statement: "Nguyên tử Oxi có 8 electron.", isCorrect: true },
                { id: '2-4', statement: "Số khối của Oxi là 8.", isCorrect: false },
              ],
              // FIX: Added missing 'level' property.
              level: CognitiveLevel.COMPREHENSION,
            },
          ]
        }
      }
    }
  },
  "11": {
    "ch-11-1": {
      name: "Chương 2: Nitơ - Photpho",
      lessons: {
        "l-11-1-1": {
          name: "Bài 5: Axit nitric và muối nitrat",
          questions: [
            {
              id: '3',
              // FIX: Changed grade from number to string to match the type definition.
              grade: "11",
              chapter: "Chương 2: Nitơ - Photpho",
              lesson: "Bài 5: Axit nitric và muối nitrat",
              questionText: "Axit nitric ($HNO_3$) thể hiện tính chất hóa học đặc trưng nào khi tác dụng với kim loại?",
              type: QuestionType.MULTIPLE_CHOICE,
              options: [
                { id: '3-1', text: "Tính axit mạnh và tính oxi hóa mạnh" },
                { id: '3-2', text: "Tính axit yếu và tính khử mạnh" },
                { id: '3-3', text: "Tính bazơ" },
                { id: '3-4', text: "Tính lưỡng tính" },
              ],
              correctOptionId: '3-1',
              // FIX: Added missing 'level' property.
              level: CognitiveLevel.COMPREHENSION,
            },
          ]
        }
      }
    }
  },
  "12": {
    "ch-12-1": {
      name: "Chương 1: Este - Lipit",
      lessons: {
        "l-12-1-1": {
          name: "Bài 1: Este",
          questions: [
            {
              id: '12-1',
              // FIX: Changed grade from number to string to match the type definition.
              grade: "12",
              chapter: "Chương 1: Este - Lipit",
              lesson: "Bài 1: Este",
              questionText: "Este etyl axetat có công thức hóa học là gì?",
              type: QuestionType.MULTIPLE_CHOICE,
              options: [
                { id: '12-1-1', text: "$CH_3COOCH_3$" },
                { id: '12-1-2', text: "$C_2H_5COOCH_3$" },
                { id: '12-1-3', text: "$CH_3COOC_2H_5$" },
                { id: '12-1-4', text: "$HCOOC_2H_5$" },
              ],
              correctOptionId: '12-1-3',
              // FIX: Added missing 'level' property.
              level: CognitiveLevel.KNOWLEDGE,
            },
            {
              id: '12-2',
              // FIX: Changed grade from number to string to match the type definition.
              grade: "12",
              chapter: "Chương 1: Este - Lipit",
              lesson: "Bài 1: Este",
              questionText: "Xác định các phát biểu sau là Đúng hay Sai về tính chất của este:",
              type: QuestionType.TRUE_FALSE,
              statements: [
                { id: '12-2-1', statement: "Phản ứng thủy phân este trong môi trường axit là phản ứng thuận nghịch.", isCorrect: true },
                { id: '12-2-2', statement: "Este thường là chất lỏng, nhẹ hơn nước và tan nhiều trong nước.", isCorrect: false },
                { id: '12-2-3', statement: "Phản ứng giữa axit và ancol tạo este được gọi là phản ứng xà phòng hóa.", isCorrect: false },
              ],
              // FIX: Added missing 'level' property.
              level: CognitiveLevel.COMPREHENSION,
            },
          ]
        }
      }
    }
  }
};

export const mockExams: Exam[] = [
    {
        id: 'exam-1',
        name: 'Đề kiểm tra 15 phút - Chương 1 (Lớp 10)',
        grade: 10,
        questionIds: ['1', '2']
    },
    {
        id: 'exam-2',
        name: 'Đề kiểm tra giữa kỳ - Lớp 11',
        grade: 11,
        questionIds: ['3']
    },
    {
        id: 'exam-3',
        name: 'Đề kiểm tra Este - Lipit (Lớp 12)',
        grade: 12,
        questionIds: ['12-1', '12-2']
    }
];