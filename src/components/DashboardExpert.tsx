import React, { useState, useEffect } from 'react';
import { User, Course, UserRole } from '../types';
import { BookOpen, Award, Plus, Trash2, CheckCircle2, ChevronRight, Video, FileText } from 'lucide-react';
import { StatesDropdown } from './StatesDropdown';
import { AiAssistant } from './AiAssistant';

interface DashboardExpertProps {
  user: User;
  onShowToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  onPushNotification: (targetId: string, alert: any) => void;
  onRefreshNotifications: () => void;
}

export const DashboardExpert: React.FC<DashboardExpertProps> = ({
  user,
  onShowToast,
  onPushNotification,
  onRefreshNotifications
}) => {
  const [activeTab, setActiveTab] = useState('upload-course');
  const [expertCourses, setExpertCourses] = useState<Course[]>([]);

  // 4-step Wizard registration state (CHANGE 7)
  const [currentStep, setCurrentStep] = useState(1);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('');
  const [courseLanguage, setCourseLanguage] = useState('');
  const [courseLevel, setCourseLevel] = useState('');
  const [courseDuration, setCourseDuration] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [coursePrerequisites, setCoursePrerequisites] = useState('');

  // Outcomes list
  const [outcomes, setOutcomes] = useState<string[]>(['']);

  // Curriculum State
  const [sections, setSections] = useState<any[]>([
    { id: 'S1', title: 'Introduction', lessons: [{ id: 'L1', title: 'Course Welcome Overview', type: 'video' }] }
  ]);

  // Step 3 Pricing & Thumbnail
  const [isFree, setIsFree] = useState(true);
  const [coursePrice, setCoursePrice] = useState('');
  const [courseAudience, setCourseAudience] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [courseTags, setCourseTags] = useState<string[]>(['FairTrade', 'Sarees', 'BusinessSkills']);
  const [courseThumbnail, setCourseThumbnail] = useState<string | null>(null);

  // Workshop states
  const [workshops, setWorkshops] = useState([
    { id: 'WS1', title: 'Loom Digitisation & E-Market setup', date: '2026-07-15', time: '11:00 AM', status: 'Scheduled' },
    { id: 'WS2', title: 'GI Verification & Thread Chemistry Standards', date: '2026-07-22', time: '02:00 PM', status: 'Scheduled' }
  ]);
  const [wsTitle, setWsTitle] = useState('');
  const [wsDate, setWsDate] = useState('');
  const [wsTime, setWsTime] = useState('');

  // Settle Cert grants
  const [certArtisanId, setCertArtisanId] = useState('');
  const [certArtisanName, setCertArtisanName] = useState('');
  const [certCraft, setCertCraft] = useState('');

  useEffect(() => {
    // Load courses belonging to expert
    const allCourses = JSON.parse(localStorage.getItem('allCourses') || '[]');
    const filtered = allCourses.filter((c: Course) => c.expertId === user.userId);
    setExpertCourses(filtered);
  }, [user.userId]);

  // Step 1 Validation
  const handleValidateStep1 = () => {
    if (!courseTitle || courseTitle.length < 10) {
      onShowToast('Course title must be at least 10 characters.', 'warning');
      return;
    }
    if (!courseCategory || !courseLanguage || !courseLevel) {
      onShowToast('Please select category, language, and level.', 'warning');
      return;
    }
    const durNum = parseFloat(courseDuration);
    if (isNaN(durNum) || durNum <= 0) {
      onShowToast('Please enter a valid numeric duration of hours.', 'warning');
      return;
    }
    if (!courseDescription || courseDescription.length < 100) {
      onShowToast('Course description must contain at least 100 characters.', 'warning');
      return;
    }
    if (outcomes.some(o => !o.trim())) {
      onShowToast('Please fill out all learning outcomes.', 'warning');
      return;
    }

    setCurrentStep(2);
  };

  // Step 2 Validation
  const handleValidateStep2 = () => {
    if (sections.length === 0) {
      onShowToast('Add at least one curriculum section with at least one lesson.', 'warning');
      return;
    }
    const hasLesson = sections.some(s => s.lessons.length > 0);
    const hasLessonWithTitle = sections.every(s => s.lessons.every((l: any) => l.title.trim()));
    if (!hasLesson || !hasLessonWithTitle) {
      onShowToast('Please write titles for all added lessons.', 'warning');
      return;
    }
    setCurrentStep(3);
  };

  // Step 3 Validation
  const handleValidateStep3 = () => {
    if (!isFree) {
      const p = parseFloat(coursePrice);
      if (isNaN(p) || p < 99) {
        onShowToast('Paid course price must be at least ₹99.', 'warning');
        return;
      }
    }
    setCurrentStep(4);
  };

  // Thumbnail file FileReader preview
  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setCourseThumbnail(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handlePublishCourse = () => {
    const newCourse: Course = {
      id: 'COURSE-' + Math.floor(100 + Math.random() * 900),
      title: courseTitle,
      category: courseCategory,
      language: courseLanguage,
      level: courseLevel,
      duration: parseFloat(courseDuration),
      description: courseDescription,
      prerequisites: coursePrerequisites,
      learningOutcomes: outcomes.filter(o => o.trim()),
      sections: sections,
      price: isFree ? 0 : parseFloat(coursePrice),
      isFree: isFree,
      thumbnail: courseThumbnail,
      tags: courseTags,
      expertId: user.userId,
      expertName: user.name,
      status: 'Published',
      enrollmentCount: 0,
      createdAt: new Date().toISOString()
    };

    const allCourses = JSON.parse(localStorage.getItem('allCourses') || '[]');
    allCourses.unshift(newCourse);
    localStorage.setItem('allCourses', JSON.stringify(allCourses));
    setExpertCourses(prev => [newCourse, ...prev]);

    // Push broadcast notifications to all registered artisans
    onPushNotification('rameez-khan', {
      type: 'course',
      title: '🎓 New Training Course Published',
      message: `Expert ${user.name} released "${courseTitle}". Enroll for free to upgrade your craft skills!`,
      timestamp: new Date().toISOString(),
      icon: '🎓'
    });

    onRefreshNotifications();
    onShowToast(`🚀 Course "${courseTitle}" published live successfully!`, 'success');

    // Reset Form
    setCurrentStep(1);
    setCourseTitle('');
    setCourseCategory('');
    setCourseLanguage('');
    setCourseLevel('');
    setCourseDuration('');
    setCourseDescription('');
    setCoursePrerequisites('');
    setOutcomes(['']);
    setSections([{ id: 'S1', title: 'Introduction', lessons: [{ id: 'L1', title: 'Course Welcome Overview', type: 'video' }] }]);
    setIsFree(true);
    setCoursePrice('');
    setCourseTags(['FairTrade', 'Sarees', 'BusinessSkills']);
    setCourseThumbnail(null);
    setActiveTab('my-courses');
  };

  // Outcome modifiers
  const handleAddOutcome = () => { setOutcomes(prev => [...prev, '']); };
  const handleRemoveOutcome = (idx: number) => { setOutcomes(prev => prev.filter((_, i) => i !== idx)); };
  const handleOutcomeValueChange = (idx: number, val: string) => {
    setOutcomes(prev => prev.map((item, i) => i === idx ? val : item));
  };

  // Section modifiers
  const handleAddSection = () => {
    setSections(prev => [...prev, { id: 'SEC-' + Date.now(), title: '', lessons: [] }]);
  };
  const handleRemoveSection = (idx: number) => {
    setSections(prev => prev.filter((_, i) => i !== idx));
  };
  const handleSectionTitleUpdate = (idx: number, val: string) => {
    setSections(prev => prev.map((s, i) => i === idx ? { ...s, title: val } : s));
  };

  const handleAddLessonValue = (sectionIdx: number) => {
    setSections(prev => prev.map((s, i) => {
      if (i === sectionIdx) {
        return {
          ...s,
          lessons: [...s.lessons, { id: 'LES-' + Date.now(), title: '', type: 'text' }]
        };
      }
      return s;
    }));
  };

  const handleRemoveLessonValue = (sectionIdx: number, lessonIdx: number) => {
    setSections(prev => prev.map((s, i) => {
      if (i === sectionIdx) {
        return {
          ...s,
          lessons: s.lessons.filter((_: any, li: number) => li !== lessonIdx)
        };
      }
      return s;
    }));
  };

  const handleLessonTitleUpdate = (sectionIdx: number, lessonIdx: number, title: string) => {
    setSections(prev => prev.map((s, i) => {
      if (i === sectionIdx) {
        const updatedLessons = s.lessons.map((l: any, li: number) => {
          if (li === lessonIdx) return { ...l, title: title };
          return l;
        });
        return { ...s, lessons: updatedLessons };
      }
      return s;
    }));
  };

  const handleLessonTypeUpdate = (sectionIdx: number, lessonIdx: number, type: string) => {
    setSections(prev => prev.map((s, i) => {
      if (i === sectionIdx) {
        const updatedLessons = s.lessons.map((l: any, li: number) => {
          if (li === lessonIdx) return { ...l, type: type };
          return l;
        });
        return { ...s, lessons: updatedLessons };
      }
      return s;
    }));
  };

  // Tag list handles
  const handleTagAddKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = tagInput.trim();
      if (val && !courseTags.includes(val)) {
        setCourseTags(prev => [...prev, val]);
        setTagInput('');
      }
    }
  };

  const handleRemoveChoiceTag = (tag: string) => {
    setCourseTags(prev => prev.filter(t => t !== tag));
  };

  // Settle certifications issuing
  const handleCertifyArtisan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certArtisanId || !certArtisanName || !certCraft) {
      onShowToast('Please fill out all artisan certification fields.', 'warning');
      return;
    }

    const newCert = {
      id: 'CERT-AC-' + Math.floor(1000 + Math.random() * 9000),
      artisanId: certArtisanId,
      artisanName: certArtisanName,
      craftType: certCraft,
      stateOfOrigin: 'Local District Block',
      giTagNumber: 'AHVY-' + Math.floor(100+Math.random()*900),
      dateIssued: new Date().toISOString().split('T')[0],
      verifierId: user.userId,
      verifierName: user.name,
      status: 'Active'
    };

    // Save certification
    const allCerts = JSON.parse(localStorage.getItem('allCertifications') || '[]');
    allCerts.unshift(newCert);
    localStorage.setItem('allCertifications', JSON.stringify(allCerts));

    // Notify artisan
    onPushNotification(certArtisanId, {
      type: 'certificate',
      title: '🏆 Skill Course Certificate Issued!',
      message: `Master Trainer ${user.name} issued skill recognition card for "${certCraft}". Certificate ID: ${newCert.id}`,
      timestamp: new Date().toISOString(),
      icon: '🏆'
    });

    setCertArtisanId('');
    setCertArtisanName('');
    setCertCraft('');
    onRefreshNotifications();
    onShowToast(`🏆 Certificate successfully granted and archived for ${newCert.artisanName}!`, 'success');
  };

  // Settle live workshops scheduling
  const handleScheduleWorkshop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsTitle || !wsDate || !wsTime) {
      onShowToast('Please provide title, date and time.', 'warning');
      return;
    }

    const newWs = {
      id: 'WS' + Date.now(),
      title: wsTitle,
      date: wsDate,
      time: wsTime,
      status: 'Scheduled'
    };

    setWorkshops(prev => [...prev, newWs]);

    // Push bulletin to artisans
    onPushNotification('rameez-khan', {
      type: 'workshop',
      title: '🎙️ Live Skill Workshop Scheduled',
      message: `Expert ${user.name} will host a live session on "${wsTitle}" on ${wsDate} at ${wsTime}. Join room via Portal!`,
      timestamp: new Date().toISOString(),
      icon: '🎙️'
    });

    setWsTitle('');
    setWsDate('');
    setWsTime('');
    onRefreshNotifications();
    onShowToast('🎙️ Live interactive video webinar successfully broadcasted!', 'success');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-1 bg-[#1A1730]/10 min-h-[600px] text-[#F8F8FF]">
      {/* Left Menu Sidebar */}
      <div className="md:col-span-1 rounded-2xl bg-purple-950/25 border border-purple-500/10 p-4 space-y-2">
        <div className="pb-3 border-b border-purple-500/10 mb-4 text-center md:text-left">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-amber-500 flex items-center justify-center font-display text-white text-lg font-bold mx-auto md:mx-0">
            {user.name.charAt(0)}
          </div>
          <h4 className="font-sub font-semibold mt-2.5 text-white">{user.name}</h4>
          <p className="text-[11px] text-amber-400 font-medium font-sub">🛡️ Heritage Master Crafts Expert</p>
        </div>

        <div className="text-[9.5px] text-purple-400 font-black uppercase tracking-widest pt-2 px-2">
          Training Center
        </div>

        <button
          onClick={() => setActiveTab('upload-course')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'upload-course' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          📤 Register New Course
        </button>

        <button
          onClick={() => setActiveTab('my-courses')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'my-courses' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          🎓 Syllabus Catalog ({expertCourses.length})
        </button>

        <button
          onClick={() => setActiveTab('workshops')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'workshops' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          🎙️ Conduct Workshops
        </button>

        <button
          onClick={() => setActiveTab('certifications')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-sub font-medium transition-all flex items-center gap-2.5 ${
            activeTab === 'certifications' ? 'bg-purple-600/35 border border-purple-400/25 text-white' : 'text-gray-400 hover:bg-purple-950/40 hover:text-[#F8F8FF]'
          }`}
        >
          🏆 Issue Certificates
        </button>
      </div>

      {/* Main Panel Column */}
      <div className="md:col-span-3 space-y-6 animate-in fade-in duration-300">
        {/* COURSE WIZARD STEP-BY-STEP (CHANGE 7) */}
        {activeTab === 'upload-course' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-5">
            <div className="border-b border-purple-500/15 pb-3">
              <h2 className="text-base font-display font-black text-white">🎓 Multi-Step Course Builder Wizard</h2>
              <div className="flex gap-2.5 items-center mt-3">
                {[1, 2, 3, 4].map(s => (
                  <div key={s} className="flex items-center gap-1.5">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      s <= currentStep ? 'bg-amber-500 text-[#1E1B4B]' : 'bg-purple-950/30 text-gray-400 border border-purple-500/10'
                    }`}>
                      {s}
                    </div>
                    {s < 4 && <ChevronRight className="w-3.5 h-3.5 text-gray-600" />}
                  </div>
                ))}
              </div>
            </div>

            {/* STEP 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-1">Course Title *</label>
                  <input
                    type="text"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="e.g. Traditional Hand-loom Business and Fair Pricing Strategies"
                    className="w-full px-4 py-2 bg-purple-950/15 rounded-xl border border-purple-500/15 text-xs text-white"
                  />
                  <div className="text-[10px] text-gray-500 text-right">{courseTitle.length}/120 characters (Min: 10)</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="block text-xs text-purple-400 mb-1">Skill Category *</label>
                    <select
                      value={courseCategory}
                      onChange={(e) => setCourseCategory(e.target.value)}
                      className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-xs text-gray-300"
                    >
                      <option value="">Select Category</option>
                      <option value="Business Skills">Business Skills</option>
                      <option value="Craft Technique">Craft Technique</option>
                      <option value="Digital Marketing">Digital Marketing</option>
                      <option value="Financial Literacy">Financial Literacy</option>
                      <option value="Legal Rights">Legal Rights</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="block text-xs text-purple-400 mb-1">Teaching Language *</label>
                    <select
                      value={courseLanguage}
                      onChange={(e) => setCourseLanguage(e.target.value)}
                      className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-xs text-gray-300"
                    >
                      <option value="">Select Language</option>
                      <option value="Hindi">हिंदी (Hindi)</option>
                      <option value="Telugu">తెలుగు (Telugu)</option>
                      <option value="Tamil">தமிழ் (Tamil)</option>
                      <option value="English">English</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="block text-xs text-purple-400 mb-1">Experience Level *</label>
                    <select
                      value={courseLevel}
                      onChange={(e) => setCourseLevel(e.target.value)}
                      className="w-full px-4 py-2 bg-[#141226]/50 border border-purple-500/20 rounded-xl text-xs text-gray-300"
                    >
                      <option value="">Select Level</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="block text-xs text-purple-400 mb-1">Total Duration (Hours) *</label>
                    <input
                      type="number"
                      value={courseDuration}
                      onChange={(e) => setCourseDuration(e.target.value)}
                      placeholder="e.g. 5.5"
                      className="w-full px-4 py-2 bg-purple-950/15 rounded-xl border border-purple-500/15 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-1">Detailed Description * (Min 100 characters)</label>
                  <textarea
                    value={courseDescription}
                    onChange={(e) => setCourseDescription(e.target.value)}
                    placeholder="Provide a comprehensive course overview..."
                    rows={4}
                    className="w-full px-4 py-2 bg-[#141226]/40 border border-purple-500/15 rounded-xl text-xs"
                  />
                  <div className="text-[10px] text-gray-500 text-right">{courseDescription.length}/2000</div>
                </div>

                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-1">Prerequisites (Optional)</label>
                  <input
                    type="text"
                    value={coursePrerequisites}
                    onChange={(e) => setCoursePrerequisites(e.target.value)}
                    placeholder="e.g. Basic micro-account literacy"
                    className="w-full px-4 py-2 bg-purple-950/15 rounded-xl border border-purple-500/15 text-xs"
                  />
                </div>

                <div className="form-group space-y-2">
                  <label className="block text-xs text-purple-400 font-bold uppercase tracking-wider">Learning Outcomes *</label>
                  {outcomes.map((item, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleOutcomeValueChange(idx, e.target.value)}
                        placeholder={`e.g. Competancy outcome #${idx + 1}`}
                        className="flex-1 px-4 py-2 bg-purple-950/15 rounded-xl border border-purple-500/15 text-xs"
                      />
                      {outcomes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOutcome(idx)}
                          className="px-2.5 py-2 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-xl transition-all"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddOutcome}
                    className="mt-2 text-xs text-amber-500 font-bold font-sub"
                  >
                    + Add Learning Outcome Slot
                  </button>
                </div>

                <div className="pt-3">
                  <button
                    onClick={handleValidateStep1}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-[#1E1B4B] rounded-xl text-xs font-semibold"
                  >
                    Next: Curriculum Configuration →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Curriculum Builder */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div className="flex justify-between items-center bg-purple-950/20 p-3 rounded-xl border border-purple-500/10">
                  <span className="text-xs text-gray-300">Set sections and lessons compiling the training file block.</span>
                  <button
                    type="button"
                    onClick={handleAddSection}
                    className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-purple-100 text-xs rounded-xl"
                  >
                    + Add New Section
                  </button>
                </div>

                <div className="space-y-4">
                  {sections.map((sec, sIdx) => (
                    <div key={sec.id || sIdx} className="bg-purple-900/10 border border-purple-500/5 p-4 rounded-xl space-y-3 relative">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-amber-500">Sec {sIdx + 1}</span>
                        <input
                          type="text"
                          value={sec.title}
                          onChange={(e) => handleSectionTitleUpdate(sIdx, e.target.value)}
                          placeholder="e.g. Masterclass Introduction"
                          className="flex-1 bg-purple-950/20 border border-purple-500/10 rounded-lg text-xs px-3 py-1 text-white font-medium outline-none"
                        />
                        {sections.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSection(sIdx)}
                            className="p-1.5 hover:bg-red-500/15 text-red-400 hover:text-red-300 rounded-lg"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {/* Lessons rendering inside section */}
                      <div className="space-y-2 mt-2 pl-4 border-l border-purple-500/20">
                        {sec.lessons.map((les: any, lIdx: number) => (
                          <div key={les.id || lIdx} className="flex gap-2.5 items-center">
                            <span className="text-[10px] text-gray-600">{lIdx + 1}</span>
                            <input
                              type="text"
                              value={les.title}
                              onChange={(e) => handleLessonTitleUpdate(sIdx, lIdx, e.target.value)}
                              placeholder="Lesson title..."
                              className="flex-1 bg-purple-950/15 border border-purple-500/10 rounded-lg text-xs px-3 py-1 text-white outline-none"
                            />
                            <select
                              value={les.type}
                              onChange={(e) => handleLessonTypeUpdate(sIdx, lIdx, e.target.value)}
                              className="bg-[#141226] text-xs text-gray-400 border border-purple-500/10 rounded-lg px-2 py-1"
                            >
                              <option value="video">🎥 Video</option>
                              <option value="text">📝 Text</option>
                              <option value="pdf">📄 PDF</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleRemoveLessonValue(sIdx, lIdx)}
                              className="p-1 hover:bg-red-500/10 text-red-500/70"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleAddLessonValue(sIdx)}
                          className="text-[10px] text-[#FFD700] block mt-1 hover:underline"
                        >
                          + Add Lesson
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-4 pt-3">
                  <button
                    onClick={() => setCurrentStep(1)}
                    className="w-full py-2.5 bg-purple-950/40 text-gray-400 hover:text-[#F8F8FF] border border-purple-500/10 rounded-xl font-medium text-xs transition-all"
                  >
                    ← Back to Step 1
                  </button>
                  <button
                    onClick={handleValidateStep2}
                    className="w-full py-2.5 bg-amber-500 text-[#1E1B4B] hover:opacity-95 rounded-xl font-semibold text-xs transition-all"
                  >
                    Next: Pricing & Thumbnail →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Pricing & Thumbnail */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-1.5">Configure Pricing</label>
                  <div className="flex bg-[#141226]/60 p-1.5 rounded-xl border border-purple-500/10 max-w-xs justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setIsFree(true)}
                      className={`flex-1 py-1.5 rounded-lg text-center font-bold font-sub ${isFree ? 'bg-amber-500 text-[#1E1B4B]' : 'text-gray-400 hover:text-white'}`}
                    >
                      🆓 Free syllabus
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFree(false)}
                      className={`flex-1 py-1.5 rounded-lg text-center font-bold font-sub ${!isFree ? 'bg-amber-500 text-[#1E1B4B]' : 'text-gray-400 hover:text-white'}`}
                    >
                      💰 Paid syllabus
                    </button>
                  </div>
                </div>

                {!isFree && (
                  <div className="form-group max-w-xs animate-in slide-in-from-top">
                    <label className="block text-xs text-purple-400 mb-1">Set Price (₹) *</label>
                    <input
                      type="number"
                      value={coursePrice}
                      onChange={(e) => setCoursePrice(e.target.value)}
                      placeholder="e.g. 599"
                      className="w-full px-4 py-2 bg-purple-950/15 rounded-xl border border-purple-500/15 text-xs text-white outline-none focus:border-amber-500"
                    />
                  </div>
                )}

                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-1">Course Target Audience</label>
                  <input
                    type="text"
                    value={courseAudience}
                    onChange={(e) => setCourseAudience(e.target.value)}
                    placeholder="e.g. Varanasi silk weavers owning handloom setups"
                    className="w-full px-4 py-2 bg-purple-950/15 rounded-xl border border-purple-500/15 text-xs"
                  />
                </div>

                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-1.5">Course Tags (Press Enter to add)</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {courseTags.map((tag) => (
                      <span key={tag} className="px-2.5 py-1 bg-purple-500/10 border border-purple-400/20 text-purple-300 rounded-full text-xs flex items-center gap-1">
                        #{tag}
                        <button type="button" onClick={() => handleRemoveChoiceTag(tag)} className="text-red-400 font-bold">×</button>
                      </span>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagAddKey}
                    placeholder="e.g. DynamicPricing"
                    className="w-full px-4 py-2 bg-purple-950/15 rounded-xl border border-purple-500/15 text-xs"
                  />
                </div>

                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-2">Upload Course Cover Thumbnail</label>
                  <div className="border border-dashed border-purple-500/20 p-4 rounded-xl text-center bg-purple-950/5/25 cursor-pointer max-w-sm" onClick={() => document.getElementById('thumbUploader')?.click()}>
                    <input
                      type="file"
                      id="thumbUploader"
                      accept="image/*"
                      onChange={handleThumbnailChange}
                      className="hidden"
                    />
                    {courseThumbnail ? (
                      <img src={courseThumbnail} alt="Thumbnail preview" className="max-h-24 mx-auto rounded-lg" />
                    ) : (
                      <p className="text-xs text-gray-500">📷 Click to upload syllabus thumbnail</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-4 pt-3">
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="w-full py-2.5 bg-purple-950/40 text-gray-400 hover:text-[#F8F8FF] border border-purple-500/10 rounded-xl font-medium text-xs transition-all"
                  >
                    ← Back to Step 2
                  </button>
                  <button
                    onClick={handleValidateStep3}
                    className="w-full py-2.5 bg-amber-500 text-[#1E1B4B] hover:opacity-95 rounded-xl font-semibold text-xs transition-all"
                  >
                    Next: Review & Publish →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Review and Publish Course */}
            {currentStep === 4 && (
              <div className="bg-[#141226]/80 p-5 rounded-2xl border border-purple-500/10 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-between border-b border-purple-500/10 pb-3">
                  <div>
                    <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Expert Syllabus Compilation</span>
                    <h3 className="text-sm font-sub font-bold text-white mt-0.5">{courseTitle}</h3>
                    <p className="text-xs text-purple-400">Category: <strong>{courseCategory}</strong> (Level: {courseLevel})</p>
                  </div>
                  {courseThumbnail && (
                    <img src={courseThumbnail} className="w-14 h-14 rounded-lg object-cover" />
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  <p className="text-[#F8F8FF]"><strong>Prerequisites:</strong> {coursePrerequisites || 'None'}</p>
                  <p className="text-[#F8F8FF]"><strong>Course Duration:</strong> {courseDuration} Hours</p>
                  <p className="text-gray-400 leading-relaxed font-sans">{courseDescription}</p>
                </div>

                <div className="bg-purple-950/20 p-3 rounded-xl">
                  <p className="text-[10px] text-purple-400 uppercase tracking-widest font-bold">Curriculum Layout Overview</p>
                  <div className="space-y-1.5 mt-1">
                    {sections.map((s, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-gray-300">
                        <span>Sec {idx + 1}: {s.title}</span>
                        <span>{s.lessons.length} Lessons</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-3">
                  <button
                    onClick={() => setCurrentStep(3)}
                    className="w-full py-2.5 bg-purple-950/40 text-gray-400 hover:text-[#F8F8FF] border border-purple-500/10 rounded-xl font-medium text-xs transition-all"
                  >
                    ← Back to step 3
                  </button>
                  <button
                    onClick={handlePublishCourse}
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-amber-500 text-white hover:opacity-95 rounded-xl font-sub font-black uppercase text-xs transition-all"
                  >
                    🚀 Publish Course Live
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MY COURSES TAB */}
        {activeTab === 'my-courses' && (
          <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-4">
            <h2 className="text-sm font-sub font-bold text-white">🎓 Your Syllabus Directory Catalog</h2>

            {expertCourses.length === 0 ? (
              <div className="text-center py-10 text-xs text-gray-500">
                No active courses compiled yet. Setup your training files and publish!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {expertCourses.map((c) => (
                  <div key={c.id} className="bg-purple-950/15 border border-purple-500/10 p-4 rounded-xl space-y-2">
                    <span className="text-[9px] text-amber-500 font-bold uppercase">{c.category}</span>
                    <h4 className="text-white text-xs font-semibold">{c.title}</h4>
                    <p className="text-[11px] text-gray-400 line-clamp-2">{c.description}</p>
                    <div className="flex justify-between items-center pt-2 border-t border-purple-500/5 text-[10px] text-gray-500">
                      <span>Enrollment: <strong>{c.enrollmentCount} Artisans</strong></span>
                      <span>Pricing: <strong className="text-[#FFD700]">{c.isFree ? 'FREE' : `₹${c.price}`}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* WORKSHOPS TAB */}
        {activeTab === 'workshops' && (
          <div className="space-y-6">
            <form onSubmit={handleScheduleWorkshop} className="glass-card-dark rounded-3xl border border-purple-500/10 p-5 space-y-4">
              <h3 className="text-xs font-sub font-bold text-white uppercase tracking-wider">🎙️ Broadcast Masterclass Webinar</h3>
              <div className="form-group">
                <label className="block text-xs text-purple-400 mb-1">Webinar Title *</label>
                <input
                  type="text"
                  value={wsTitle}
                  onChange={(e) => setWsTitle(e.target.value)}
                  placeholder="e.g. Thread-quality metrics and GI checks"
                  className="w-full px-4 py-2 bg-purple-950/25 border border-purple-500/15 rounded-xl text-xs text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-1">Scheduled Date *</label>
                  <input
                    type="date"
                    value={wsDate}
                    onChange={(e) => setWsDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-purple-950/25 border border-purple-500/15 rounded-xl text-xs text-gray-300"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="block text-xs text-purple-400 mb-1">Scheduled Time *</label>
                  <input
                    type="text"
                    value={wsTime}
                    onChange={(e) => setWsTime(e.target.value)}
                    placeholder="e.g. 03:00 PM"
                    className="w-full px-3 py-1.5 bg-purple-950/25 border border-purple-500/15 rounded-xl text-xs text-gray-300"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 text-[#1E1B4B] rounded-xl font-sub font-semibold text-xs"
              >
                🎙️ Schedule & Publish Masterclass Link
              </button>
            </form>

            <div className="glass-card-dark rounded-3xl border border-purple-500/10 p-5">
              <h3 className="text-xs font-sub font-bold text-white uppercase tracking-wider mb-3">🎙️ Scheduled Webinars</h3>
              <div className="space-y-3">
                {workshops.map((ws) => (
                  <div key={ws.id} className="bg-purple-950/15 border border-purple-500/10 p-3 rounded-xl flex justify-between items-center">
                    <div>
                      <h4 className="text-white text-xs font-semibold">{ws.title}</h4>
                      <p className="text-[11px] text-gray-400">Date: {ws.date} | Time: {ws.time}</p>
                    </div>
                    <span className="px-2.5 py-1 text-[10.5px] font-semibold bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-full animate-pulse">
                      Scheduled
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ISSUE CERTIFICATES TAB */}
        {activeTab === 'certifications' && (
          <form onSubmit={handleCertifyArtisan} className="glass-card-dark rounded-3xl border border-purple-500/10 p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-black text-white">🏆 Issue Skill Certification Credentials</h2>
              <p className="text-xs text-gray-400 mt-1">Directly grant skill completion awards to craft weavers following curriculum compliance.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="block text-xs text-purple-400 mb-1">Scholar Artisan ID *</label>
                <input
                  type="text"
                  value={certArtisanId}
                  onChange={(e) => setCertArtisanId(e.target.value)}
                  placeholder="e.g. ART-001"
                  className="w-full px-4 py-2 bg-purple-950/15 border border-purple-500/15 rounded-xl text-xs text-white"
                  required
                />
              </div>
              <div className="form-group">
                <label className="block text-xs text-purple-400 mb-1">Scholar Scholar Name *</label>
                <input
                  type="text"
                  value={certArtisanName}
                  onChange={(e) => setCertArtisanName(e.target.value)}
                  placeholder="e.g. Rameez Khan"
                  className="w-full px-4 py-2 bg-purple-950/15 border border-purple-500/15 rounded-xl text-xs text-white"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="block text-xs text-purple-400 mb-1">Certified Craft Subject *</label>
              <input
                type="text"
                value={certCraft}
                onChange={(e) => setCertCraft(e.target.value)}
                placeholder="e.g. Silk Thread Chemical density verification"
                className="w-full px-4 py-2 bg-purple-950/15 border border-purple-500/15 rounded-xl text-xs text-white"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-purple-500 to-amber-500 text-white hover:opacity-95 rounded-xl font-sub font-extrabold text-xs tracking-wider uppercase"
            >
              🏆 Sign and Issue Certification
            </button>
          </form>
        )}
      </div>
      <AiAssistant role={UserRole.EXPERT} userName={user.name} />
    </div>
  );
};
