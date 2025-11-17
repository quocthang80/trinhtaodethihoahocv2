import React, { useState, useEffect, useMemo } from 'react';
// FIX: The Exam type is now correctly exported from types.ts
import { Exam, Question, QuestionType, MultipleChoiceQuestion, TrueFalseQuestion } from '../types';
import KatexRenderer from './KatexRenderer';
// FIX: The generateExamWithAI function now exists in importService.ts
import { generateExamWithAI } from '../services/importService';

interface ExamFormProps {
  onSave: (examData: { name: string; grade: number; questionIds: string[] }) => void;
  onCancel: () => void;
  allQuestions: Question[];
  existingExam?: Exam | null;
}

// A new component for displaying questions in the selection list
const SelectableQuestionCard: React.FC<{ question: Question, isSelected: boolean, onToggleSelect: (id: string) => void }> = ({ question, isSelected, onToggleSelect }) => (
  <div className={`flex items-start gap-4 p-3 border-b border-tertiary last:border-b-0 transition-colors ${isSelected ? 'bg-primary' : 'hover:bg-tertiary/50'}`}>
    <input
      type="checkbox"
      checked={isSelected}
      onChange={() => onToggleSelect(question.id)}
      className="mt-1 w-5 h-5 accent-highlight flex-shrink-0"
    />
    <div className="flex-grow cursor-pointer" onClick={() => onToggleSelect(question.id)}>
      <div className="prose prose-invert max-w-none text-sm">
        <p className="font-semibold mb-2"><KatexRenderer content={question.questionText} /></p>
        {question.type === QuestionType.MULTIPLE_CHOICE && (
          <ul className="list-none p-0 m-0 space-y-1 text-xs">
            {(question as MultipleChoiceQuestion).options.map((opt, i) => (
              <li key={opt.id} className={`${opt.id === (question as MultipleChoiceQuestion).correctOptionId ? 'text-green-300 font-medium' : 'text-gray-400'}`}>
                {String.fromCharCode(65 + i)}. <KatexRenderer content={opt.text} />
              </li>
            ))}
          </ul>
        )}
        {question.type === QuestionType.TRUE_FALSE && (
          <ul className="list-none p-0 m-0 space-y-1 text-xs">
            {(question as TrueFalseQuestion).statements.map((stmt, i) => (
              <li key={stmt.id} className="text-gray-400">
                {i + 1}. <KatexRenderer content={stmt.statement} /> - <span className="font-semibold">{stmt.isCorrect ? 'Đúng' : 'Sai'}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <span className="text-xs text-accent block mt-2">({question.chapter} - {question.lesson})</span>
    </div>
  </div>
);


const ExamForm: React.FC<ExamFormProps> = ({ onSave, onCancel, allQuestions, existingExam }) => {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<number>(10);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'manual' | 'ai'>('manual');
  
  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (existingExam) {
      setName(existingExam.name);
      setGrade(existingExam.grade);
      setSelectedQuestionIds(new Set(existingExam.questionIds));
    }
  }, [existingExam]);

  const handleToggleQuestion = (id: string) => {
    setSelectedQuestionIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };
  
  const handleGenerateExam = async () => {
    setIsGenerating(true);
    try {
        // FIX: Compare question.grade (string) with the grade state (number) by converting the number to a string.
        const questionIds = await generateExamWithAI(aiPrompt, allQuestions.filter(q => q.grade === String(grade)));
        if (questionIds.length > 0) {
            setSelectedQuestionIds(new Set(questionIds));
            setName(prevName => prevName || `Đề do AI tạo - Lớp ${grade}`);
            setActiveTab('manual');
            alert(`AI đã chọn ${questionIds.length} câu hỏi. Vui lòng xem lại và lưu đề thi.`);
        }
    } catch(e) {
        console.error(e);
    } finally {
        setIsGenerating(false);
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || selectedQuestionIds.size === 0) {
      alert("Vui lòng nhập tên đề thi và chọn ít nhất một câu hỏi.");
      return;
    }
    onSave({ name, grade, questionIds: Array.from(selectedQuestionIds) });
  };

  const filteredQuestions = useMemo(() => {
    return allQuestions
      // FIX: Compare question.grade (string) with the grade state (number) by converting the number to a string.
      .filter(q => q.grade === String(grade))
      .filter(q => q.questionText.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [allQuestions, grade, searchTerm]);

  return (
    <div className="bg-secondary p-8 rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
      <h2 className="text-2xl font-bold mb-6 text-highlight">{existingExam ? 'Chỉnh sửa đề thi' : 'Tạo đề thi mới'}</h2>
      <form onSubmit={handleSubmit} className="space-y-6 flex-grow flex flex-col min-h-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 text-sm font-medium text-accent">Tên đề thi</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required />
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium text-accent">Lớp</label>
            <select value={grade} onChange={e => setGrade(Number(e.target.value))} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required>
              <option value={8}>8</option>
              <option value={9}>9</option>
              <option value={10}>10</option>
              <option value={11}>11</option>
              <option value={12}>12</option>
            </select>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b border-tertiary mb-4">
            <button type="button" onClick={() => setActiveTab('manual')} className={`py-2 px-4 font-medium ${activeTab === 'manual' ? 'border-b-2 border-highlight text-highlight' : 'text-accent hover:bg-tertiary'}`}>
                Tạo thủ công
            </button>
            <button type="button" onClick={() => setActiveTab('ai')} className={`py-2 px-4 font-medium ${activeTab === 'ai' ? 'border-b-2 border-highlight text-highlight' : 'text-accent hover:bg-tertiary'}`}>
                Tạo bằng AI ✨
            </button>
        </div>

        <div className="flex-grow flex flex-col min-h-0">
            {activeTab === 'manual' && (
                <>
                    <h3 className="text-lg font-semibold text-accent mb-2">Chọn câu hỏi (đã chọn {selectedQuestionIds.size})</h3>
                    <input
                        type="text"
                        placeholder="Tìm kiếm trong các câu hỏi của lớp đã chọn..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight mb-4"
                    />
                    <div className="overflow-y-auto bg-primary p-2 rounded-md border border-tertiary flex-grow">
                        {filteredQuestions.length > 0 ? (
                        filteredQuestions.map(q => (
                           <SelectableQuestionCard 
                                key={q.id}
                                question={q}
                                isSelected={selectedQuestionIds.has(q.id)}
                                onToggleSelect={handleToggleQuestion}
                           />
                        ))
                        ) : (
                        <p className="text-accent text-center p-4">Không có câu hỏi nào cho lớp {grade} hoặc khớp với tìm kiếm.</p>
                        )}
                    </div>
                </>
            )}

            {activeTab === 'ai' && (
                <div className="flex flex-col h-full">
                     <h3 className="text-lg font-semibold text-accent mb-2">Mô tả đề thi bạn muốn tạo</h3>
                     <p className="text-sm text-accent mb-4">Cung cấp yêu cầu chi tiết, AI sẽ chọn các câu hỏi phù hợp nhất từ ngân hàng câu hỏi của Lớp {grade}.</p>
                     <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight flex-grow"
                        rows={10}
                        placeholder="Ví dụ: Tạo một đề kiểm tra 15 phút, chương 1, gồm 5 câu trắc nghiệm và 2 câu đúng/sai. Mức độ câu hỏi từ dễ đến trung bình."
                     />
                     <div className="pt-4 text-right">
                        <button type="button" onClick={handleGenerateExam} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg" disabled={isGenerating || !aiPrompt.trim()}>
                            {isGenerating ? 'Đang tạo...' : 'Yêu cầu AI tạo đề'}
                        </button>
                     </div>
                </div>
            )}
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-tertiary mt-4">
          <button type="button" onClick={onCancel} className="bg-tertiary hover:bg-accent text-light font-bold py-2 px-6 rounded-lg">Hủy</button>
          <button type="submit" className="bg-highlight hover:bg-blue-500 text-white font-bold py-2 px-6 rounded-lg">Lưu đề thi</button>
        </div>
      </form>
    </div>
  );
};

export default ExamForm;