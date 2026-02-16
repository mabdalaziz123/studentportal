import React, { useState } from 'react';
import { Program, University } from '../types';
import { Plus, BookOpen, Clock, DollarSign, Calendar } from 'lucide-react';

interface ProgramManagerProps {
  programs: Program[];
  universities: University[];
  onAddProgram: (prog: Program) => void;
}

export const ProgramManager: React.FC<ProgramManagerProps> = ({ programs, universities, onAddProgram }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Program>>({
    name: '',
    universityId: '',
    degree: 'Bachelor',
    language: 'English',
    years: 4,
    fee: 0,
    currency: 'USD',
    deadline: '',
    description: ''
  });

  const getUniversityName = (id: string) => universities.find(u => u.id === id)?.name || 'غير معروف';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.universityId && formData.name) {
      onAddProgram({
        id: Date.now().toString(),
        universityId: formData.universityId,
        name: formData.name,
        degree: formData.degree as any,
        language: formData.language as any,
        years: formData.years || 4,
          fee: formData.fee || 0,
          currency: formData.currency || 'USD',
        deadline: formData.deadline || new Date().toISOString().split('T')[0],
        description: formData.description
      });
      setModalOpen(false);
      setFormData({
        name: '', universityId: '', degree: 'Bachelor', language: 'English', years: 4, fee: 0, currency: 'USD', deadline: '', description: ''
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">إدارة البرامج الدراسية</h2>
          <p className="text-gray-500">قائمة التخصصات المتاحة للتسجيل</p>
        </div>
        <button 
          onClick={() => setModalOpen(true)}
          className="flex items-center space-x-2 space-x-reverse bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          <span>إضافة برنامج</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-medium">اسم الفرع</th>
                <th className="px-6 py-4 font-medium">الجامعة</th>
                <th className="px-6 py-4 font-medium">الدرجة</th>
                <th className="px-6 py-4 font-medium">اللغة</th>
                <th className="px-6 py-4 font-medium">الرسوم</th>
                <th className="px-6 py-4 font-medium">الموعد النهائي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {programs.map((program) => (
                <tr key={program.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{program.name}</td>
                  <td className="px-6 py-4 text-blue-600">{getUniversityName(program.universityId)}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs">{program.degree}</span>
                  </td>
                  <td className="px-6 py-4">{program.language}</td>
                  <td className="px-6 py-4 font-bold text-gray-700">{program.currency ? `${program.currency} ${program.fee.toLocaleString()}` : `$${program.fee.toLocaleString()}`}</td>
                  <td className="px-6 py-4 text-red-500 text-xs">{program.deadline}</td>
                </tr>
              ))}
              {programs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">لا توجد برامج مضافة</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">إضافة برنامج دراسي جديد</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الجامعة</label>
                  <select 
                    required
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.universityId}
                    onChange={e => setFormData({...formData, universityId: e.target.value})}
                  >
                    <option value="">اختر الجامعة</option>
                    {universities.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">اسم البرنامج (الفرع)</label>
                  <input 
                    type="text" 
                    required
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الدرجة</label>
                  <select 
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.degree}
                    onChange={e => setFormData({...formData, degree: e.target.value as any})}
                  >
                    <option value="Bachelor">Bachelor</option>
                    <option value="Master">Master</option>
                    <option value="PhD">PhD</option>
                    <option value="Diploma">Diploma</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">اللغة</label>
                  <select 
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.language}
                    onChange={e => setFormData({...formData, language: e.target.value as any})}
                  >
                    <option value="English">English</option>
                    <option value="Turkish">Turkish</option>
                    <option value="Arabic">Arabic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">عدد السنوات</label>
                  <input 
                    type="number" 
                    min="1"
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.years}
                    onChange={e => setFormData({...formData, years: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الرسوم السنوية ($)</label>
                  <input 
                    type="number" 
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.fee}
                    onChange={e => setFormData({...formData, fee: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">العملة</label>
                  <select value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="TRY">TRY</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">آخر موعد للمفاضلة</label>
                  <input 
                    type="date" 
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.deadline}
                    onChange={e => setFormData({...formData, deadline: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">معلومات عامة / خصومات</label>
                <textarea 
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="flex justify-end space-x-3 space-x-reverse mt-6">
                <button 
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  إلغاء
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  حفظ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};