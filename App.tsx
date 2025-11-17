import React, { useState } from 'react';
import { Question, QuestionType, MultipleChoiceQuestion, TrueFalseQuestion, EssayQuestion } from './types';
import KatexRenderer from './components/KatexRenderer';
import { generateExam, ExamParams } from './services/importService';
import { exportExamToDocx } from './services/exportService';
import QuestionForm from './components/QuestionForm';


// A simplified card to display generated questions
const QuestionCard: React.FC<{ question: Question, index: number, onEdit: (question: Question) => void }> = ({ question, index, onEdit }) => {
    const [isExplanationVisible, setIsExplanationVisible] = useState(false);

    return (
        <div className="bg-secondary p-4 rounded-lg shadow-md mb-4">
            <div className="flex items-start gap-4">
                <div className="flex-grow">
                    <div className="prose prose-invert max-w-none">
                        <div className="flex justify-between items-start">
                            <p className="font-semibold flex-grow"><span className="text-highlight">Câu {index + 1}: </span><KatexRenderer content={question.questionText} /></p>
                            <span className="text-xs bg-tertiary text-accent px-2 py-1 rounded-full flex-shrink-0 ml-4">{question.level}</span>
                        </div>
                        
                        {question.imageUrl && (
                            <div className="my-2">
                                <img src={question.imageUrl} alt={`Hình minh họa cho câu ${index + 1}`} className="max-w-xs max-h-48 rounded-md border border-tertiary" />
                            </div>
                        )}

                        {question.type === QuestionType.MULTIPLE_CHOICE && (
                            <ul className="list-none p-0 my-2 space-y-1 text-sm">
                                {(question as MultipleChoiceQuestion).options.map((opt, i) => (
                                    <li key={opt.id} className={`${opt.id === (question as MultipleChoiceQuestion).correctOptionId ? 'text-green-400 font-bold' : ''}`}>
                                        {String.fromCharCode(65 + i)}. <KatexRenderer content={opt.text} />
                                    </li>

                                ))}
                            </ul>
                        )}
                         {question.type === QuestionType.TRUE_FALSE && (
                            <ul className="list-none p-0 my-2 space-y-1 text-sm">
                                {(question as TrueFalseQuestion).statements.map((stmt, i) => (
                                    <li key={stmt.id}>
                                       {i+1}. <KatexRenderer content={stmt.statement} /> - <span className="font-bold">{stmt.isCorrect ? 'Đúng' : 'Sai'}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                         {question.type === QuestionType.ESSAY && (
                            <div className="my-2 p-2 border-l-2 border-tertiary">
                                <em className="text-accent text-sm">Câu hỏi tự luận.</em>
                            </div>
                         )}
                    </div>
                </div>
                <div className="flex-shrink-0 flex flex-col sm:flex-row gap-2">
                     <button onClick={() => onEdit(question)} className="text-sm bg-blue-800 hover:bg-blue-700 text-white py-1 px-3 rounded">
                        Sửa
                    </button>
                    {question.explanation && (
                        <button onClick={() => setIsExplanationVisible(!isExplanationVisible)} className="text-sm bg-tertiary hover:bg-accent text-white py-1 px-3 rounded">
                            {isExplanationVisible ? 'Ẩn giải' : 'Hiện giải'}
                        </button>
                    )}
                </div>
            </div>
            {isExplanationVisible && question.explanation && (
                <div className="mt-4 pt-3 border-t border-tertiary prose prose-invert max-w-none text-sm bg-primary p-3 rounded-md">
                    <h4 className="text-accent font-bold !mt-0 !mb-2">Lời giải chi tiết:</h4>
                    <p className="!mt-0"><KatexRenderer content={question.explanation} /></p>
                </div>
            )}
        </div>
    );
};

// Input component for DRY code
const NumberInput: React.FC<{label: string, value: number, onChange: (val: number) => void}> = ({label, value, onChange}) => (
    <div>
        <label className="block mb-2 text-sm font-medium text-accent">{label}</label>
        <input 
            type="number"
            value={value}
            onChange={e => onChange(parseInt(e.target.value, 10) || 0)}
            min="0"
            className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight"
        />
    </div>
);


// Main App Component
const App: React.FC = () => {
    // STATE MANAGEMENT
    const [formState, setFormState] = useState<ExamParams>({
        grade: '10',
        chapter: 'Chương 1: Nguyên tử',
        lesson: 'Bài 2: Cấu tạo nguyên tử',
        numMC: 5,
        numTF: 2,
        numEssay: 1,
        numKnowledge: 4,
        numComprehension: 3,
        numApplication: 1,
    });
    const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    
    // State for editing a question
    const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
    const [isQuestionFormVisible, setIsQuestionFormVisible] = useState(false);


    const handleFormChange = (field: keyof ExamParams, value: string | number) => {
        setFormState(prev => ({ ...prev, [field]: value }));
    };
    
    const totalQuestions = formState.numMC + formState.numTF + formState.numEssay;
    const totalCognitive = formState.numKnowledge + formState.numComprehension + formState.numApplication;
    const isSumMismatch = totalQuestions !== totalCognitive;

    const handleGenerate = async () => {
        if (isSumMismatch) {
            alert('Tổng số câu hỏi không khớp với tổng số câu theo mức độ nhận thức. Vui lòng điều chỉnh lại.');
            return;
        }
        if (totalQuestions === 0) {
            alert('Vui lòng nhập số lượng câu hỏi cần tạo.');
            return;
        }
        setIsGenerating(true);
        setGeneratedQuestions([]);
        try {
            const questions = await generateExam(formState);
            setGeneratedQuestions(questions);
        } catch (error) {
            console.error("Generation failed:", error);
            // Alert is handled in the service
        } finally {
            setIsGenerating(false);
        }
    };

    const handleExport = () => {
        exportExamToDocx(generatedQuestions, formState);
    };

    // Handlers for editing questions
    const handleStartEdit = (question: Question) => {
        setEditingQuestion(question);
        setIsQuestionFormVisible(true);
    };

    const handleCancelEdit = () => {
        setEditingQuestion(null);
        setIsQuestionFormVisible(false);
    };

    const handleSaveEditedQuestion = (updatedQuestion: Question) => {
        setGeneratedQuestions(prevQuestions => 
            prevQuestions.map(q => q.id === updatedQuestion.id ? updatedQuestion : q)
        );
        setIsQuestionFormVisible(false);
        setEditingQuestion(null);
    };


    // MAIN RENDER
    return (
        <div className="bg-primary text-light min-h-screen font-sans flex flex-col">
            {/* Header */}
            <header className="bg-secondary p-4 shadow-lg flex justify-between items-center z-10">
                <h1 className="text-2xl font-bold text-highlight">Trợ lý tạo đề thi Hóa học bằng AI</h1>
            </header>

            <div className="flex flex-col md:flex-row flex-1 overflow-hidden p-4 md:p-6 lg:p-8 gap-8">
                {/* Control Panel */}
                <aside className="w-full md:w-2/5 lg:w-1/3 xl:w-1/4 bg-secondary p-6 rounded-lg shadow-xl flex-shrink-0 flex flex-col">
                    <h2 className="text-xl font-bold text-accent mb-6 border-b border-tertiary pb-4">Nhập yêu cầu tạo đề</h2>
                    <div className="space-y-4 overflow-y-auto pr-2 flex-grow">
                        <div>
                            <label className="block mb-2 text-sm font-medium text-accent">Lớp</label>
                            <input type="text" value={formState.grade} onChange={e => handleFormChange('grade', e.target.value)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required />
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-accent">Chương</label>
                            <input type="text" value={formState.chapter} onChange={e => handleFormChange('chapter', e.target.value)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required />
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-accent">Bài/Chủ đề</label>
                            <input type="text" value={formState.lesson} onChange={e => handleFormChange('lesson', e.target.value)} className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight" required />
                        </div>
                        
                        <h3 className="text-lg font-semibold text-accent pt-4 border-t border-tertiary">Loại câu hỏi ({totalQuestions})</h3>
                        <NumberInput label="Số câu trắc nghiệm" value={formState.numMC} onChange={val => handleFormChange('numMC', val)} />
                        <NumberInput label="Số câu Đúng/Sai" value={formState.numTF} onChange={val => handleFormChange('numTF', val)} />
                        <NumberInput label="Số câu Tự luận" value={formState.numEssay} onChange={val => handleFormChange('numEssay', val)} />

                        <h3 className="text-lg font-semibold text-accent pt-4 border-t border-tertiary">Mức độ nhận thức ({totalCognitive})</h3>
                        <NumberInput label="Biết" value={formState.numKnowledge} onChange={val => handleFormChange('numKnowledge', val)} />
                        <NumberInput label="Hiểu" value={formState.numComprehension} onChange={val => handleFormChange('numComprehension', val)} />
                        <NumberInput label="Vận dụng" value={formState.numApplication} onChange={val => handleFormChange('numApplication', val)} />

                    </div>
                    
                     {isSumMismatch && (
                        <p className="text-red-400 text-sm mt-4 p-2 bg-red-900/50 rounded">
                            Tổng số câu hỏi ({totalQuestions}) phải bằng tổng mức độ nhận thức ({totalCognitive}).
                        </p>
                    )}

                    <div className="mt-auto pt-6">
                        <button 
                            onClick={handleGenerate} 
                            className="w-full bg-highlight hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg disabled:bg-tertiary disabled:cursor-not-allowed"
                            disabled={isGenerating || isSumMismatch}
                        >
                            {isGenerating ? 'Đang tạo...' : 'Tạo đề thi'}
                        </button>
                    </div>
                </aside>
                
                {/* Main Content */}
                <main className="flex-1 overflow-y-auto bg-secondary p-6 rounded-lg shadow-xl">
                    <div className="flex justify-between items-center mb-4">
                       <h2 className="text-xl font-bold">
                           Nội dung đề thi
                           {generatedQuestions.length > 0 && <span className="text-base font-normal text-accent ml-2">({generatedQuestions.length} câu)</span>}
                       </h2>
                       <button onClick={handleExport} className="bg-blue-800 hover:bg-blue-900 text-white font-bold py-2 px-4 rounded-lg" disabled={generatedQuestions.length === 0 || isGenerating}>
                           Xuất ra file Word
                       </button>
                    </div>
                     <div>
                        {isGenerating && (
                            <div className="text-center p-10">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-highlight mx-auto"></div>
                                <p className="mt-4 text-accent">AI đang làm việc, vui lòng chờ trong giây lát...</p>
                            </div>
                        )}
                        {!isGenerating && generatedQuestions.length > 0 && generatedQuestions.map((q, i) => (
                           <QuestionCard 
                                key={q.id} 
                                question={q}
                                index={i}
                                onEdit={handleStartEdit}
                           />
                        ))}
                        {!isGenerating && generatedQuestions.length === 0 && (
                            <div className="text-center text-accent mt-8 h-full flex flex-col items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-tertiary mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3 className="text-lg font-semibold">Chưa có đề thi nào được tạo</h3>
                                <p className="max-w-md mt-2">Hãy điền các yêu cầu vào bảng điều khiển bên trái và nhấn "Tạo đề thi" để bắt đầu.</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Edit Question Modal */}
            {isQuestionFormVisible && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <QuestionForm
                        onSave={handleSaveEditedQuestion}
                        onCancel={handleCancelEdit}
                        existingQuestion={editingQuestion}
                    />
                </div>
            )}
        </div>
    );
};

export default App;