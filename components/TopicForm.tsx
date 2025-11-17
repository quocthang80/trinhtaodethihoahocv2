// FIX: Replaced placeholder content with a functional form component to create and edit topics/lessons.
import React, { useState, useEffect } from 'react';

interface TopicFormProps {
  onSave: (topicName: string) => void;
  onCancel: () => void;
  existingName?: string;
  grade: number;
  chapter: string;
}

const TopicForm: React.FC<TopicFormProps> = ({ onSave, onCancel, existingName = '', grade, chapter }) => {
  const [name, setName] = useState(existingName);

  useEffect(() => {
    setName(existingName);
  }, [existingName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim());
    } else {
      alert("Vui lòng nhập tên bài học/chủ đề.");
    }
  };

  return (
    <div className="bg-secondary p-8 rounded-lg shadow-2xl max-w-md w-full">
      <h2 className="text-2xl font-bold mb-6 text-highlight">{existingName ? 'Đổi tên bài học' : 'Tạo bài học mới'}</h2>
      <p className="text-accent mb-4">Lớp {grade} - {chapter}</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block mb-2 text-sm font-medium text-accent">Tên bài học/chủ đề</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full bg-tertiary p-2.5 rounded-md border border-accent focus:ring-highlight focus:border-highlight"
            required
            autoFocus
          />
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onCancel} className="bg-tertiary hover:bg-accent text-light font-bold py-2 px-6 rounded-lg">Hủy</button>
          <button type="submit" className="bg-highlight hover:bg-blue-500 text-white font-bold py-2 px-6 rounded-lg">Lưu</button>
        </div>
      </form>
    </div>
  );
};

export default TopicForm;
