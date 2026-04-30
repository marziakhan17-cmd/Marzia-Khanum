import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Eye, 
  Edit3, 
  Save, 
  Github, 
  Linkedin, 
  Twitter, 
  Mail, 
  MapPin,
  ExternalLink,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { PortfolioData, WorkExperience, Education, Skill, Project, BlogPost } from './types';
import { INITIAL_DATA } from './constants';
import { EditableField } from './components/EditableField';

export default function App() {
  const [data, setData] = useState<PortfolioData>(() => {
    const saved = localStorage.getItem('portfolio-data-v2'); // Use a new key to force update for existing users
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Deep merge or at least ensure all keys from INITIAL_DATA exist
        return {
          ...INITIAL_DATA,
          ...parsed,
          profile: { ...INITIAL_DATA.profile, ...parsed.profile },
          // We don't merge arrays typically as they are user-defined entries
        };
      } catch (e) {
        return INITIAL_DATA;
      }
    }
    return INITIAL_DATA;
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [saveStatus, setSaveStatus] = useState<'synced' | 'saving' | 'error'>('synced');

  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `portfolio_${data.profile.name.replace(/\s+/g, '_').toLowerCase()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          // Apply merge logic for safety
          setData({
            ...INITIAL_DATA,
            ...parsed,
            profile: { ...INITIAL_DATA.profile, ...parsed?.profile }
          });
          alert("Portfolio data imported successfully!");
        } catch (error) {
          alert("Failed to parse the file. Please make sure it's a valid backup JSON.");
        }
      };
      reader.readAsText(file);
    }
  };

  useEffect(() => {
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('portfolio-data-v2', JSON.stringify(data));
        setSaveStatus('synced');
      } catch (e) {
        console.error("Failed to save to localStorage:", e);
        setSaveStatus('error');
        if (e instanceof Error && e.name === 'QuotaExceededError') {
          alert("Storage Limit Exceeded: Your changes are too large to save (usually due to high-resolution images). Please use external image URLs or smaller files.");
        }
      }
    }, 500); // Debounce save
    return () => clearTimeout(timer);
  }, [data]);

  const resetData = () => {
    if (confirm("Reset all changes to defaults? This cannot be undone.")) {
      setData(INITIAL_DATA);
      localStorage.removeItem('portfolio-data-v2');
      window.location.reload();
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('submitting');
    // Simulate API call
    setTimeout(() => {
      setFormStatus('success');
      setTimeout(() => setFormStatus('idle'), 3000);
    }, 1500);
  };

  const updateProfile = (field: keyof PortfolioData['profile'], value: string) => {
    setData(prev => ({
      ...prev,
      profile: { ...prev.profile, [field]: value }
    }));
  };

  const addItem = <T extends { id: string }>(key: keyof PortfolioData, newItem: T) => {
    setData(prev => ({
      ...prev,
      [key]: [...(prev[key] as T[]), newItem]
    }));
  };

  const removeItem = (key: keyof PortfolioData, id: string) => {
    setData(prev => ({
      ...prev,
      [key]: (prev[key] as any[]).filter(item => item.id !== id)
    }));
  };

  const updateItem = <K extends keyof PortfolioData>(key: K, id: string, updates: any) => {
    setData(prev => ({
      ...prev,
      [key]: (prev[key] as any[]).map(item => item.id === id ? { ...item, ...updates } : item)
    }));
    
    // If updating selected post, sync it
    if (key === 'blogPosts' && selectedPost?.id === id) {
      setSelectedPost(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col md:flex-row relative">
      {/* Blog Post Modal */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-paper overflow-y-auto px-6 py-12 md:py-24"
          >
            <div className="max-w-3xl mx-auto space-y-12 relative">
               <button 
                onClick={() => setSelectedPost(null)}
                className="fixed top-8 right-8 p-3 bg-accent text-black rounded-full hover:scale-110 transition-transform shadow-xl"
               >
                 <X size={24} />
               </button>
               
               <div className="aspect-video w-full bg-muted rounded-3xl overflow-hidden shadow-2xl border border-muted">
                  <img src={selectedPost.image} alt={selectedPost.title} className="w-full h-full object-cover grayscale" referrerPolicy="no-referrer" />
                  {isEditing && (
                    <div className="absolute top-4 left-4">
                       <EditableField value={selectedPost.image} onSave={(v) => updateItem('blogPosts', selectedPost.id, { image: v })} isEditing={isEditing} label="Image URL" className="bg-card text-[10px] p-2 rounded" />
                    </div>
                  )}
               </div>

               <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="font-mono text-sm uppercase tracking-widest text-accent/80">
                      <EditableField value={selectedPost.date} onSave={(v) => updateItem('blogPosts', selectedPost.id, { date: v })} isEditing={isEditing} />
                    </p>
                    <div className="text-[10px] uppercase tracking-widest font-bold text-dim bg-muted px-2 py-1 rounded">
                      <EditableField 
                        value={selectedPost.category || "Uncategorized"} 
                        onSave={(v) => updateItem('blogPosts', selectedPost.id, { category: v })} 
                        isEditing={isEditing} 
                        label="Category"
                      />
                    </div>
                  </div>
                  <h1 className="text-5xl md:text-7xl text-white">
                    <EditableField value={selectedPost.title} onSave={(v) => updateItem('blogPosts', selectedPost.id, { title: v })} isEditing={isEditing} />
                  </h1>
               </div>

               <div className="prose prose-lg prose-invert max-w-none prose-headings:font-serif leading-relaxed text-xl text-dim">
                  <EditableField 
                    value={selectedPost.content || "Start writing your story here..."} 
                    onSave={(v) => updateItem('blogPosts', selectedPost.id, { content: v })} 
                    isEditing={isEditing} 
                    multiline
                  />
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Rail */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-8 md:top-1/2 md:-translate-y-1/2 z-50 flex md:flex-col gap-4 bg-card/80 backdrop-blur-xl p-3 rounded-full border border-muted shadow-2xl">
        <NavIcon icon={<Edit3 size={20} />} active={isEditing} onClick={() => setIsEditing(!isEditing)} label="Toggle Edit" color="accent" />
        <div className="w-px md:w-8 md:h-px bg-muted mx-1 md:mx-0 md:my-1" />
        <NavIcon icon={<Eye size={20} />} active={activeSection === 'hero'} onClick={() => { setActiveSection('hero'); document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' }); }} label="Profile" />
        <NavIcon icon={<ChevronRight size={20} />} active={activeSection === 'work'} onClick={() => { setActiveSection('work'); document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' }); }} label="Work" />
        <NavIcon icon={<Plus size={20} />} active={activeSection === 'projects'} onClick={() => { setActiveSection('projects'); document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }); }} label="Portfolio" />
        <NavIcon icon={<Mail size={20} />} active={activeSection === 'contact'} onClick={() => { setActiveSection('contact'); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }} label="Contact" />
      </nav>

      {/* Status Bar for Edit Mode Info */}
      <AnimatePresence>
        {isEditing && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] bg-card border border-muted p-2 rounded-lg flex items-center gap-3 shadow-2xl"
          >
            <div className="status-dot-container flex items-center gap-2 mr-2">
              <div className={`w-2 h-2 rounded-full ${
                saveStatus === 'synced' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 
                saveStatus === 'saving' ? 'bg-amber-500 animate-pulse' : 
                'bg-red-500 animate-bounce'
              }`} />
              <span className="text-[9px] uppercase tracking-widest font-bold text-dim">
                {saveStatus === 'synced' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Save Error'}
              </span>
            </div>
            <div className="h-4 w-px bg-muted mx-1" />
            <button 
              onClick={exportData}
              className="text-[10px] text-accent/80 hover:text-accent font-bold uppercase tracking-wider px-2"
            >
              Export Data
            </button>
            <div className="h-4 w-px bg-muted mx-1" />
            <label className="text-[10px] text-accent/80 hover:text-accent font-bold uppercase tracking-wider px-2 cursor-pointer">
              Import
              <input type="file" onChange={importData} accept=".json" className="hidden" />
            </label>
            <div className="h-4 w-px bg-muted mx-1" />
            <button 
              onClick={resetData}
              className="text-[10px] text-red-400/60 hover:text-red-400 font-bold uppercase tracking-wider px-2"
            >
              Reset
            </button>
            <div className="h-4 w-px bg-muted mx-1" />
            <button 
              onClick={() => setIsEditing(false)}
              className="text-[10px] bg-accent text-black px-3 py-1 rounded font-bold uppercase tracking-wider"
            >
              Finish
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12 md:py-24 space-y-32">
        {/* HERO SECTION */}
        <section id="hero" className="relative grid md:grid-cols-12 gap-16 items-center">
          <div className="md:col-span-8 space-y-10">
            <div className="space-y-6">
              <span className="text-[11px] font-bold tracking-[0.3em] uppercase text-accent">Marzia Khanum Portfolio</span>
              <h1 className="text-7xl md:text-9xl leading-[0.8] mb-8">
                <EditableField 
                  value={data.profile.name} 
                  onSave={(v) => updateProfile('name', v)} 
                  isEditing={isEditing} 
                  className="font-serif italic text-white"
                />
              </h1>
              <p className="text-2xl md:text-3xl font-light text-dim italic">
                 <EditableField 
                  value={data.profile.title} 
                  onSave={(v) => updateProfile('title', v)} 
                  isEditing={isEditing} 
                />
              </p>
            </div>
            <div className="max-w-md leading-relaxed text-dim text-lg border-l border-muted pl-6">
               <EditableField 
                  value={data.profile.bio} 
                  onSave={(v) => updateProfile('bio', v)} 
                  isEditing={isEditing} 
                  multiline
                />
            </div>
            
            <div className="flex flex-wrap gap-10 pt-4">
               {data.socialLinks.map(link => (
                 <a 
                   key={link.id} 
                   href={link.url} 
                   target="_blank" 
                   rel="noreferrer"
                   className="text-[11px] uppercase tracking-widest text-dim hover:text-accent transition-colors duration-300"
                 >
                   {link.platform}
                 </a>
               ))}
               {isEditing && (
                 <button 
                  onClick={() => addItem('socialLinks', { id: Date.now().toString(), platform: 'New', url: '#', icon: 'Github' })}
                  className="text-[11px] uppercase tracking-widest text-accent/40 hover:text-accent transition-all"
                 >
                   + Social
                 </button>
               )}
            </div>
          </div>

          <div className="md:col-span-4 relative group">
            <div className="aspect-[3/4] bg-muted rounded-lg overflow-hidden border border-muted group-hover:border-accent/40 transition-colors duration-700">
              <img 
                src={data.profile.avatar} 
                alt={data.profile.name} 
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000"
                referrerPolicy="no-referrer"
              />
              {isEditing && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-100 transition-opacity">
                   <div className="p-4 bg-paper/90 backdrop-blur-md rounded-2xl border border-accent/20 shadow-2xl scale-90 md:scale-100">
                    <EditableField 
                        value={data.profile.avatar} 
                        onSave={(v) => updateProfile('avatar', v)} 
                        isEditing={isEditing} 
                        className="text-white text-[10px] uppercase font-mono"
                        label="Avatar Image"
                      />
                   </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* WORK EXPERIENCE */}
        <section id="work" className="space-y-12">
          <div className="flex items-baseline justify-between border-b border-muted pb-4">
             <h2 className="text-4xl text-white">Experience</h2>
             <span className="font-mono text-[10px] text-dim uppercase tracking-[0.3em] font-bold">Professional Journey</span>
          </div>
          
          <div className="space-y-16">
            {data.workExperiences.map((work, idx) => (
              <div key={work.id} className="relative grid md:grid-cols-12 gap-8 group">
                <div className="md:col-span-3">
                  <EditableField 
                    value={work.period} 
                    onSave={(v) => updateItem('workExperiences', work.id, { period: v })} 
                    isEditing={isEditing}
                    className="font-mono text-[10px] uppercase tracking-[0.2em] text-dim"
                  />
                </div>
                <div className="md:col-span-1 flex justify-center hidden md:flex">
                   <div className="w-1.5 h-1.5 bg-accent rounded-full mt-2" />
                </div>
                <div className="md:col-span-8 space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-serif text-white">
                       <EditableField 
                        value={work.role} 
                        onSave={(v) => updateItem('workExperiences', work.id, { role: v })} 
                        isEditing={isEditing}
                      />
                    </h3>
                    <p className="text-accent/80 font-mono text-xs uppercase tracking-widest">
                      <EditableField 
                        value={work.company} 
                        onSave={(v) => updateItem('workExperiences', work.id, { company: v })} 
                        isEditing={isEditing}
                      />
                    </p>
                  </div>
                  <div className="text-dim text-sm leading-relaxed max-w-2xl italic">
                    <EditableField 
                      value={work.description} 
                      onSave={(v) => updateItem('workExperiences', work.id, { description: v })} 
                      isEditing={isEditing}
                      multiline
                    />
                  </div>
                </div>
                {isEditing && (
                  <button 
                    onClick={() => removeItem('workExperiences', work.id)}
                    className="absolute -right-4 top-0 opacity-0 group-hover:opacity-100 text-red-400 hover:scale-110 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            
            {isEditing && (
              <button 
                onClick={() => addItem('workExperiences', { 
                  id: Date.now().toString(), 
                  company: 'Company', 
                  role: 'New Role', 
                  period: '2024 — Present', 
                  description: 'Add description here...' 
                })}
                className="w-full py-8 border border-dashed border-muted rounded-xl text-dim hover:text-accent hover:border-accent/40 transition-all flex items-center justify-center gap-2 uppercase text-[10px] tracking-widest font-bold"
              >
                <Plus size={16} /> Add Experience
              </button>
            )}
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="space-y-12">
          <div className="flex items-baseline justify-between border-b border-muted pb-4">
             <h2 className="text-4xl text-white">Selected Works</h2>
             <span className="font-mono text-[10px] text-dim uppercase tracking-[0.3em] font-bold">Portfolio</span>
          </div>

          <div className="grid md:grid-cols-2 gap-16">
            {data.projects.map(project => (
              <div key={project.id} className="group space-y-6 relative">
                 <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden relative border border-muted group-hover:border-accent/30 transition-all duration-500">
                    <img 
                      src={project.image} 
                      alt={project.title} 
                      className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <a href={project.link} className="p-3 bg-accent text-black rounded-full hover:scale-110 transition-transform">
                          <ExternalLink size={20} />
                       </a>
                    </div>
                    {isEditing && (
                      <div className="absolute top-4 right-4 z-10">
                        <EditableField 
                          value={project.image} 
                          onSave={(v) => updateItem('projects', project.id, { image: v })} 
                          isEditing={isEditing}
                          label="Image URL"
                          className="bg-card text-[9px] font-mono p-1 rounded"
                        />
                      </div>
                    )}
                 </div>
                 <div className="space-y-3">
                    <div className="flex justify-between items-start">
                       <div className="space-y-1">
                          <h3 className="text-2xl text-white font-serif italic">
                            <EditableField 
                              value={project.title} 
                              onSave={(v) => updateItem('projects', project.id, { title: v })} 
                              isEditing={isEditing}
                            />
                          </h3>
                          <p className="text-dim text-sm italic leading-relaxed">
                             <EditableField 
                              value={project.description} 
                              onSave={(v) => updateItem('projects', project.id, { description: v })} 
                              isEditing={isEditing}
                            />
                          </p>
                       </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                       {project.tags.map((tag, i) => (
                         <span key={i} className="text-[10px] font-bold uppercase tracking-widest text-[#555] bg-muted border border-muted px-2 py-0.5 rounded-sm">
                           {tag}
                         </span>
                       ))}
                    </div>
                 </div>
                 {isEditing && (
                    <button 
                      onClick={() => removeItem('projects', project.id)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-full shadow-lg z-20"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
              </div>
            ))}
            
            {isEditing && (
              <button 
                onClick={() => addItem('projects', { 
                  id: Date.now().toString(), 
                  title: 'New Project', 
                  description: 'Short description...', 
                  image: 'https://picsum.photos/seed/new/800/600', 
                  link: '#', 
                  tags: ['React', 'Design'] 
                })}
                className="aspect-[4/3] border border-dashed border-muted rounded-lg text-dim hover:text-accent hover:border-accent/40 transition-all flex flex-col items-center justify-center gap-2 uppercase text-[10px] tracking-widest font-bold"
              >
                <Plus size={24} /> Add Project
              </button>
            )}
          </div>
        </section>

        {/* SKILLS & EDUCATION */}
        <div className="grid md:grid-cols-12 gap-24 pt-12">
          <section className="md:col-span-4 space-y-10">
            <div className="space-y-2">
               <h2 className="text-2xl text-white font-serif italic">Specialization</h2>
               <div className="h-px w-12 bg-accent/40" />
            </div>
            <div className="flex flex-wrap gap-2">
              {data.skills.map(skill => (
                <div key={skill.id} className="relative group">
                  <span className="px-2 py-1 bg-card border border-muted rounded-sm text-[10px] uppercase font-bold tracking-widest text-dim hover:text-accent transition-colors">
                    <EditableField 
                      value={skill.name} 
                      onSave={(v) => updateItem('skills', skill.id, { name: v })} 
                      isEditing={isEditing}
                    />
                  </span>
                  {isEditing && (
                    <button 
                      onClick={() => removeItem('skills', skill.id)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100"
                    >
                      <X size={10} />
                    </button>
                  )}
                </div>
              ))}
              {isEditing && (
                <button 
                  onClick={() => addItem('skills', { id: Date.now().toString(), name: 'Skill', category: 'General' })}
                  className="px-2 py-1 border border-dashed border-muted rounded-sm text-[10px] text-dim/40 hover:text-accent hover:border-accent/40 transition-all"
                >
                  <Plus size={12} />
                </button>
              )}
            </div>
          </section>

          <section className="md:col-span-8 space-y-10">
            <div className="space-y-2">
               <h2 className="text-2xl text-white font-serif italic">Education</h2>
               <div className="h-px w-12 bg-accent/40" />
            </div>
            <div className="grid md:grid-cols-2 gap-12">
              {data.education.map(edu => (
                <div key={edu.id} className="relative group space-y-2">
                  <p className="text-[10px] font-mono text-dim/40 uppercase tracking-widest">
                    <EditableField 
                      value={edu.period} 
                      onSave={(v) => updateItem('education', edu.id, { period: v })} 
                      isEditing={isEditing}
                    />
                  </p>
                  <div className="space-y-1">
                    <h3 className="text-lg text-white font-serif">
                      <EditableField 
                        value={edu.school} 
                        onSave={(v) => updateItem('education', edu.id, { school: v })} 
                        isEditing={isEditing}
                      />
                    </h3>
                    <p className="text-[11px] text-dim uppercase tracking-wider">
                      <EditableField 
                        value={edu.degree} 
                        onSave={(v) => updateItem('education', edu.id, { degree: v })} 
                        isEditing={isEditing}
                      />
                    </p>
                  </div>
                  {isEditing && (
                    <button 
                      onClick={() => removeItem('education', edu.id)}
                      className="absolute top-0 right-0 text-red-500 opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              {isEditing && (
                <button 
                  onClick={() => addItem('education', { id: Date.now().toString(), school: 'University', degree: 'Degree', period: '20XX — 20XX' })}
                  className="py-6 border border-dashed border-muted rounded-xl text-dim/40 hover:text-accent hover:border-accent/40 transition-all flex items-center justify-center gap-2 uppercase text-[10px] font-bold tracking-widest"
                >
                  <Plus size={16} /> Add Education
                </button>
              )}
            </div>
          </section>
        </div>

        {/* ACHIEVEMENTS */}
        <section className="space-y-12">
          <div className="flex items-baseline justify-between border-b border-muted pb-4">
             <h2 className="text-4xl text-white">Honors</h2>
             <span className="font-mono text-[10px] text-dim uppercase tracking-[0.3em] font-bold">Awards & Recognition</span>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
             {data.achievements?.map(achievement => (
               <div key={achievement.id} className="relative group p-8 bg-card border border-muted rounded-2xl space-y-4 hover:border-accent/40 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                     <span className="text-xs">✦</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg text-white font-serif">
                       <EditableField 
                        value={achievement.title} 
                        onSave={(v) => updateItem('achievements', achievement.id, { title: v })} 
                        isEditing={isEditing}
                      />
                    </h3>
                    <p className="text-[11px] text-dim leading-relaxed italic">
                       <EditableField 
                        value={achievement.description} 
                        onSave={(v) => updateItem('achievements', achievement.id, { description: v })} 
                        isEditing={isEditing}
                      />
                    </p>
                  </div>
                  {isEditing && (
                    <button 
                      onClick={() => removeItem('achievements', achievement.id)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
               </div>
             ))}
             {isEditing && (
                <button 
                  onClick={() => addItem('achievements', { id: Date.now().toString(), title: 'New Award', description: 'Describe the recognition...' })}
                  className="p-8 border border-dashed border-muted rounded-2xl text-dim hover:text-accent hover:border-accent/40 transition-all flex flex-col items-center justify-center gap-2 uppercase text-[10px] font-bold tracking-widest"
                >
                  <Plus size={24} /> Add Honor
                </button>
             )}
          </div>
        </section>

        {/* BLOG */}
        <section className="space-y-12">
            <div className="flex items-baseline justify-between border-b border-muted pb-4">
              <h2 className="text-4xl text-white">The Reflections</h2>
              <span className="font-mono text-[10px] text-dim uppercase tracking-[0.3em] font-bold">The Journal</span>
            </div>
            
            <div className="grid md:grid-cols-3 gap-12">
              {data.blogPosts.map(post => (
                <article 
                  key={post.id} 
                  className="space-y-6 group relative cursor-pointer"
                  onClick={() => !isEditing && setSelectedPost(post)}
                >
                   <div className="aspect-[16/10] bg-muted rounded-sm overflow-hidden border border-muted group-hover:border-accent/40 transition-all duration-500">
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105" referrerPolicy="no-referrer" />
                   </div>
                   <div className="space-y-3">
                      <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-accent font-bold underline underline-offset-4 decoration-accent/30">
                         <EditableField value={post.date} onSave={(v) => updateItem('blogPosts', post.id, { date: v })} isEditing={isEditing} />
                      </p>
                      <div onClick={(e) => isEditing && e.stopPropagation()} className="space-y-2">
                        <h3 className="text-lg text-white font-serif group-hover:text-accent transition-colors leading-tight">
                           <EditableField value={post.title} onSave={(v) => updateItem('blogPosts', post.id, { title: v })} isEditing={isEditing} />
                        </h3>
                        <p className="text-[11px] text-dim italic line-clamp-2 leading-relaxed">
                           <EditableField value={post.excerpt} onSave={(v) => updateItem('blogPosts', post.id, { excerpt: v })} isEditing={isEditing} />
                        </p>
                      </div>
                      {isEditing && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedPost(post); }}
                          className="text-[10px] uppercase tracking-widest font-bold text-accent/60 hover:text-accent transition-colors"
                        >
                          Edit Content
                        </button>
                      )}
                   </div>
                   {isEditing && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeItem('blogPosts', post.id); }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-full shadow-lg z-20"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </article>
              ))}
              {isEditing && (
                <button 
                  onClick={() => addItem('blogPosts', { id: Date.now().toString(), title: 'New Story', excerpt: 'Add a summary...', content: '', date: 'Oct 2024', image: 'https://picsum.photos/seed/journal/800/400' })}
                  className="aspect-[16/10] border border-dashed border-muted rounded-sm flex flex-col items-center justify-center text-dim/40 hover:text-accent hover:border-accent/40 uppercase text-[10px] font-bold tracking-widest"
                >
                  <Plus size={24} /> New Post
                </button>
              )}
            </div>
        </section>

        <section id="contact" className="py-24 text-center space-y-12 bg-card border border-muted rounded-[2rem] px-6 md:px-12 overflow-hidden relative group">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none transition-opacity duration-1000 group-hover:opacity-20">
             <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-accent blur-[150px] rounded-full -translate-x-1/2 -translate-y-1/2" />
             <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-900 blur-[180px] rounded-full translate-x-1/3 translate-y-1/3" />
          </div>
          
          <div className="max-w-2xl mx-auto space-y-12 relative z-10">
            <div className="space-y-6">
              <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-accent/80">Get in touch</span>
              <h2 className="text-5xl md:text-7xl text-white font-serif leading-tight">Let's create<br/><span className="italic text-accent">together.</span></h2>
            </div>

            <form onSubmit={handleContactSubmit} className="grid md:grid-cols-2 gap-6 text-left">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-dim">Name</label>
                <input required type="text" placeholder="Your Name" className="w-full bg-paper border border-muted rounded-lg p-4 focus:outline-none focus:border-accent transition-colors" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-dim">Email</label>
                <input required type="email" placeholder="hello@example.com" className="w-full bg-paper border border-muted rounded-lg p-4 focus:outline-none focus:border-accent transition-colors" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-dim">Subject</label>
                <input required type="text" placeholder="How can I help?" className="w-full bg-paper border border-muted rounded-lg p-4 focus:outline-none focus:border-accent transition-colors" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-dim">Message</label>
                <textarea required rows={4} placeholder="Your message..." className="w-full bg-paper border border-muted rounded-lg p-4 focus:outline-none focus:border-accent transition-colors resize-none" />
              </div>
              <div className="md:col-span-2 pt-4">
                <button 
                  disabled={formStatus !== 'idle'}
                  className={`w-full py-5 rounded-xl font-bold uppercase tracking-[0.2em] transition-all duration-500 ${
                    formStatus === 'success' ? 'bg-green-500 text-white' : 'bg-accent text-black hover:scale-[1.02] shadow-xl'
                  }`}
                >
                  {formStatus === 'idle' && "Send Message"}
                  {formStatus === 'submitting' && "Sending..."}
                  {formStatus === 'success' && "Message Sent!"}
                </button>
              </div>
            </form>

            <div className="flex flex-col items-center gap-6 pt-12">
              <a href={`mailto:${data.profile.email}`} className="text-xl md:text-2xl font-light text-dim hover:text-white transition-all">
                <EditableField value={data.profile.email} onSave={(v) => updateProfile('email', v)} isEditing={isEditing} className="text-dim" />
              </a>
              <p className="text-dim/40 font-mono text-[10px] uppercase tracking-[0.5em] flex items-center gap-4">
                <MapPin size={12} className="text-accent" /> 
                 <EditableField value={data.profile.location} onSave={(v) => updateProfile('location', v)} isEditing={isEditing} className="text-dim/40" />
              </p>
            </div>
          </div>
          
          <div className="flex justify-center gap-12 pt-12 relative z-10 border-t border-muted max-w-sm mx-auto">
             {data.socialLinks.map(link => (
                <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="text-dim/60 hover:text-accent transition-colors text-[10px] uppercase tracking-widest font-bold">
                  {link.platform}
                </a>
             ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-24 pb-12 flex flex-col md:flex-row justify-between items-center text-[10px] uppercase tracking-[0.3em] text-dim/30 border-t border-muted">
          <div className="order-2 md:order-1 mt-4 md:mt-0">Last deployed • {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
          <div className="order-1 md:order-2 flex gap-8">
             <span>v 2.4.0</span>
             <span className="text-accent/60 italic font-serif lowercase tracking-normal text-sm">© 2024 {data.profile.name}</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

function NavIcon({ icon, active, onClick, label, color = "ink" }: { icon: React.ReactNode, active: boolean, onClick: () => void, label: string, color?: string }) {
  return (
    <button 
      onClick={onClick}
      className={`group relative p-3 rounded-full transition-all duration-300 ${
        active 
          ? color === 'accent' ? 'bg-accent text-black shadow-lg shadow-accent/20' : 'bg-ink text-paper shadow-lg' 
          : 'text-dim hover:bg-muted hover:text-ink'
      }`}
    >
      {icon}
      <span className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 px-2 py-1 bg-card border border-muted text-dim text-[10px] font-bold uppercase tracking-widest rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap hidden md:block">
        {label}
      </span>
    </button>
  );
}

function getIcon(name: string) {
  switch(name.toLowerCase()) {
    case 'github': return <Github size={20} />;
    case 'linkedin': return <Linkedin size={20} />;
    case 'twitter': return <Twitter size={20} />;
    case 'mail': return <Mail size={20} />;
    default: return <ChevronRight size={20} />;
  }
}
