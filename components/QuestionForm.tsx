import React, { useState, useEffect } from 'react';
// FIX: Import CognitiveLevel to use for the new 'level' state.
import { Question, QuestionType, Option, TrueFalseStatement, CognitiveLevel, EssayQuestion } from '../types';
import KatexRenderer from './KatexRenderer';
import { generateQuestionTextFromImage } from '../services/importService';

interface QuestionFormProps {
  onSave: (question: Question) => void;
  onCancel: () => void;
  existingQuestion?: Question | null;
}

const QuestionForm: React.FC<QuestionFormProps> = ({ onSave, onCancel, existingQuestion }) => {
  const [questionText, setQuestionText] = useState('');
  const [explanation, setExplanation] = useState('');
  // FIX: Changed grade state to string to match the type definition.
  const [grade, setGrade] = useState('10');
  const [chapter, setChapter] = useState('');
  const [lesson, setLesson] = useState('');
  // FIX: Added state for CognitiveLevel to be included when saving a question.
  const [level, setLevel] = useState<CognitiveLevel>(CognitiveLevel.KNOWLEDGE);
  const [questionType, setQuestionType] = useState<QuestionType>(QuestionType.MULTIPLE_CHOICE);
  
  const [options, setOptions] = useState<Option[]>([
    { id: `opt-${Date.now()}-1`, text: '' },
    { id: `opt-${Date.now()}-2`, text: '' },
    { id: `opt-${Date.now()}-3`, text: '' },
    { id: `opt-${Date.now()}-4`, text: '' },
  ]);
  const [correctOptionId, setCorrectOptionId] = useState<string>('');
  
  const [statements, setStatements] = useState<TrueFalseStatement[]>([
    { id: `stmt-${Date.now()}-1`, statement: '', isCorrect: true },
    { id: `stmt-${Date.now()}-2`, statement: '', isCorrect: false },
  ]);

  // State for image generation
  const [isGeneratingFromImage, setIsGeneratingFromImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);


  useEffect(() => {
    if (existingQuestion) {
      setQuestionText(existingQuestion.questionText);
      setExplanation(existingQuestion.explanation || '');
      // FIX: The type of existingQuestion.grade is string, which now matches the state type.
      setGrade(existingQuestion.grade);
      setChapter(existingQuestion.chapter);
      setLesson(existingQuestion.lesson);
      // FIX: Set level from existing question.
      setLevel(existingQuestion.level);
      setQuestionType(existingQuestion.type);
      setImagePreview(existingQuestion.imageUrl || null);
      if (existingQuestion.type === QuestionType.MULTIPLE_CHOICE) {
        setOptions(existingQuestion.options);
        setCorrectOptionId(existingQuestion.correctOptionId);
      // FIX: Use `else if` to correctly narrow the type and avoid trying to access `statements` on an `EssayQuestion`.
      } else if (existingQuestion.type === QuestionType.TRUE_FALSE) {
        setStatements(existingQuestion.statements);
      }
    }
  }, [existingQuestion]);

  const handleOptionChange = (id: string, text: string) => {
    setOptions(options.map(opt => opt.id === id ? { ...opt, text } : opt));
  };

  const handleStatementChange = (id: string, statement: string) => {
    setStatements(statements.map(stmt => stmt.id === id ? { ...stmt, statement } : stmt));
  };

  const handleStatementCorrectnessChange = (id: string, isCorrect: boolean) => {
    setStatements(statements.map(stmt => stmt.id === id ? { ...stmt, isCorrect } : stmt));
  };
  
  const addStatement = () => {
    setStatements([...statements, { id: `stmt-${Date.now()}`, statement: '', isCorrect: true }]);
  };

  const removeStatement = (id: string) => {
    setStatements(statements.filter(stmt => stmt.id !== id));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    } else {
        setImageFile(null);
        setImagePreview(null);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    const fileInput = document.getElementById('image-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  const handleGenerateFromImage = async () => {
      if (!imageFile || !imagePreview) {
          alert("Vui lòng chọn một hình ảnh.");
          return;
      }
      setIsGeneratingFromImage(true);
      try {
          const base64Data = imagePreview.split(',')[1];
          const description = await generateQuestionTextFromImage(base64Data, imageFile.type);
          setQuestionText(prev => `${prev}\n\n${description}`.trim());
      } catch (error) {
          console.error("Error generating text from image:", error);
          alert("Không thể tạo nội dung từ hình ảnh. Vui lòng thử lại.");
      } finally {
          setIsGeneratingFromImage(false);
      }
  };

  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const baseData = {
      id: existingQuestion?.id || `q-${Date.now()}`,
      questionText,
      explanation,
      grade,
      chapter,
      lesson,
      level,
      imageUrl: imagePreview || undefined,
    };

    if (questionType === QuestionType.MULTIPLE_CHOICE) {
      if (!correctOptionId || options.some(o => !o.text.trim())) {
        alert("Vui lòng điền đầy đủ các lựa chọn và chọn đáp án đúng.");
        return;
      }
      onSave({ ...baseData, type: QuestionType.MULTIPLE_CHOICE, options, correctOptionId });
    } else if (questionType === QuestionType.TRUE_FALSE) {
       if (statements.some(s => !s.statement.trim())) {
        alert("Vui lòng điền đầy đủ nội dung các mệnh đề.");
        return;
      }
      onSave({ ...baseData, type: QuestionType.TRUE_FALSE, statements });
    } else if (questionType === QuestionType.ESSAY) {
        onSave({ ...baseData, type: QuestionType.ESSAY, explanation: '' });
    }
  };

  return (
    <div className="bg-secondary p-8 rounded-lg shadow-2xl max-h-[90vh] overflow-y-auto w-full max-w-2xl">
      <h2 className="text-2xl font-bold mb-6 text-highlight">{existingQuestion ? 'Chỉnh sửa câu hỏi' : 'Tạo câu hỏi mới'}</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 text-sm font-medium text-accent">Lớp</label>
            {/* FIX: Set grade value from string state and update with string from e.target.value. Use string values for options. */}
            <select value={grade} onChange={e => setGrade(e.target.value)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required>
                <option value="8">8</option>
                <option value="9">9</option>
                <option value="10">10</option>
                <option value="11">11</option>
                <option value="12">12</option>
            </select>
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium text-accent">Chương</label>
            <input type="text" value={chapter} onChange={e => setChapter(e.target.value)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required />
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium text-accent">Bài/Chủ đề</label>
            <input type="text" value={lesson} onChange={e => setLesson(e.target.value)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required />
          </div>
          {/* FIX: Added a select input for the cognitive level. */}
          <div>
            <label className="block mb-2 text-sm font-medium text-accent">Mức độ</label>
            <select value={level} onChange={e => setLevel(e.target.value as CognitiveLevel)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required>
                <option value={CognitiveLevel.KNOWLEDGE}>Biết</option>
                <option value={CognitiveLevel.COMPREHENSION}>Hiểu</option>
                <option value={CognitiveLevel.APPLICATION}>Vận dụng</option>
            </select>
          </div>
        </div>

        {/* Question Text */}
        <div>
          <label className="block mb-2 text-sm font-medium text-accent">Nội dung câu hỏi (hỗ trợ KaTeX)</label>
          <textarea value={questionText} onChange={e => setQuestionText(e.target.value)} rows={4} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required />
          <div className="mt-2 p-3 bg-primary rounded-md border border-tertiary">
            <span className="text-sm text-accent">Xem trước: </span><KatexRenderer content={questionText} />
          </div>
        </div>
        
        {/* AI Image Generation */}
        <div>
          <label className="block mb-2 text-sm font-medium text-accent">Thêm ảnh (tùy chọn)</label>
          <div className="flex items-center gap-4 p-3 bg-tertiary rounded-md border border-accent">
            <input 
              id="image-upload"
              type="file" 
              accept="image/*" 
              onChange={handleImageChange} 
              className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-highlight file:text-white hover:file:bg-blue-500"
            />
            <button 
              type="button" 
              onClick={handleGenerateFromImage}
              disabled={!imageFile || isGeneratingFromImage}
              className="ml-auto bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-tertiary disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isGeneratingFromImage && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
              {isGeneratingFromImage ? 'Đang phân tích...' : '✨ Tạo nội dung từ ảnh (AI)'}
            </button>
          </div>
          {imagePreview && (
            <div className="mt-4 relative inline-block">
              <img src={imagePreview} alt="Xem trước" className="max-h-48 rounded-lg border border-tertiary" />
              <button 
                type="button" 
                onClick={removeImage}
                className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                aria-label="Xóa ảnh"
              >
                &times;
              </button>
            </div>
          )}
        </div>


        {/* Explanation */}
        {questionType !== QuestionType.ESSAY && (
            <div>
            <label className="block mb-2 text-sm font-medium text-accent">Lời giải thích (tùy chọn, hỗ trợ KaTeX)</label>
            <textarea value={explanation} onChange={e => setExplanation(e.target.value)} rows={3} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" />
            <div className="mt-2 p-3 bg-primary rounded-md border border-tertiary">
                <span className="text-sm text-accent">Xem trước lời giải: </span><KatexRenderer content={explanation} />
            </div>
            </div>
        )}

        {/* Question Type Selector */}
        <div>
          <label className="block mb-2 text-sm font-medium text-accent">Loại câu hỏi</label>
          <select value={questionType} onChange={e => setQuestionType(e.target.value as QuestionType)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight">
            <option value={QuestionType.MULTIPLE_CHOICE}>Trắc nghiệm 4 đáp án</option>
            <option value={QuestionType.TRUE_FALSE}>Trắc nghiệm Đúng/Sai</option>
            <option value={QuestionType.ESSAY}>Tự luận</option>
          </select>
        </div>

        {/* Answers */}
        {questionType === QuestionType.MULTIPLE_CHOICE ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-accent">Các lựa chọn</h3>
            {options.map((opt) => (
              <div key={opt.id} className="flex items-center gap-4">
                <input type="radio" name="correct-option" checked={correctOptionId === opt.id} onChange={() => setCorrectOptionId(opt.id)} className="w-5 h-5 accent-highlight"/>
                <input type="text" value={opt.text} onChange={e => handleOptionChange(opt.id, e.target.value)} placeholder={`Lựa chọn...`} className="flex-grow bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" />
              </div>
            ))}
          </div>
        ) : questionType === QuestionType.TRUE_FALSE ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-accent">Các mệnh đề Đúng/Sai</h3>
            {statements.map((stmt) => (
              <div key={stmt.id} className="bg-tertiary p-4 rounded-md space-y-2">
                <textarea value={stmt.statement} onChange={e => handleStatementChange(stmt.id, e.target.value)} placeholder="Nội dung mệnh đề..." rows={2} className="w-full bg-primary p-2 rounded-md border border-accent"/>
                <div className="flex items-center gap-4">
                  <label className="flex items-center"><input type="radio" name={`stmt-correct-${stmt.id}`} checked={stmt.isCorrect} onChange={() => handleStatementCorrectnessChange(stmt.id, true)} className="w-4 h-4 mr-2 accent-highlight"/> Đúng</label>
                  <label className="flex items-center"><input type="radio" name={`stmt-correct-${stmt.id}`} checked={!stmt.isCorrect} onChange={() => handleStatementCorrectnessChange(stmt.id, false)} className="w-4 h-4 mr-2 accent-highlight"/> Sai</label>
                   <button type="button" onClick={() => removeStatement(stmt.id)} className="ml-auto text-red-400 hover:text-red-600">Xóa</button>
                </div>
              </div>
            ))}
             <button type="button" onClick={addStatement} className="text-highlight hover:underline">Thêm mệnh đề</button>
          </div>
        ) : null}

        {/* Actions */}
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onCancel} className="bg-tertiary hover:bg-accent text-light font-bold py-2 px-6 rounded-lg">Hủy</button>
          <button type="submit" className="bg-highlight hover:bg-blue-500 text-white font-bold py-2 px-6 rounded-lg">Lưu</button>
        </div>
      </form>
    </div>
  );
};

export default QuestionForm;