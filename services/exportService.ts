import saveAs from 'file-saver';
import { Document, Packer, Paragraph, TextRun, AlignmentType, ImageRun } from 'docx';
import { Question, QuestionType, MultipleChoiceQuestion, TrueFalseQuestion } from '../types';

// Updated format function
const formatQuestionToDocx = (question: Question, index: number) => {
  const questionParagraphs: Paragraph[] = [];

  const questionNumberText = `Câu ${index + 1}: `;
  questionParagraphs.push(
    new Paragraph({
      children: [
        new TextRun({ text: questionNumberText, bold: true }),
        new TextRun(question.questionText),
      ],
      style: "wellSpaced",
    })
  );

  if (question.imageUrl && question.imageUrl.startsWith('data:image')) {
      const base64Data = question.imageUrl.split(',')[1];
      questionParagraphs.push(
        new Paragraph({
            children: [
                new ImageRun({
                    data: base64Data,
                    transformation: {
                        width: 450,
                        height: 300,
                    },
                }),
            ],
            alignment: AlignmentType.CENTER,
        })
      );
  }

  if (question.type === QuestionType.MULTIPLE_CHOICE) {
    const mcq = question as MultipleChoiceQuestion;
    const optionLabels = ['A', 'B', 'C', 'D'];
    mcq.options.forEach((option, i) => {
      questionParagraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${optionLabels[i]}. ${option.text}`,
            }),
          ],
          indent: { left: 720 },
          style: "wellSpaced",
        })
      );
    });
  } else if (question.type === QuestionType.TRUE_FALSE) {
    const tfq = question as TrueFalseQuestion;
    tfq.statements.forEach((statement, i) => {
      questionParagraphs.push(
        new Paragraph({
            children: [
                new TextRun(`  ${i + 1}) ${statement.statement}`),
            ],
            indent: { left: 720 },
            style: "wellSpaced",
        })
      );
    });
  } else if (question.type === QuestionType.ESSAY) {
    // Add space for the answer
    for (let i = 0; i < 5; i++) {
        questionParagraphs.push(new Paragraph({ children: [new TextRun("__________________________________________________________________")] }));
    }
  }

  // Add space between questions
  questionParagraphs.push(new Paragraph({ text: "" })); 

  return questionParagraphs;
};

const createAnswerKey = (questions: Question[]) => {
    const answerKeyParagraphs: Paragraph[] = [
        new Paragraph({ text: "ĐÁP ÁN", style: "heading", alignment: AlignmentType.CENTER }),
    ];
    
    questions.forEach((q, i) => {
        let answerText = `${i + 1}. `;
        if (q.type === QuestionType.MULTIPLE_CHOICE) {
            const mcq = q as MultipleChoiceQuestion;
            const correctIndex = mcq.options.findIndex(opt => opt.id === mcq.correctOptionId);
            answerText += String.fromCharCode(65 + correctIndex);
        } else if (q.type === QuestionType.TRUE_FALSE) {
            const tfq = q as TrueFalseQuestion;
            answerText += tfq.statements.map(s => s.isCorrect ? 'Đ' : 'S').join(' - ');
        } else {
            answerText += 'Tự luận';
        }
        answerKeyParagraphs.push(new Paragraph({ text: answerText, style: "wellSpaced" }));
    });
    
    return answerKeyParagraphs;
}

const createExplanations = (questions: Question[]) => {
    const explanationParagraphs: Paragraph[] = [
         new Paragraph({ text: "LỜI GIẢI CHI TIẾT", style: "heading", alignment: AlignmentType.CENTER }),
    ];

    questions.forEach((q, i) => {
        if (q.explanation) {
             explanationParagraphs.push(
                new Paragraph({
                    children: [
                        new TextRun({ text: `Câu ${i + 1}: `, bold: true }),
                        new TextRun({ text: q.explanation, italics: true }),
                    ],
                    style: "wellSpaced",
                })
             );
        }
    });

    // Only add the section if there are explanations
    return explanationParagraphs.length > 1 ? explanationParagraphs : [];
}

export const exportExamToDocx = async (questions: Question[], examInfo: { grade: string, chapter: string, lesson: string }, fileName: string = 'de-thi.docx') => {
  if (questions.length === 0) {
    alert("Không có câu hỏi nào để xuất.");
    return;
  }

  const doc = new Document({
    styles: {
        paragraphStyles: [
            {
                id: "wellSpaced",
                name: "Well Spaced",
                basedOn: "Normal",
                next: "Normal",
                quickFormat: true,
                run: {
                    font: "Times New Roman",
                    size: 26, // 13pt
                },
                paragraph: {
                    spacing: { after: 120, line: 276 },
                },
            },
            {
                id: "heading",
                name: "Heading 1",
                basedOn: "Normal",
                next: "Normal",
                quickFormat: true,
                run: {
                    font: "Times New Roman",
                    size: 32, // 16pt
                    bold: true,
                },
                paragraph: {
                    spacing: { before: 240, after: 120 },
                },
            },
        ],
    },
    sections: [{
      children: [
        new Paragraph({ text: `ĐỀ KIỂM TRA HÓA HỌC - LỚP ${examInfo.grade}`, style: "heading", alignment: AlignmentType.CENTER }),
        new Paragraph({ text: `Chương: ${examInfo.chapter}`, style: "wellSpaced", alignment: AlignmentType.CENTER }),
        new Paragraph({ text: `Bài: ${examInfo.lesson}`, style: "wellSpaced", alignment: AlignmentType.CENTER }),
        new Paragraph({ text: "" }),
        ...questions.flatMap((q, i) => formatQuestionToDocx(q, i)),
        new Paragraph({ text: "" }),
        ...createAnswerKey(questions),
        new Paragraph({ text: "" }),
        ...createExplanations(questions),
      ],
    }],
  });

  try {
    const blob = await Packer.toBlob(doc);
    saveAs(blob, fileName);
  } catch(e) {
    console.error("Error creating docx file", e);
    alert("Đã có lỗi xảy ra khi tạo file Word. Vui lòng thử lại.");
  }
};