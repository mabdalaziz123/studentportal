import React, { useState, useRef } from 'react';
import { University } from '../types';
import { Plus, Globe, MapPin, Sparkles } from 'lucide-react';
import { generateUniversityDescription } from '../services/geminiService';
import { useTranslation } from '../hooks/useTranslation';

interface UniversityManagerProps {
  universities: University[];
  onAddUniversity: (uni: University) => void;
}

export const UniversityManager: React.FC<UniversityManagerProps> = ({ universities, onAddUniversity }) => {
  const { t } = useTranslation();
  const [isModalOpen, setModalOpen] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState<Partial<University>>({
    name: '',
    website: '',
    country: 'Turkey',
    description: ''
  });

  const handleAiDescription = async () => {
    if (!formData.name || !formData.country) return;
    setLoadingAi(true);
    const desc = await generateUniversityDescription(formData.name, formData.country);
    setFormData(prev => ({ ...prev, description: desc }));
    setLoadingAi(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.website && formData.country && formData.description) {
      onAddUniversity({
        id: Date.now().toString(),
        name: formData.name,
        website: formData.website,
        country: formData.country as 'Turkey' | 'Cyprus',
        description: formData.description
      });
      setModalOpen(false);
      setFormData({ name: '', website: '', country: 'Turkey', description: '' });
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await fetch('/api/universities/import', {
        method: 'POST',
        body: form
      });
      const data = await res.json();
      if (res.ok) {
        if (data.added && Array.isArray(data.added)) {
          data.added.forEach((u: any) => onAddUniversity({
            id: u.id,
            name: u.name,
            website: u.website,
            country: u.country,
            description: u.description
          }));
          alert(`${t.successAdd}: ${data.added.length} ${t.universities}`);
        } else {
          alert(data.message || t.successAdd);
        }
      } else {
        alert(data.message || t.errorAdd);
      }
    } catch (err) {
      alert(t.errorConnection);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{t.universitiesTitle}</h2>
          <p className="text-gray-500">{t.universities}</p>
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileChange} style={{ display: 'none' }} />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors mr-2"
            disabled={uploading}
          >
            <span>{uploading ? t.loading : t.import}</span>
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center space-x-2 space-x-reverse bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            <span>{t.addUniversity}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {universities.map(uni => (
          <div key={uni.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold text-xl">
                {uni.name.substring(0, 2).toUpperCase()}
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${uni.country === 'Turkey' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                {uni.country}
              </span>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">{uni.name}</h3>
            <p className="text-gray-500 text-sm mb-4 line-clamp-3 flex-1">{uni.description}</p>
            <div className="pt-4 border-t border-gray-100 flex items-center text-sm text-blue-600">
              <Globe size={16} className="ml-2" />
              <a href={uni.website} target="_blank" rel="noreferrer" className="hover:underline truncate">{uni.website}</a>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl">
            <h3 className="text-xl font-bold mb-4">{t.addUniversity}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.universityName}</label>
                <input
                  type="text"
                  required
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.universityCountry}</label>
                  <select
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.country}
                    onChange={e => setFormData({ ...formData, country: e.target.value as any })}
                  >
                    <option value="Turkey">تركيا</option>
                    <option value="Cyprus">قبرص</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.universityWebsite}</label>
                  <input
                    type="url"
                    required
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.website}
                    onChange={e => setFormData({ ...formData, website: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">{t.universityDescription}</label>
                  <button
                    type="button"
                    onClick={handleAiDescription}
                    disabled={loadingAi || !formData.name}
                    className="text-xs flex items-center text-purple-600 hover:text-purple-800 disabled:opacity-50"
                  >
                    <Sparkles size={12} className="ml-1" />
                    {loadingAi ? t.loading : 'AI Generate'}
                  </button>
                </div>
                <textarea
                  required
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex justify-end space-x-3 space-x-reverse mt-6">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};