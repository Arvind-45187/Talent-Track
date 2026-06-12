import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Briefcase, FileText, Target, CheckCircle2, AlertCircle,
    ArrowRight, MapPin, Search, Filter, BookOpen, TrendingUp, Sparkles,
    CircleDashed, History, Mic
} from 'lucide-react';
import api from '../services/api';

const CandidateDashboard = ({ user }) => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [selectedSummary, setSelectedSummary] = useState(null);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        fetchJobs();
        fetchApplications();
    }, []);

    const fetchJobs = async () => {
        try {
            const res = await api.get('/jobs');
            setJobs(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchApplications = async () => {
        try {
            const res = await api.get('/applications/my-applications');
            setApplications(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchHistory = async (appId) => {
        try {
            const res = await api.get(`/applications/${appId}/history`);
            setHistory(res.data);
        } catch (err) { console.error(err); }
    };

    const handleApply = async (jobId, file) => {
        setUploading(true);
        const formData = new FormData();
        formData.append('resume', file);

        try {
            await api.post(`/applications/apply/${jobId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchApplications();
            alert("Applied successfully! Intelligence engine is ranking you...");
        } catch (err) {
            console.error(err);
            alert("Error uploading resume.");
        } finally {
            setUploading(file.name);
            setTimeout(() => setUploading(false), 2000);
        }
    };

    const profileCompleteness = user.profileCompleteness || 65; // Mocked if not in user object

    return (
        <div className="max-w-7xl mx-auto px-4 space-y-10">
            {/* Header / Profile Quick Metrics */}
            <div className="flex flex-col md:flex-row gap-8 items-start justify-between py-6">
                <div>
                    <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                        Welcome back, {user.username} <Sparkles className="w-8 h-8 text-yellow-500 animate-pulse" />
                    </h1>
                    <p className="text-slate-400">Your intelligence-driven career path tracker.</p>
                </div>

                <div className="bg-slate-800/40 border border-white/10 p-6 rounded-[2.5rem] w-full md:w-80 flex items-center gap-6">
                    <div className="relative w-20 h-20">
                        <svg className="w-20 h-20 transform -rotate-90">
                            <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-900" />
                            <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent"
                                strokeDasharray={2 * Math.PI * 36}
                                strokeDashoffset={2 * Math.PI * 36 * (1 - profileCompleteness / 100)}
                                className="text-indigo-500 transition-all duration-1000"
                            />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center font-black text-lg">{profileCompleteness}%</span>
                    </div>
                    <div>
                        <h4 className="font-bold text-sm mb-1 uppercase tracking-widest text-slate-500">Profile Quality</h4>
                        <p className="text-xs text-slate-400">Complete your projects to reach 100% visibility.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left: Job Feed */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-black flex items-center gap-2">
                            <Briefcase className="w-6 h-6 text-indigo-500" /> RECOMMENDED FOR YOU
                        </h2>
                        <div className="flex bg-slate-800/50 p-1 rounded-xl">
                            <button className="px-4 py-1.5 text-xs font-bold bg-indigo-600 rounded-lg">Best Match</button>
                            <button className="px-4 py-1.5 text-xs font-bold text-slate-500">Newest</button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {jobs.filter(j => !applications.find(a => a.job.id === j.id)).map(job => (
                            <div key={job.id} className="bg-slate-800/40 border border-white/10 p-8 rounded-[3rem] hover:border-indigo-500/50 transition-all group">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-2xl font-black mb-1">{job.title}</h3>
                                        <div className="flex items-center gap-4 text-sm text-slate-500">
                                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
                                            <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4" /> {job.experienceRequired}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-indigo-400 font-black text-xl mb-1">{job.salary}</div>
                                        <span className="bg-indigo-600/20 text-indigo-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter">{job.jobType}</span>
                                    </div>
                                </div>
                                <p className="text-slate-400 text-sm line-clamp-2 mb-6">{job.description}</p>

                                <div className="flex items-center gap-3">
                                    <label className="flex-1">
                                        <input
                                            type="file"
                                            accept=".pdf"
                                            className="hidden"
                                            onChange={(e) => handleApply(job.id, e.target.files[0])}
                                        />
                                        <div className={`cursor-pointer w-full text-center py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${uploading === job.id ? 'bg-emerald-600 text-white' : 'bg-white text-slate-900 hover:bg-indigo-50'}`}>
                                            {uploading === job.id ? <CheckCircle2 className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                                            {uploading === job.id ? 'ANALYZING...' : 'APPLY WITH INTELLIGENCE'}
                                        </div>
                                    </label>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Applications & Intelligence Reporting */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-black flex items-center gap-2">
                        <Target className="w-6 h-6 text-indigo-500" /> RECENT ANALYTICS
                    </h2>

                    <div className="space-y-4">
                        {applications.map(app => (
                            <motion.div
                                layoutId={app.id}
                                key={app.id}
                                onClick={() => { setSelectedSummary(app); fetchHistory(app.id); }}
                                className="bg-slate-800/40 border border-white/10 p-6 rounded-[2.5rem] cursor-pointer hover:bg-slate-800/60 transition-all border-l-4 border-l-indigo-500"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h4 className="font-bold text-white leading-tight">{app.job.title}</h4>
                                        <p className="text-xs text-slate-500">{app.job.company}</p>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-1 rounded border ${app.status === 'REJECTED' ? 'text-red-400 border-red-500/20 bg-red-500/10' :
                                        app.status === 'HIRED' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' :
                                            'text-indigo-400 border-indigo-500/20 bg-indigo-500/10'
                                        }`}>
                                        {app.status}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2 font-bold">
                                        <CircleDashed className={`w-4 h-4 ${app.matchPercentage > 80 ? 'text-emerald-400' : 'text-indigo-400'}`} />
                                        {app.matchPercentage}% Intelligence Match
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-slate-600" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* AI Report Modal */}
            <AnimatePresence>
                {selectedSummary && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setSelectedSummary(null)}
                            className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 30 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 30 }}
                            className="relative bg-slate-900 border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] p-10 space-y-8 no-scrollbar shadow-2xl"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-4xl font-black mb-1">{selectedSummary.job.title}</h2>
                                    <p className="text-indigo-400 font-bold tracking-widest uppercase text-xs">{selectedSummary.job.company} • Application Report</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => navigate('/practice-interview', { state: { job: selectedSummary.job } })}
                                        className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full font-bold text-sm shadow-lg hover:shadow-indigo-500/25 transition-all"
                                    >
                                        <Mic className="w-4 h-4" /> Mock Interview
                                    </button>
                                    <button onClick={() => setSelectedSummary(null)} className="p-4 bg-slate-800 rounded-full hover:bg-slate-700">
                                        <ArrowRight className="w-6 h-6 rotate-180" />
                                    </button>
                                </div>
                            </div>

                            {/* Triple Score Metric */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <ScoreCircle label="Skill Match" value={selectedSummary.matchPercentage} color="indigo" icon={Target} />
                                <ScoreCircle label="Experience Match" value={selectedSummary.experienceMatchPercentage || 85} color="purple" icon={TrendingUp} />
                                <ScoreCircle label="Profile Depth" value={selectedSummary.profileCompletenessPercentage || 90} color="emerald" icon={Sparkles} />
                            </div>

                            {/* Human-Readable Explanation */}
                            <div className="bg-slate-800/40 p-8 rounded-[2rem] border border-white/5 space-y-4">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-indigo-400" /> Explainable Report & Guidance
                                </h3>
                                <p className="text-slate-300 italic leading-relaxed">"{selectedSummary.candidateFeedback}"</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <h4 className="font-bold text-xs uppercase tracking-widest text-emerald-400">Verified Matched Skills</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {(selectedSummary.matchedSkills || "").split(',').map(s => s.trim()).filter(s => s).map(skill => (
                                            <span key={skill} className="bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-xl text-xs font-bold border border-emerald-500/20 flex items-center gap-2">
                                                <CheckCircle2 className="w-3 h-3" /> {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h4 className="font-bold text-xs uppercase tracking-widest text-red-400 text-sm">Identified Gaps (Potential Red Flags)</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {(selectedSummary.missingSkills || "").split(',').map(s => s.trim()).filter(s => s).map(skill => (
                                            <span key={skill} className="bg-red-500/10 text-red-400 px-4 py-2 rounded-xl text-xs font-bold border border-red-500/20 flex items-center gap-2">
                                                <AlertCircle className="w-3 h-3" /> {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Workflow Timeline (Audit Trail) */}
                            <div className="space-y-6 pt-6 border-t border-white/5">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <History className="w-5 h-5 text-indigo-400" /> Application Timeline Activity
                                </h3>
                                <div className="space-y-6">
                                    {history.map((h, idx) => (
                                        <div key={h.id} className="relative pl-8 border-l-2 border-slate-800">
                                            <div className="absolute top-0 -left-[9px] w-4 h-4 rounded-full bg-slate-800 border-2 border-indigo-500" />
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <span className="text-xs font-black text-indigo-400 uppercase">{h.newStatus}</span>
                                                    <p className="text-sm font-bold text-white">{h.comment || 'No comment provided'}</p>
                                                    <p className="text-[10px] text-slate-500 mt-1">Processed by {h.changedBy} • {new Date(h.changedAt).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const ScoreCircle = ({ label, value, color, icon: Icon }) => {
    const colors = {
        indigo: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
        purple: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
        emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
    };

    return (
        <div className={`p-6 rounded-[2.5rem] border ${colors[color]} flex flex-col items-center text-center group`}>
            <Icon className="w-6 h-6 mb-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            <div className="text-4xl font-black mb-1">{value}%</div>
            <div className="text-[10px] font-bold uppercase tracking-widest opacity-70">{label}</div>
        </div>
    );
};

export default CandidateDashboard;
