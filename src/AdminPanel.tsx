import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, X, Plus, Trash2, RefreshCw, Moon, Sun, Download, Share2, Save } from 'lucide-react';
import { useSiteStore, PortfolioData } from './store';
import { db, auth } from './firebase';
import { collection, getDocs, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDoc, setDoc } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
import { handleFirestoreError, OperationType } from './utils/firestoreErrorHandler';
import { Toast } from './components/Toast';
import { EventEditor } from './components/EventEditor';

interface AdminPanelProps {
  onClose?: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  const { theme, setTheme, translations, updateTranslations, portfolioData, updatePortfolio, addProject, removeProject, pressData, updatePress, addPress, removePress, contact, updateContact, volunteerEvents, addVolunteerEvent, updateVolunteerEvent, removeVolunteerEvent, volunteerFormConfig, updateVolunteerFormConfig, vacancies, addVacancy, updateVacancy, removeVacancy, vacanciesFormConfig, updateVacanciesFormConfig, internships, addInternship, updateInternship, removeInternship, internshipsFormConfig, updateInternshipsFormConfig, reset } = useSiteStore();
  const [activeTab, setActiveTab] = useState<'theme' | 'translations' | 'portfolio' | 'press' | 'contact' | 'volunteerEvents' | 'applications'>('theme');
  const [selectedLang, setSelectedLang] = useState('en');
  const [selectedCategory, setSelectedCategory] = useState<keyof PortfolioData>('fashion');
  const [newTranslationKey, setNewTranslationKey] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
  const [loadingApps, setLoadingApps] = useState(false);

  useEffect(() => {
    if (activeTab === 'applications' && isAdmin) {
      setLoadingApps(true);
      getDocs(query(collection(db, 'volunteerApplications'), orderBy('timestamp', 'desc')))
        .then(snapshot => {
          setApplications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          setLoadingApps(false);
        })
        .catch(err => {
          console.error("Failed to fetch applications:", err);
          setLoadingApps(false);
        });
    }
  }, [activeTab, isAdmin]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setIsToastVisible(true);
    setTimeout(() => setIsToastVisible(false), 3000);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'forms') {
      setIsOpen(true);
      setActiveTab('volunteerEvents');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        if (user.email === 'vnsbek@gmail.com' && user.emailVerified) {
          setIsAdmin(true);
          setIsAuthenticated(true);
        } else {
          await signOut(auth);
          setIsAuthenticated(false);
          setIsAdmin(false);
          setError('Unauthorized email address.');
        }
      } else {
        setIsAuthenticated(false);
        setIsAdmin(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {

  }, [isAuthenticated, activeTab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (result.user.email === 'vnsbek@gmail.com' && result.user.emailVerified) {
        setIsAdmin(true);
        setIsAuthenticated(true);
        setError('');
      } else {
        await signOut(auth);
        setIsAuthenticated(false);
        setIsAdmin(false);
        setError('Unauthorized email address.');
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || 'Failed to login');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsAuthenticated(false);
  };

  const handleAddTranslationKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTranslationKey.trim()) {
      const key = newTranslationKey.trim();
      updateTranslations('en', key, newTranslationKey);
      updateTranslations('ru', key, newTranslationKey);
      updateTranslations('az', key, newTranslationKey);
      setNewTranslationKey('');
      showToast('Translation key added');
    }
  };

  const handleAddProject = () => {
    addProject(selectedCategory, { name: 'New Project', images: [] });
  };

  const handleAddVolunteerEvent = async () => {
    try {
      await addDoc(collection(db, 'volunteerEvents'), {
        name: 'New Event',
        date: 'TBD',
        description: '',
        createdAt: serverTimestamp()
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'volunteerEvents');
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to add event");
      }
    }
  };

  const handleAddVacancy = async () => {
    try {
      await addDoc(collection(db, 'vacancies'), {
        name: 'New Vacancy',
        date: 'TBD',
        description: '',
        createdAt: serverTimestamp()
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'vacancies');
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to add vacancy");
      }
    }
  };

  const handleAddInternship = async () => {
    try {
      await addDoc(collection(db, 'internships'), {
        name: 'New Internship',
        date: 'TBD',
        description: '',
        createdAt: serverTimestamp()
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'internships');
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to add internship");
      }
    }
  };

  const handleLocalUpdate = (id: string, field: string, value: string) => {
    const event = volunteerEvents.find(e => e.id === id);
    if (event) {
      updateVolunteerEvent(id, { ...event, [field]: value });
    }
  };

  const handleLocalUpdateVacancy = (id: string, field: string, value: string) => {
    const event = vacancies.find(e => e.id === id);
    if (event) {
      updateVacancy(id, { ...event, [field]: value });
    }
  };

  const handleLocalUpdateInternship = (id: string, field: string, value: string) => {
    const event = internships.find(e => e.id === id);
    if (event) {
      updateInternship(id, { ...event, [field]: value });
    }
  };

  const handleSaveVolunteerEvent = async (id: string) => {
    try {
      const event = volunteerEvents.find(e => e.id === id);
      if (!event) return;

      const eventRef = doc(db, 'volunteerEvents', id);
      await updateDoc(eventRef, {
        name: event.name,
        date: event.date,
        description: event.description,
        fields: event.fields || []
      });
      showToast('Event saved successfully!');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `volunteerEvents/${id}`);
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to update event");
      }
    }
  };

  const handleSaveVacancy = async (id: string) => {
    try {
      const event = vacancies.find(e => e.id === id);
      if (!event) return;

      const eventRef = doc(db, 'vacancies', id);
      await updateDoc(eventRef, {
        name: event.name,
        date: event.date,
        description: event.description,
        fields: event.fields || []
      });
      showToast('Vacancy saved successfully!');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `vacancies/${id}`);
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to update vacancy");
      }
    }
  };

  const handleSaveInternship = async (id: string) => {
    try {
      const event = internships.find(e => e.id === id);
      if (!event) return;

      const eventRef = doc(db, 'internships', id);
      await updateDoc(eventRef, {
        name: event.name,
        date: event.date,
        description: event.description,
        fields: event.fields || []
      });
      showToast('Internship saved successfully!');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `internships/${id}`);
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to update internship");
      }
    }
  };

  const handleDeleteVolunteerEvent = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'volunteerEvents', id));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `volunteerEvents/${id}`);
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to delete event");
      }
    }
  };

  const handleDeleteVacancy = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'vacancies', id));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `vacancies/${id}`);
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to delete vacancy");
      }
    }
  };

  const handleDeleteInternship = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'internships', id));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `internships/${id}`);
      } catch (e: any) {
        setError(JSON.parse(e.message).error || "Failed to delete internship");
      }
    }
  };

  const handleSaveSection = async (section: string, data: any) => {
    try {
      await setDoc(doc(db, 'settings', section), { data }, { merge: true });
      showToast(`${section.charAt(0).toUpperCase() + section.slice(1)} saved successfully!`);
    } catch (err) {
      console.error(`Failed to save ${section}:`, err);
      setError(`Failed to save ${section}`);
    }
  };

  const handleSaveFormConfig = async () => {
    try {
      await setDoc(doc(db, 'settings', 'volunteerForm'), volunteerFormConfig, { merge: true });
      showToast('General Config saved successfully!');
    } catch (err) {
      console.error("Failed to save form config to Firestore:", err);
      setError("Failed to save form config");
    }
  };

  const handleSaveVacanciesFormConfig = async () => {
    try {
      await setDoc(doc(db, 'settings', 'vacanciesForm'), vacanciesFormConfig, { merge: true });
      showToast('Vacancies Config saved successfully!');
    } catch (err) {
      console.error("Failed to save vacancies form config to Firestore:", err);
      setError("Failed to save vacancies form config");
    }
  };

  const handleSaveInternshipsFormConfig = async () => {
    try {
      await setDoc(doc(db, 'settings', 'internshipsForm'), internshipsFormConfig, { merge: true });
      showToast('Internships Config saved successfully!');
    } catch (err) {
      console.error("Failed to save internships form config to Firestore:", err);
      setError("Failed to save internships form config");
    }
  };

  return (
    <>
      <Toast message={toastMessage} isVisible={isToastVisible} onClose={() => setIsToastVisible(false)} />
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-12 h-12 bg-[#fe0000] text-white rounded-full flex items-center justify-center shadow-lg z-50 hover:scale-110 transition-transform"
      >
        <Settings size={20} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--color-bg)] w-full h-full max-w-none max-h-none rounded-none shadow-2xl overflow-hidden flex flex-col text-[var(--color-text)] border border-[var(--color-border)]"
            >
              {!isAuthenticated ? (
                <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
                  <div className="w-full max-w-xs">
                    <div className="flex justify-between items-center mb-8">
                      <h2 className="text-2xl font-bold font-head uppercase">Admin Login</h2>
                      <button onClick={() => { setIsOpen(false); onClose?.(); }} className="text-[var(--color-muted)] hover:text-[#fe0000]">
                        <X size={24} />
                      </button>
                    </div>
                    <form onSubmit={handleLogin} className="flex flex-col gap-4">
                      <p className="text-sm font-mono text-[var(--color-muted)] mb-4">
                        Please sign in with your authorized Google account to access the admin panel.
                      </p>
                      {error && <span className="text-red-500 text-xs font-mono">{error}</span>}
                      <button type="submit" className="w-full bg-[#fe0000] text-white rounded-lg p-3 font-mono uppercase tracking-widest hover:bg-red-700 transition-colors">
                        Sign in with Google
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <>
                  <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center">
                    <h2 className="text-xl font-bold font-head uppercase">Admin Panel</h2>
                    <div className="flex gap-4">
                      <button onClick={handleLogout} className="flex items-center gap-2 text-xs text-[var(--color-muted)] hover:text-[#fe0000] font-mono">
                        Logout
                      </button>
                      <button onClick={reset} className="flex items-center gap-2 text-xs text-red-500 hover:text-red-600 font-mono">
                        <RefreshCw size={14} /> Reset to Default
                      </button>
                      <button onClick={() => { setIsOpen(false); onClose?.(); }} className="text-[var(--color-muted)] hover:text-[#fe0000]">
                        <X size={24} />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
                    {/* Sidebar */}
                <div className="w-full md:w-48 border-b md:border-b-0 md:border-r border-[var(--color-border)] p-4 flex md:flex-col gap-2 font-mono text-sm overflow-x-auto md:overflow-x-visible whitespace-nowrap">
                  {isAdmin && (
                    <>
                      <button onClick={() => setActiveTab('theme')} className={`text-left px-4 py-2 rounded ${activeTab === 'theme' ? 'bg-[#fe0000] text-white' : 'hover:bg-[var(--color-surface)]'}`}>Theme</button>
                      <button onClick={() => setActiveTab('translations')} className={`text-left px-4 py-2 rounded ${activeTab === 'translations' ? 'bg-[#fe0000] text-white' : 'hover:bg-[var(--color-surface)]'}`}>Translations</button>
                      <button onClick={() => setActiveTab('portfolio')} className={`text-left px-4 py-2 rounded ${activeTab === 'portfolio' ? 'bg-[#fe0000] text-white' : 'hover:bg-[var(--color-surface)]'}`}>Portfolio</button>
                      <button onClick={() => setActiveTab('press')} className={`text-left px-4 py-2 rounded ${activeTab === 'press' ? 'bg-[#fe0000] text-white' : 'hover:bg-[var(--color-surface)]'}`}>Press & Media</button>
                      <button onClick={() => setActiveTab('contact')} className={`text-left px-4 py-2 rounded ${activeTab === 'contact' ? 'bg-[#fe0000] text-white' : 'hover:bg-[var(--color-surface)]'}`}>Contact Info</button>
                      <button onClick={() => setActiveTab('volunteerEvents')} className={`text-left px-4 py-2 rounded ${activeTab === 'volunteerEvents' ? 'bg-[#fe0000] text-white' : 'hover:bg-[var(--color-surface)]'}`}>Forms & Events</button>
                      <button onClick={() => setActiveTab('applications')} className={`text-left px-4 py-2 rounded ${activeTab === 'applications' ? 'bg-[#fe0000] text-white' : 'hover:bg-[var(--color-surface)]'}`}>Applications (CRM)</button>
                    </>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 p-6 overflow-y-auto" data-lenis-prevent="true">
                  {activeTab === 'theme' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">Site Theme</h3>
                        <button 
                          onClick={() => handleSaveSection('theme', theme)}
                          className="bg-[#fe0000] text-white px-4 py-1.5 rounded text-sm hover:bg-red-700 transition-colors flex items-center gap-2"
                        >
                          <Save size={16} /> Save Theme
                        </button>
                      </div>
                      <div className="flex gap-4">
                        <button 
                          onClick={() => setTheme('light')}
                          className={`flex-1 p-6 border rounded-xl flex flex-col items-center gap-4 ${theme === 'light' ? 'border-[#fe0000] bg-[#fe0000]/5' : 'border-[var(--color-border)]'}`}
                        >
                          <Sun size={32} />
                          <span className="font-mono">Light Mode</span>
                        </button>
                        <button 
                          onClick={() => setTheme('dark')}
                          className={`flex-1 p-6 border rounded-xl flex flex-col items-center gap-4 ${theme === 'dark' ? 'border-[#fe0000] bg-[#fe0000]/5' : 'border-[var(--color-border)]'}`}
                        >
                          <Moon size={32} />
                          <span className="font-mono">Dark Mode</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === 'translations' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center mb-6">
                        <div className="flex gap-2">
                          {['en', 'ru', 'az'].map(l => (
                            <button key={l} onClick={() => setSelectedLang(l)} className={`px-4 py-1 rounded font-mono uppercase ${selectedLang === l ? 'bg-[#fe0000] text-white' : 'bg-[var(--color-surface)]'}`}>{l}</button>
                          ))}
                        </div>
                        <div className="flex gap-4 items-center">
                          <form onSubmit={handleAddTranslationKey} className="flex gap-2">
                            <input 
                              type="text"
                              value={newTranslationKey}
                              onChange={(e) => setNewTranslationKey(e.target.value)}
                              placeholder="New translation key"
                              className="bg-transparent border border-[var(--color-border)] rounded p-1.5 text-sm font-mono w-48"
                            />
                            <button type="submit" className="bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1.5 rounded text-sm hover:bg-[#fe0000] hover:text-white transition-colors">
                              Add Key
                            </button>
                          </form>
                          <button 
                            onClick={() => handleSaveSection('translations', translations)}
                            className="bg-[#fe0000] text-white px-4 py-1.5 rounded text-sm hover:bg-red-700 transition-colors flex items-center gap-2"
                          >
                            <Save size={16} /> Save Translations
                          </button>
                        </div>
                      </div>
                      <div className="space-y-4">
                        {Object.entries(translations[selectedLang]).map(([key, value]) => (
                          <div key={key} className="flex flex-col gap-1">
                            <label className="text-xs font-mono text-[var(--color-muted)]">{key}</label>
                            {typeof value === 'string' && value.length > 50 ? (
                              <textarea 
                                value={value as string}
                                onChange={(e) => updateTranslations(selectedLang, key, e.target.value)}
                                className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm min-h-[100px]"
                              />
                            ) : (
                              <input 
                                type="text"
                                value={value as string}
                                onChange={(e) => updateTranslations(selectedLang, key, e.target.value)}
                                className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'portfolio' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center mb-6">
                        <div className="flex gap-2">
                          {(['fashion', 'event', 'graphic', 'web'] as const).map(c => (
                            <button key={c} onClick={() => setSelectedCategory(c)} className={`px-4 py-1 rounded font-mono uppercase ${selectedCategory === c ? 'bg-[#fe0000] text-white' : 'bg-[var(--color-surface)]'}`}>{c}</button>
                          ))}
                        </div>
                        <button 
                          onClick={() => handleSaveSection('portfolio', portfolioData)}
                          className="bg-[#fe0000] text-white px-4 py-1.5 rounded text-sm hover:bg-red-700 transition-colors flex items-center gap-2"
                        >
                          <Save size={16} /> Save Portfolio
                        </button>
                      </div>
                      
                      <div className="space-y-8">
                        {portfolioData[selectedCategory].map((project, idx) => (
                          <div key={idx} className="border border-[var(--color-border)] p-4 rounded-xl relative">
                            <button onClick={() => removeProject(selectedCategory, idx)} className="absolute top-4 right-4 text-red-500 hover:text-red-600"><Trash2 size={16} /></button>
                            <div className="space-y-4">
                              <div>
                                <label className="text-xs font-mono text-[var(--color-muted)]">Project Name</label>
                                <input 
                                  type="text"
                                  value={project.name}
                                  onChange={(e) => updatePortfolio(selectedCategory, idx, { ...project, name: e.target.value })}
                                  className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm mt-1"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-mono text-[var(--color-muted)]">Link (Optional)</label>
                                <input 
                                  type="text"
                                  value={project.link || ''}
                                  onChange={(e) => updatePortfolio(selectedCategory, idx, { ...project, link: e.target.value })}
                                  className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm mt-1"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-mono text-[var(--color-muted)]">Images (Comma separated URLs)</label>
                                <textarea 
                                  value={project.images?.join(',\n') || ''}
                                  onChange={(e) => updatePortfolio(selectedCategory, idx, { ...project, images: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                                  className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm mt-1 min-h-[80px]"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <button onClick={handleAddProject} className="w-full py-4 border-2 border-dashed border-[var(--color-border)] rounded-xl flex items-center justify-center gap-2 text-[var(--color-muted)] hover:text-[#fe0000] hover:border-[#fe0000] transition-colors">
                          <Plus size={20} /> Add Project
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === 'press' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold">Press & Media</h3>
                        <button 
                          onClick={() => handleSaveSection('press', pressData)}
                          className="bg-[#fe0000] text-white px-4 py-1.5 rounded text-sm hover:bg-red-700 transition-colors flex items-center gap-2"
                        >
                          <Save size={16} /> Save Press
                        </button>
                      </div>
                      <div className="space-y-8">
                        {pressData.map((item, idx) => (
                          <div key={idx} className="border border-[var(--color-border)] p-4 rounded-xl relative">
                            <button onClick={() => removePress(idx)} className="absolute top-4 right-4 text-red-500 hover:text-red-600"><Trash2 size={16} /></button>
                            <div className="space-y-4">
                              <div>
                                <label className="text-xs font-mono text-[var(--color-muted)]">Year</label>
                                <input 
                                  type="text"
                                  value={item.year}
                                  onChange={(e) => updatePress(idx, { ...item, year: e.target.value })}
                                  className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm mt-1"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-mono text-[var(--color-muted)]">Title</label>
                                <input 
                                  type="text"
                                  value={item.title}
                                  onChange={(e) => updatePress(idx, { ...item, title: e.target.value })}
                                  className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm mt-1"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-mono text-[var(--color-muted)]">Publication</label>
                                <input 
                                  type="text"
                                  value={item.publication}
                                  onChange={(e) => updatePress(idx, { ...item, publication: e.target.value })}
                                  className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm mt-1"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-mono text-[var(--color-muted)]">Link</label>
                                <input 
                                  type="text"
                                  value={item.link}
                                  onChange={(e) => updatePress(idx, { ...item, link: e.target.value })}
                                  className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm mt-1"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <button onClick={() => addPress({ year: '2026', title: 'New Article', publication: 'Magazine', link: '#' })} className="w-full py-4 border-2 border-dashed border-[var(--color-border)] rounded-xl flex items-center justify-center gap-2 text-[var(--color-muted)] hover:text-[#fe0000] hover:border-[#fe0000] transition-colors">
                          <Plus size={20} /> Add Press Item
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === 'contact' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold">Contact Info</h3>
                        <button 
                          onClick={() => handleSaveSection('contact', contact)}
                          className="bg-[#fe0000] text-white px-4 py-1.5 rounded text-sm hover:bg-red-700 transition-colors flex items-center gap-2"
                        >
                          <Save size={16} /> Save Contact Info
                        </button>
                      </div>
                      <div className="space-y-4">
                        {Object.entries(contact).map(([key, value]) => (
                          <div key={key} className="flex flex-col gap-1">
                            <label className="text-xs font-mono text-[var(--color-muted)] uppercase">{key}</label>
                            <input 
                              type="text"
                              value={value}
                              onChange={(e) => updateContact(key, e.target.value)}
                              className="w-full bg-transparent border border-[var(--color-border)] rounded p-2 text-sm"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'volunteerEvents' && (
                    <div className="space-y-8">


                      {/* General Form Configuration */}
                      <div className="border border-[var(--color-border)] rounded-lg p-6 bg-[var(--color-surface)]">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-bold">General Form Configuration</h3>
                          <p className="text-xs text-[var(--color-muted)] font-mono">
                            Configure the main title and description for the volunteer modal.
                          </p>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-mono text-[var(--color-muted)] mb-1 uppercase tracking-wider">Form Title</label>
                            <input
                              type="text"
                              value={volunteerFormConfig.title}
                              onChange={(e) => updateVolunteerFormConfig({ ...volunteerFormConfig, title: e.target.value })}
                              className="w-full bg-transparent border border-[var(--color-border)] rounded px-3 py-2 font-mono text-sm"
                              placeholder="e.g. Volunteer Application Form"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono text-[var(--color-muted)] mb-1 uppercase tracking-wider">Form Description</label>
                            <textarea
                              value={volunteerFormConfig.description}
                              onChange={(e) => updateVolunteerFormConfig({ ...volunteerFormConfig, description: e.target.value })}
                              className="w-full bg-transparent border border-[var(--color-border)] rounded px-3 py-2 font-mono text-sm min-h-[100px]"
                              placeholder="e.g. Please fill out this form to apply..."
                            />
                          </div>
                          <button
                            onClick={handleSaveFormConfig}
                            className="w-full py-3 bg-[#fe0000] text-white font-mono text-xs uppercase tracking-widest rounded hover:bg-red-700 transition-colors mt-4 flex items-center justify-center gap-2"
                          >
                            <Save size={16} /> Save General Config
                          </button>
                        </div>
                      </div>

                      {/* Events List */}
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-bold">Volunteer Events</h3>
                          <button 
                            onClick={handleAddVolunteerEvent}
                            className="flex items-center gap-2 text-xs bg-[#fe0000] text-white px-3 py-1.5 rounded hover:bg-red-700 transition-colors"
                          >
                            <Plus size={14} /> Add Event
                          </button>
                        </div>

                        <div className="space-y-4">
                          {volunteerEvents.map((event) => (
                            <EventEditor
                              key={event.id}
                              event={event}
                              onUpdate={handleLocalUpdate}
                              onSave={handleSaveVolunteerEvent}
                              onDelete={handleDeleteVolunteerEvent}
                            />
                          ))}
                          {volunteerEvents.length === 0 && (
                            <div className="text-center py-12 text-[var(--color-muted)] font-mono text-sm">
                              No volunteer events created yet.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Vacancies Configuration */}
                      <div className="border border-[var(--color-border)] rounded-lg p-6 bg-[var(--color-surface)] mt-8">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-bold">Vacancies Form Configuration</h3>
                          <p className="text-xs text-[var(--color-muted)] font-mono">
                            Configure the main title and description for the vacancies modal.
                          </p>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-mono text-[var(--color-muted)] mb-1 uppercase tracking-wider">Form Title</label>
                            <input
                              type="text"
                              value={vacanciesFormConfig.title}
                              onChange={(e) => updateVacanciesFormConfig({ ...vacanciesFormConfig, title: e.target.value })}
                              className="w-full bg-transparent border border-[var(--color-border)] rounded px-3 py-2 font-mono text-sm"
                              placeholder="e.g. Vacancies"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono text-[var(--color-muted)] mb-1 uppercase tracking-wider">Form Description</label>
                            <textarea
                              value={vacanciesFormConfig.description}
                              onChange={(e) => updateVacanciesFormConfig({ ...vacanciesFormConfig, description: e.target.value })}
                              className="w-full bg-transparent border border-[var(--color-border)] rounded px-3 py-2 font-mono text-sm min-h-[100px]"
                              placeholder="e.g. Please fill out this form to apply..."
                            />
                          </div>
                          <button
                            onClick={handleSaveVacanciesFormConfig}
                            className="w-full py-3 bg-[#fe0000] text-white font-mono text-xs uppercase tracking-widest rounded hover:bg-red-700 transition-colors mt-4 flex items-center justify-center gap-2"
                          >
                            <Save size={16} /> Save Vacancies Config
                          </button>
                        </div>
                      </div>

                      {/* Vacancies List */}
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-bold">Vacancies</h3>
                          <button 
                            onClick={handleAddVacancy}
                            className="flex items-center gap-2 text-xs bg-[#fe0000] text-white px-3 py-1.5 rounded hover:bg-red-700 transition-colors"
                          >
                            <Plus size={14} /> Add Vacancy
                          </button>
                        </div>

                        <div className="space-y-4">
                          {vacancies.map((event) => (
                            <EventEditor
                              key={event.id}
                              event={event}
                              onUpdate={handleLocalUpdateVacancy}
                              onSave={handleSaveVacancy}
                              onDelete={handleDeleteVacancy}
                            />
                          ))}
                          {vacancies.length === 0 && (
                            <div className="text-center py-12 text-[var(--color-muted)] font-mono text-sm">
                              No vacancies created yet.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Internships Configuration */}
                      <div className="border border-[var(--color-border)] rounded-lg p-6 bg-[var(--color-surface)] mt-8">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-bold">Internships Form Configuration</h3>
                          <p className="text-xs text-[var(--color-muted)] font-mono">
                            Configure the main title and description for the internships modal.
                          </p>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-mono text-[var(--color-muted)] mb-1 uppercase tracking-wider">Form Title</label>
                            <input
                              type="text"
                              value={internshipsFormConfig.title}
                              onChange={(e) => updateInternshipsFormConfig({ ...internshipsFormConfig, title: e.target.value })}
                              className="w-full bg-transparent border border-[var(--color-border)] rounded px-3 py-2 font-mono text-sm"
                              placeholder="e.g. Internships"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono text-[var(--color-muted)] mb-1 uppercase tracking-wider">Form Description</label>
                            <textarea
                              value={internshipsFormConfig.description}
                              onChange={(e) => updateInternshipsFormConfig({ ...internshipsFormConfig, description: e.target.value })}
                              className="w-full bg-transparent border border-[var(--color-border)] rounded px-3 py-2 font-mono text-sm min-h-[100px]"
                              placeholder="e.g. Please fill out this form to apply..."
                            />
                          </div>
                          <button
                            onClick={handleSaveInternshipsFormConfig}
                            className="w-full py-3 bg-[#fe0000] text-white font-mono text-xs uppercase tracking-widest rounded hover:bg-red-700 transition-colors mt-4 flex items-center justify-center gap-2"
                          >
                            <Save size={16} /> Save Internships Config
                          </button>
                        </div>
                      </div>

                      {/* Internships List */}
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-bold">Internships</h3>
                          <button 
                            onClick={handleAddInternship}
                            className="flex items-center gap-2 text-xs bg-[#fe0000] text-white px-3 py-1.5 rounded hover:bg-red-700 transition-colors"
                          >
                            <Plus size={14} /> Add Internship
                          </button>
                        </div>

                        <div className="space-y-4">
                          {internships.map((event) => (
                            <EventEditor
                              key={event.id}
                              event={event}
                              onUpdate={handleLocalUpdateInternship}
                              onSave={handleSaveInternship}
                              onDelete={handleDeleteInternship}
                            />
                          ))}
                          {internships.length === 0 && (
                            <div className="text-center py-12 text-[var(--color-muted)] font-mono text-sm">
                              No internships created yet.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}



                  {activeTab === 'applications' && (
                    <div className="space-y-8">
                      <div className="flex justify-between items-center">
                        <h2 className="text-xl font-mono uppercase">Volunteer Applications</h2>
                        <button 
                          onClick={() => {
                            setLoadingApps(true);
                            getDocs(query(collection(db, 'volunteerApplications'), orderBy('timestamp', 'desc')))
                              .then(snapshot => {
                                setApplications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
                                setLoadingApps(false);
                                showToast('Refreshed applications');
                              })
                              .catch(err => {
                                console.error("Failed to fetch applications:", err);
                                setLoadingApps(false);
                              });
                          }}
                          className="flex items-center gap-2 text-sm text-[var(--color-muted)] hover:text-[#fe0000] transition-colors"
                        >
                          <RefreshCw size={16} className={loadingApps ? "animate-spin" : ""} />
                          Refresh
                        </button>
                      </div>

                      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm font-mono">
                            <thead className="bg-[var(--color-bg)] border-b border-[var(--color-border)]">
                              <tr>
                                <th className="px-4 py-3 font-semibold">Date</th>
                                <th className="px-4 py-3 font-semibold">Type</th>
                                <th className="px-4 py-3 font-semibold">Name</th>
                                <th className="px-4 py-3 font-semibold">Email</th>
                                <th className="px-4 py-3 font-semibold">Phone</th>
                                <th className="px-4 py-3 font-semibold">Event</th>
                                <th className="px-4 py-3 font-semibold">Motivation</th>
                                <th className="px-4 py-3 font-semibold">Photo</th>
                                <th className="px-4 py-3 font-semibold text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)]">
                              {loadingApps ? (
                                <tr>
                                  <td colSpan={9} className="px-4 py-8 text-center text-[var(--color-muted)]">
                                    Loading applications...
                                  </td>
                                </tr>
                              ) : applications.length === 0 ? (
                                <tr>
                                  <td colSpan={9} className="px-4 py-8 text-center text-[var(--color-muted)]">
                                    No applications found.
                                  </td>
                                </tr>
                              ) : (
                                applications.map((app) => (
                                  <tr key={app.id} className="hover:bg-[var(--color-bg)] transition-colors">
                                    <td className="px-4 py-3 whitespace-nowrap">
                                      {app.timestamp?.toDate ? app.timestamp.toDate().toLocaleDateString() : 'Unknown'}
                                    </td>
                                    <td className="px-4 py-3 capitalize">{app.type || 'volunteer'}</td>
                                    <td className="px-4 py-3">{app.name}</td>
                                    <td className="px-4 py-3">
                                      <a href={`mailto:${app.email}`} className="text-[#fe0000] hover:underline">{app.email}</a>
                                    </td>
                                    <td className="px-4 py-3">{app.phone}</td>
                                    <td className="px-4 py-3">{app.eventName}</td>
                                    <td className="px-4 py-3 max-w-xs truncate" title={app.motivation}>
                                      {app.motivation}
                                    </td>
                                    <td className="px-4 py-3">
                                      {app.photoUrl ? (
                                        <a href={app.photoUrl} target="_blank" rel="noopener noreferrer" className="text-[#fe0000] hover:underline flex items-center gap-1">
                                          View Photo
                                        </a>
                                      ) : (
                                        <span className="text-[var(--color-muted)]">No photo</span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                      <button
                                        onClick={() => {
                                          const text = `Name: ${app.name}\nEmail: ${app.email}\nPhone: ${app.phone}\nEvent: ${app.eventName}\nMotivation: ${app.motivation}\nPhoto: ${app.photoUrl || 'N/A'}`;
                                          navigator.clipboard.writeText(text);
                                          showToast('Copied to clipboard');
                                        }}
                                        className="text-[var(--color-muted)] hover:text-[#fe0000] transition-colors"
                                        title="Copy Details"
                                      >
                                        <Share2 size={16} />
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
              </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
