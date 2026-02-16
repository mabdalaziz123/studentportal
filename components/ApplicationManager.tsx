import React, { useState, useMemo, useEffect } from 'react';
import { Application, Student, Program, University, ApplicationStatus } from '../types';
import { Plus, Filter, FileText, CheckCircle, XCircle, AlertCircle, MessageSquare } from 'lucide-react';

interface ApplicationManagerProps {
  applications: Application[];
  students: Student[];
  programs: Program[];
  universities: University[];
  onAddApplication: (app: Application) => void;
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
  initialStudentId?: string | null;
  clearInitialStudent?: () => void;
  targetApplicationId?: string | null;
  clearTargetApplication?: () => void;
  currentUser?: { role: string; name?: string; id?: string; email?: string };
}

export const ApplicationManager: React.FC<ApplicationManagerProps> = ({
  applications, students, programs, universities, onAddApplication, onUpdateStatus, initialStudentId, clearInitialStudent, targetApplicationId, clearTargetApplication, currentUser
}) => {
  const [view, setView] = useState<'list' | 'create' | 'detail'>('list');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [messages, setMessages] = React.useState<Array<{ id: string; sender: string; message: string; createdAt: string }>>([]);
  const [newMessage, setNewMessage] = React.useState('');
  const [detailFiles, setDetailFiles] = React.useState<string[]>([]);
  const [attachFiles, setAttachFiles] = React.useState<FileList | null>(null);

  // Create Form State
  const [selectedStudent, setSelectedStudent] = useState('');
  const [filterDegree, setFilterDegree] = useState('');
  const [filterName, setFilterName] = useState('');
  const [filterLang, setFilterLang] = useState('');
  const [filterUni, setFilterUni] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);

  // Derived filters
  const uniqueDegrees = useMemo(() => Array.from(new Set(programs.map(p => p.degree))), [programs]);

  const availablePrograms = useMemo(() => {
    return programs.filter(p => !filterDegree || p.degree === filterDegree);
  }, [programs, filterDegree]);

  const uniqueNames = useMemo(() => Array.from(new Set(availablePrograms.map(p => p.name))), [availablePrograms]);

  const availableLanguages = useMemo(() => {
    return availablePrograms
      .filter(p => !filterName || p.name === filterName)
      .map(p => p.language)
      .filter((v, i, a) => a.indexOf(v) === i);
  }, [availablePrograms, filterName]);

  const availableUnis = useMemo(() => {
    return availablePrograms
      .filter(p =>
        (!filterName || p.name === filterName) &&
        (!filterLang || p.language === filterLang)
      )
      .map(p => {
        const uni = universities.find(u => u.id === p.universityId);
        return uni ? { id: uni.id, name: uni.name } : null;
      })
      .filter(Boolean) as { id: string, name: string }[];
  }, [availablePrograms, filterName, filterLang, universities]);

  const finalProgramId = useMemo(() => {
    if (!filterUni || !filterName || !filterLang || !filterDegree) return null;
    return programs.find(p =>
      p.degree === filterDegree &&
      p.name === filterName &&
      p.language === filterLang &&
      p.universityId === filterUni
    )?.id;
  }, [filterDegree, filterName, filterLang, filterUni, programs]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudent && finalProgramId) {
      await onAddApplication({
        id: Date.now().toString(),
        studentId: selectedStudent,
        programId: finalProgramId,
        status: ApplicationStatus.UNDER_REVIEW,
        semester: 'Fall 2024',
        createdAt: new Date().toISOString().split('T')[0],
        files: []
      }, files);
      setView('list');
      // Reset
      setSelectedStudent(''); setFilterDegree(''); setFilterName(''); setFilterLang(''); setFilterUni(''); setFiles(null);
    }
  };

  useEffect(() => {
    if (initialStudentId) {
      setSelectedStudent(initialStudentId);
      setView('create');
      if (typeof clearInitialStudent === 'function') clearInitialStudent();
    }
  }, [initialStudentId, clearInitialStudent]);

  useEffect(() => {
    if (targetApplicationId) {
      setSelectedAppId(targetApplicationId);
      setView('detail');
      if (typeof clearTargetApplication === 'function') clearTargetApplication();
    }
  }, [targetApplicationId, clearTargetApplication]);

  // Load messages when opening a detail view
  React.useEffect(() => {
    const loadMessages = async (appId?: string | null) => {
      if (!appId) return;
      try {
        const res = await fetch(`/api/applications/${appId}/messages`);
        const data = await res.json();
        if (res.ok) setMessages(data);
      } catch (err) {
        console.error('Failed to load messages', err);
      }
    };
    if (view === 'detail' && selectedAppId) {
      loadMessages(selectedAppId);
      // load files for this application
      (async () => {
        try {
          const r = await fetch(`/api/applications/${selectedAppId}/files`);
          if (r.ok) {
            const list = await r.json();
            setDetailFiles(list.map((x: any) => x.url));
          } else {
            setDetailFiles([]);
          }
        } catch (e) {
          console.error('Failed to load application files', e);
          setDetailFiles([]);
        }
      })();
    }
  }, [view, selectedAppId]);

  // Helpers
  const getStudent = (id: string) => students.find(s => s.id === id);
  const getProgram = (id: string) => programs.find(p => p.id === id);
  const getUni = (id: string) => universities.find(u => u.id === id);

  const renderCreate = () => (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-8">
      <h2 className="text-2xl font-bold mb-6">تقديم طلب جديد</h2>
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Step 1: Student */}
        <div>
          <label className="block font-medium mb-2">1. اختيار الطالب</label>
          <select
            required
            className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedStudent}
            onChange={e => setSelectedStudent(e.target.value)}
          >
            <option value="">اختر الطالب من القائمة</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>{s.firstName} {s.lastName} - {s.passportNumber}</option>
            ))}
          </select>
        </div>

        {/* Step 2: Cascading Filters */}
        <div className="bg-gray-50 p-6 rounded-lg space-y-4 border border-gray-200">
          <label className="block font-medium">2. اختيار البرنامج (فلترة متتابعة)</label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500">الدرجة</label>
              <select
                className="w-full p-2 border rounded bg-white"
                value={filterDegree}
                onChange={e => { setFilterDegree(e.target.value); setFilterName(''); setFilterLang(''); setFilterUni(''); }}
                required
              >
                <option value="">اختر الدرجة</option>
                {uniqueDegrees.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500">الفرع / التخصص</label>
              <select
                className="w-full p-2 border rounded bg-white"
                value={filterName}
                onChange={e => { setFilterName(e.target.value); setFilterLang(''); setFilterUni(''); }}
                disabled={!filterDegree}
                required
              >
                <option value="">اختر الفرع</option>
                {uniqueNames.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500">اللغة</label>
              <select
                className="w-full p-2 border rounded bg-white"
                value={filterLang}
                onChange={e => { setFilterLang(e.target.value); setFilterUni(''); }}
                disabled={!filterName}
                required
              >
                <option value="">اختر اللغة</option>
                {availableLanguages.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500">الجامعة</label>
              <select
                className="w-full p-2 border rounded bg-white"
                value={filterUni}
                onChange={e => setFilterUni(e.target.value)}
                disabled={!filterLang}
                required
              >
                <option value="">اختر الجامعة</option>
                {availableUnis.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
          {finalProgramId && (
            <div className="mt-2 text-green-600 text-sm font-medium">
              تم اختيار البرنامج بنجاح!
            </div>
          )}
        </div>

        {/* Step 3: Files */}
        <div>
          <label className="block font-medium mb-2">3. المرفقات</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors">
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg"
              onChange={e => setFiles(e.target.files)}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer text-blue-600 hover:text-blue-800">
              {files ? `${files.length} ملفات مختارة` : 'اضغط لرفع ملفات (PDF, JPG)'}
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <button type="button" onClick={() => setView('list')} className="px-6 py-2 rounded-lg text-gray-600 hover:bg-gray-100">إلغاء</button>
          <button type="submit" disabled={!selectedStudent || !finalProgramId} className="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">رفع الطلب</button>
        </div>
      </form>
    </div>
  );

  const renderDetail = () => {
    const app = applications.find(a => a.id === selectedAppId);
    if (!app) {
      return (
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-8 text-center">
          <h3 className="text-xl font-bold text-red-600 mb-2">عذراً، لم يتم العثور على الطلب</h3>
          <p className="text-gray-500 mb-6">رقم الطلب: {selectedAppId}</p>
          <button onClick={() => setView('list')} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">عودة للقائمة</button>
        </div>
      );
    }
    const student = getStudent(app.studentId);
    const program = getProgram(app.programId);
    const university = program ? getUni(program.universityId) : null;

    const sendMessage = async () => {
      if (!newMessage.trim() || !selectedAppId) return;
      try {
        const senderRole = currentUser?.role || 'USER';
        const res = await fetch(`/api/applications/${selectedAppId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sender: senderRole, message: newMessage.trim() })
        });
        const data = await res.json();
        if (res.ok) {
          setMessages(prev => [...prev, { id: data.id, sender: senderRole, message: newMessage.trim(), createdAt: new Date().toISOString() }]);
          setNewMessage('');
        } else {
          alert(data.message || 'فشل إرسال الرسالة');
        }
      } catch (err) {
        alert('خطأ في الاتصال');
      }
    };

    return (
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow overflow-hidden">
        <div className="bg-gray-800 p-6 flex justify-between items-center text-white">
          <h2 className="text-2xl font-bold">تفاصيل الطلب #{app.id}</h2>
          <button onClick={() => setView('list')} className="text-gray-300 hover:text-white">عودة للقائمة</button>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Info Section */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-3">معلومات الطالب</h3>
              <p><span className="text-gray-500">الاسم:</span> {student?.firstName} {student?.lastName}</p>
              <p><span className="text-gray-500">الجنسية:</span> {student?.nationality}</p>
              <p><span className="text-gray-500">رقم الجواز:</span> {student?.passportNumber}</p>
            </div>
            <div>
              <div className="flex justify-between items-center border-b pb-2 mb-3">
                <h3 className="text-lg font-bold text-gray-800">محادثة الطلب</h3>
                {app.agentPhone && currentUser?.id !== app.userId ? (
                  <a
                    href={`https://wa.me/${(app.agentCountryCode || '').replace('+', '')}${app.agentPhone}?text=${encodeURIComponent(`السلام عليكم، بخصوص الطلب رقم #${app.id}\nالرابط: ${window.location.href}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-green-600 hover:text-green-700 bg-green-50 px-3 py-1 rounded-full text-xs font-bold transition-colors"
                  >
                    <MessageSquare size={14} />
                    <span>مراسلة الوكيل</span>
                  </a>
                ) : (
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`تفاصيل الطلب #${app.id}\nالطالب: ${student ? `${student.firstName} ${student.lastName}` : 'غير معروف'}\nالرابط: ${window.location.href}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-gray-500 hover:text-green-600 bg-gray-50 hover:bg-green-50 px-3 py-1 rounded-full text-xs font-bold transition-colors"
                  >
                    <MessageSquare size={14} />
                    <span>مشاركة عبر واتساب</span>
                  </a>
                )}
              </div>
              <div className="h-64 overflow-y-auto border rounded p-3 bg-white flex flex-col gap-2">
                {messages.length === 0 ? (
                  <p className="text-gray-400">لا توجد رسائل بعد</p>
                ) : (
                  messages.map(m => (
                    <div
                      key={m.id}
                      className={`flex w-full mb-2 ${m.sender === 'ADMIN' ? 'justify-end' : m.sender === 'USER' ? 'justify-center' : 'justify-start'}`}
                    >
                      <div className={`flex flex-col w-full max-w-[70%] ${m.sender === 'ADMIN' ? 'items-end' : m.sender === 'USER' ? 'items-center' : 'items-start'}`}>
                        {m.sender !== 'ADMIN' && m.sender !== 'USER' && (
                          <span className="text-xs text-gray-500 mb-1">الوكيل</span>
                        )}
                        {m.sender === 'USER' && (
                          <span className="text-xs text-orange-600 mb-1 font-bold">مدير</span>
                        )}
                        {m.sender === 'ADMIN' && (
                          <span className="text-xs text-blue-500 mb-1 self-end">أدمن</span>
                        )}
                        <div
                          className={`px-4 py-2 rounded-2xl shadow text-sm break-words relative
                            ${m.sender === 'ADMIN'
                              ? 'bg-blue-500 text-white rounded-br-2xl rounded-tl-2xl rounded-bl-md'
                              : m.sender === 'USER'
                                ? 'bg-orange-100 text-orange-900 border border-orange-200 rounded-2xl'
                                : 'bg-gray-200 text-gray-900 rounded-bl-2xl rounded-tr-2xl rounded-br-md'}`}
                          dir="auto"
                          style={{ textAlign: 'right' }}
                        >
                          <div>{m.message}</div>
                          <div className={`text-xs mt-1 ${m.sender === 'ADMIN' ? 'text-blue-100 text-left' : 'text-gray-500 text-right'}`} style={{ direction: 'ltr' }}>
                            {new Date(m.createdAt).toLocaleString('en-US')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-3 flex gap-2">
                <input value={newMessage} onChange={e => setNewMessage(e.target.value)} className="flex-1 p-2 border rounded" placeholder="اكتب رسالة..." />
                <button onClick={sendMessage} className="px-4 py-2 bg-blue-600 text-white rounded">إرسال</button>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-3">معلومات البرنامج</h3>
              <p><span className="text-gray-500">الجامعة:</span> {university?.name}</p>
              <p><span className="text-gray-500">الفرع:</span> {program?.name}</p>
              <p><span className="text-gray-500">الدرجة:</span> {program?.degree}</p>
              <p><span className="text-gray-500">الرسوم:</span> ${program?.fee}</p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-3">الملفات المرفقة</h3>
              {detailFiles.length > 0 ? (
                <ul className="list-disc list-inside text-blue-600">
                  {detailFiles.map((f, i) => <li key={i}><a href={f} target="_blank" rel="noreferrer">ملف مرفق {i + 1}</a></li>)}
                </ul>
              ) : (
                <p className="text-gray-400">لا توجد مرفقات</p>
              )}

              <div className="mt-3">
                <input type="file" id="attach-files" multiple accept=".pdf,.jpg,.jpeg" className="hidden" onChange={e => setAttachFiles(e.target.files)} />
                <label htmlFor="attach-files" className="cursor-pointer text-blue-600 hover:text-blue-800">{attachFiles ? `${attachFiles.length} ملفات مختارة` : 'أضف مرفقات'}</label>
                <button
                  onClick={async () => {
                    if (!attachFiles || !selectedAppId) return;
                    const fd = new FormData();
                    Array.from(attachFiles).forEach(f => fd.append('files', f));
                    try {
                      const r = await fetch(`/api/applications/${selectedAppId}/files`, { method: 'POST', body: fd });
                      const data = await r.json();
                      if (r.ok) {
                        setDetailFiles(data.files.map((x: any) => x.url));
                        setAttachFiles(null);
                      } else {
                        alert(data.message || 'فشل رفع المرفقات');
                      }
                    } catch (e) {
                      alert('خطأ في الاتصال');
                    }
                  }}
                  className="ml-3 px-3 py-1 bg-green-600 text-white rounded"
                >رفع</button>
              </div>
            </div>
          </div>
          {/* Status Section */}
          <div className="bg-gray-50 p-6 rounded-xl h-fit">
            <h3 className="text-lg font-bold text-gray-800 mb-4">حالة الطلب</h3>
            <div className="flex flex-col gap-3">
              <div className={`p-4 rounded-lg text-center font-bold text-lg mb-4
                ${app.status === ApplicationStatus.ACCEPTED ? 'bg-green-100 text-green-700' :
                  app.status === ApplicationStatus.REJECTED ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'}`}>
                {app.status === ApplicationStatus.ACCEPTED ? 'مقبول' :
                  app.status === ApplicationStatus.REJECTED ? 'مرفوض' :
                    app.status === ApplicationStatus.MISSING_DOCS ? 'نقص ملفات' : 'قيد الدراسة'}
              </div>
              <label className="text-sm font-medium">تغيير الحالة:</label>
              <button onClick={() => onUpdateStatus(app.id, ApplicationStatus.ACCEPTED)} className="flex items-center gap-2 p-3 bg-white border border-green-200 hover:bg-green-50 rounded-lg text-green-700">
                <CheckCircle size={18} /> قبول الطلب
              </button>
              <button onClick={() => onUpdateStatus(app.id, ApplicationStatus.REJECTED)} className="flex items-center gap-2 p-3 bg-white border border-red-200 hover:bg-red-50 rounded-lg text-red-700">
                <XCircle size={18} /> رفض الطلب
              </button>
              <button onClick={() => onUpdateStatus(app.id, ApplicationStatus.MISSING_DOCS)} className="flex items-center gap-2 p-3 bg-white border border-orange-200 hover:bg-orange-50 rounded-lg text-orange-700">
                <AlertCircle size={18} /> طلب نواقص
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {view === 'list' && (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">طلبات الالتحاق</h2>
            <button
              onClick={() => setView('create')}
              className="flex items-center space-x-2 space-x-reverse bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              <span>طلب جديد</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-medium">رقم الطلب</th>
                  <th className="px-6 py-4 font-medium">الطالب</th>
                  <th className="px-6 py-4 font-medium">البرنامج</th>
                  <th className="px-6 py-4 font-medium">التاريخ</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => { setSelectedAppId(app.id); setView('detail'); }}>
                    <td className="px-6 py-4 font-mono">{app.id}</td>
                    <td className="px-6 py-4">{getStudent(app.studentId)?.firstName} {getStudent(app.studentId)?.lastName}</td>
                    <td className="px-6 py-4 text-gray-600">{getProgram(app.programId)?.name}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(app.createdAt).toLocaleDateString('en-US')}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium 
                        ${app.status === ApplicationStatus.ACCEPTED ? 'bg-green-100 text-green-700' :
                          app.status === ApplicationStatus.REJECTED ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'}`}>
                        {app.status === ApplicationStatus.ACCEPTED ? 'مقبول' :
                          app.status === ApplicationStatus.REJECTED ? 'مرفوض' :
                            app.status === ApplicationStatus.MISSING_DOCS ? 'نقص ملفات' : 'قيد الدراسة'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-blue-600">عرض التفاصيل</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {view === 'create' && renderCreate()}
      {view === 'detail' && renderDetail()}
    </div>
  );
};