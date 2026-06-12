import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Briefcase, Plus, Search, Filter, BarChart3,
    MoreVertical, ChevronRight, FileText, Target, ExternalLink,
    MessageSquare, History, CheckCircle2, XCircle, Clock, TrendingUp
} from 'lucide-react';
import api from '../services/api';

const RecruiterDashboard = ({ user }) => {
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [view, setView] = useState('JOBS'); // JOBS, APPLICANTS, or ANALYTICS
    const [searchTerm, setSearchTerm] = useState('');
    const [filterSkill, setFilterSkill] = useState('');

    // Status update modal
    const [updatingApp, setUpdatingApp] = useState(null);
    const [newStatus, setNewStatus] = useState('');
    const [comment, setComment] = useState('');
    const [internalNotes, setInternalNotes] = useState('');

    // Email modal
    const [emailingApp, setEmailingApp] = useState(null);
    const [emailSubject, setEmailSubject] = useState('');
    const [emailBody, setEmailBody] = useState('');
    const [sendingEmail, setSendingEmail] = useState(false);

    const [isJobModalOpen, setIsJobModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [newJobData, setNewJobData] = useState({
        title: '', company: '', location: '', salary: '',
        description: '', jobType: 'Full-time', experienceRequired: '',
        minQualification: '', requiredSkills: ''
    });

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const res = await api.get('/jobs');
            setJobs(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchApplicants = async (jobId) => {
        setLoading(true);
        try {
            const res = await api.get(`/applications/job/${jobId}`);
            setApplicants(res.data.sort((a, b) => b.strengthScore - a.strengthScore));
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = { ...newJobData, requiredSkills: newJobData.requiredSkills.split(',').map(s => s.trim()) };
            await api.post('/jobs', payload);
            setIsJobModalOpen(false);
            fetchJobs();
            setNewJobData({ title: '', company: '', location: '', salary: '', description: '', jobType: 'Full-time', experienceRequired: '', minQualification: '', requiredSkills: '' });
        } catch (err) { console.error(err); }
        finally { setSubmitting(false); }
    };

    const handleUpdateStatus = async (appId) => {
        try {
            await api.patch(`/applications/${appId}/status?status=${newStatus}&comment=${encodeURIComponent(comment)}&internalNotes=${encodeURIComponent(internalNotes)}`);
            setUpdatingApp(null);
            fetchApplicants(selectedJob.id);
            alert("Status updated and candidate notified via email.");
        } catch (err) { console.error(err); }
    };

    const handleSendEmail = async (e) => {
        e.preventDefault();
        setSendingEmail(true);
        try {
            await api.post(`/applications/${emailingApp.id}/email`, { subject: emailSubject, body: emailBody });
            setEmailingApp(null);
            setEmailSubject('');
            setEmailBody('');
            alert("Email sent successfully!");
        } catch (err) {
            console.error(err);
            alert("Failed to send email.");
        } finally {
            setSendingEmail(false);
        }
    };

    const filteredApplicants = applicants.filter(app => {
        const matchesSearch = app.candidate.username.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSkill = !filterSkill || (app.matchedSkills || "").toLowerCase().includes(filterSkill.toLowerCase());
        return matchesSearch && matchesSkill;
    });

    return (
        <div className="max-w-7xl mx-auto px-4 space-y-8 pb-20">
            <div className="flex items-center justify-between py-6">
                <div>
                    <h1 className="text-3xl font-black">Recruitment Intelligence</h1>
                    <p className="text-slate-400">Section-aware parsing • Explanable ranking • Audit trails</p>
                </div>
                <div className="flex gap-4">
                    <button className="bg-slate-800 border border-white/10 p-3 rounded-xl hover:bg-slate-700 transition-all">
                        <BarChart3 className="w-5 h-5" />
                    </button>
                    <button onClick={() => setIsJobModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/20">
                        <Plus className="w-5 h-5" /> Post New Job
                    </button>
                </div>
            </div>

            {view === 'JOBS' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {jobs.map(job => (
                        <div key={job.id} onClick={() => { setSelectedJob(job); setView('APPLICANTS'); fetchApplicants(job.id); }} className="bg-slate-800/40 border border-white/10 p-8 rounded-[3rem] cursor-pointer hover:border-indigo-500/50 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[80px] group-hover:bg-indigo-500/20 transition-all"></div>
                            <div className="flex justify-between items-start mb-6">
                                <div className="bg-indigo-600/20 p-4 rounded-2xl group-hover:bg-indigo-600 transition-all">
                                    <Briefcase className="w-6 h-6 text-indigo-400 group-hover:text-white" />
                                </div>
                                <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-3 py-1 rounded uppercase tracking-[0.2em]">ACTR-00{job.id}</span>
                            </div>
                            <h3 className="text-2xl font-black mb-2">{job.title}</h3>
                            <p className="text-slate-500 text-sm mb-8">{job.location} • {job.jobType}</p>

                            <div className="grid grid-cols-2 gap-4 pb-6 border-b border-white/5">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-600 uppercase">Applicants</span>
                                    <p className="text-xl font-bold">12</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-600 uppercase">Conversion</span>
                                    <p className="text-xl font-bold text-emerald-400">8.5%</p>
                                </div>
                            </div>

                            <div className="pt-6 flex items-center justify-between text-indigo-400 font-bold text-sm">
                                <span>View Hiring Pipeline</span>
                                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Breadcrumbs & Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <button onClick={() => setView('JOBS')} className="text-slate-400 hover:text-white flex items-center gap-2 font-black text-sm uppercase tracking-widest">
                            <ChevronRight className="w-4 h-4 rotate-180" /> Back to My Inventory
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    placeholder="Search candidates..."
                                    className="bg-slate-900 border border-white/10 rounded-2xl pl-12 pr-6 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 w-64"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="relative">
                                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    placeholder="Filter by skill..."
                                    className="bg-slate-900 border border-white/10 rounded-2xl pl-12 pr-6 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 w-48"
                                    value={filterSkill}
                                    onChange={(e) => setFilterSkill(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between bg-slate-800/20 p-8 rounded-[3rem] border border-white/5">
                        <div>
                            <div className="text-3xl font-black mb-1">{selectedJob.title}</div>
                            <div className="flex gap-4 items-center">
                                <span className="bg-slate-800 px-4 py-1 rounded-full text-[10px] font-black tracking-widest text-slate-500 uppercase">{applicants.length} Total Applicants</span>
                                <span className="flex items-center gap-2 text-xs text-indigo-400 font-bold"><Clock className="w-4 h-4" /> Avg. Time to Screen: 4h</span>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 flex flex-col items-center">
                                <span className="text-[10px] font-bold text-slate-600 uppercase mb-1">Pass Rate</span>
                                <span className="text-xl font-black text-white">42%</span>
                            </div>
                        </div>
                    </div>

                    {/* Ranking Engine Table */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-lg font-bold px-4">
                            <Target className="w-5 h-5 text-indigo-500" /> AUTO-RANKED TOP CANDIDATES
                        </div>
                        {filteredApplicants.map((app, idx) => (
                            <motion.div key={app.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
                                className="bg-slate-800/40 border border-white/10 rounded-[2.5rem] p-6 flex flex-col md:flex-row items-center gap-8 group hover:border-indigo-500/40 transition-all border-l-4 border-l-indigo-500/50"
                            >
                                <div className="flex items-center gap-6 flex-1">
                                    <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center font-black text-indigo-500 border border-indigo-500/20 shadow-inner">
                                        #{idx + 1}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-xl">{app.candidate.username}</h4>
                                        <p className="text-slate-500 text-xs">{app.candidate.email} • Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-[2]">
                                    <ScoreBadge label="Match" value={app.matchPercentage} color="indigo" />
                                    <ScoreBadge label="Strength" value={app.strengthScore} color="purple" />
                                    <div className="col-span-2 bg-slate-900/40 p-3 rounded-2xl border border-white/5">
                                        <span className="text-[10px] font-bold text-slate-600 uppercase mb-1 block">Status</span>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${app.status === 'APPLIED' ? 'bg-indigo-500' : app.status === 'REJECTED' ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
                                            <span className="text-xs font-black uppercase tracking-tight">{app.status}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button onClick={() => setUpdatingApp(app)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">
                                        DECIDE <ChevronRight className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => setEmailingApp(app)} className="bg-slate-800 p-3 rounded-xl border border-white/10 hover:text-indigo-400 trasition-colors"><MessageSquare className="w-5 h-5" /></button>
                                    <button className="bg-slate-800 p-3 rounded-xl border border-white/10 hover:text-indigo-400 trasition-colors"><FileText className="w-5 h-5" /></button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Decision Modal (Workflow Audit Trail) */}
            <AnimatePresence>
                {updatingApp && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setUpdatingApp(null)} className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" />
                        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="relative bg-slate-900 border border-white/10 w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl"
                        >
                            <div className="p-8 border-b border-white/5 bg-slate-800/50 flex justify-between items-center">
                                <div>
                                    <h2 className="text-2xl font-black">Hiring Decision Process</h2>
                                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Candidate: {updatingApp.candidate.username} • Strength: {updatingApp.strengthScore}%</p>
                                </div>
                                <button onClick={() => setUpdatingApp(null)} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><Plus className="w-6 h-6 rotate-45" /></button>
                            </div>

                            <div className="p-10 space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Move Hiring Stage</label>
                                        <div className="grid grid-cols-1 gap-2">
                                            {['SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'].map(s => (
                                                <button key={s} onClick={() => setNewStatus(s)} className={`px-4 py-3 rounded-xl text-xs font-bold border transition-all ${newStatus === s ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-slate-800/50 border-white/5 text-slate-400 hover:border-indigo-500/50'}`}>
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Internal Notes (Recruiter Only)</label>
                                            <textarea
                                                rows="3" placeholder="Add confidential notes for hiring team..."
                                                className="w-full bg-slate-800/50 border border-white/5 rounded-xl px-4 py-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                                                value={internalNotes}
                                                onChange={(e) => setInternalNotes(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Public Feedback (Sent to Candidate)</label>
                                            <textarea
                                                rows="3" placeholder="Provide feedback for the candidate..."
                                                className="w-full bg-slate-800/50 border border-white/5 rounded-xl px-4 py-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                                                value={comment}
                                                onChange={(e) => setComment(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 flex gap-4">
                                    <button onClick={() => setUpdatingApp(null)} className="flex-1 bg-slate-800 text-white font-black py-4 rounded-2xl hover:bg-slate-700 transition-all">Cancel</button>
                                    <button onClick={() => handleUpdateStatus(updatingApp.id)} disabled={!newStatus} className="flex-[2] bg-indigo-600 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                                        <CheckCircle2 className="w-5 h-5" /> EXECUTE WORKFLOW & NOTIFY
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Email Modal */}
            <AnimatePresence>
                {emailingApp && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEmailingApp(null)} className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" />
                        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="relative bg-slate-900 border border-white/10 w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl"
                        >
                            <div className="p-8 border-b border-white/5 bg-slate-800/50 flex justify-between items-center">
                                <div>
                                    <h2 className="text-2xl font-black">Email Candidate</h2>
                                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">To: {emailingApp.candidate.email}</p>
                                </div>
                                <button onClick={() => setEmailingApp(null)} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><Plus className="w-6 h-6 rotate-45" /></button>
                            </div>

                            <form onSubmit={handleSendEmail} className="p-10 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar">
                                <div className="space-y-4">
                                    <div className="space-y-1.5 flex flex-col">
                                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Subject</label>
                                        <input required placeholder="e.g. Update on your application" className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-white" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} />
                                    </div>
                                    <div className="space-y-1.5 flex flex-col">
                                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Message</label>
                                        <textarea required rows="6" className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none text-white" value={emailBody} onChange={(e) => setEmailBody(e.target.value)} placeholder="Type your message here..."></textarea>
                                    </div>
                                </div>

                                <div className="pt-6 flex gap-4">
                                    <button type="button" onClick={() => setEmailingApp(null)} className="flex-1 bg-slate-800 text-white font-black py-4 rounded-2xl hover:bg-slate-700 transition-all">Cancel</button>
                                    <button type="submit" disabled={sendingEmail} className="flex-[2] bg-indigo-600 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                                        {sendingEmail ? 'SENDING...' : 'SEND EMAIL'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Job Creation Modal */}
            <AnimatePresence>
                {isJobModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsJobModalOpen(false)} className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
                        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="relative bg-slate-900 border border-white/10 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
                        >
                            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-slate-800/50">
                                <h2 className="text-xl font-bold flex items-center gap-2"><Plus className="w-5 h-5 text-indigo-500" /> Create Intelligence Opening</h2>
                                <button onClick={() => setIsJobModalOpen(false)} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><Plus className="w-5 h-5 rotate-45" /></button>
                            </div>
                            <form onSubmit={handleCreateJob} className="p-8 space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5 flex flex-col">
                                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Job Title</label>
                                        <input required placeholder="e.g. Senior Java Engineer" className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" value={newJobData.title} onChange={(e) => setNewJobData({ ...newJobData, title: e.target.value })} />
                                    </div>
                                    <div className="space-y-1.5 flex flex-col">
                                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company</label>
                                        <input required placeholder="TalentTrack Inc." className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" value={newJobData.company} onChange={(e) => setNewJobData({ ...newJobData, company: e.target.value })} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5 flex flex-col">
                                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Location</label>
                                        <input required placeholder="Remote / New York" className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" value={newJobData.location} onChange={(e) => setNewJobData({ ...newJobData, location: e.target.value })} />
                                    </div>
                                    <div className="space-y-1.5 flex flex-col">
                                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Salary</label>
                                        <input placeholder="$100k - $150k" className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" value={newJobData.salary} onChange={(e) => setNewJobData({ ...newJobData, salary: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-1.5 flex flex-col">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Required Skills (Comma separated)</label>
                                    <input required placeholder="Java, Spring Boot, React, SQL" className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" value={newJobData.requiredSkills} onChange={(e) => setNewJobData({ ...newJobData, requiredSkills: e.target.value })} />
                                </div>
                                <div className="space-y-1.5 flex flex-col">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</label>
                                    <textarea required rows="4" className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none" value={newJobData.description} onChange={(e) => setNewJobData({ ...newJobData, description: e.target.value })} />
                                </div>
                                <div className="pt-6 flex gap-4">
                                    <button type="button" onClick={() => setIsJobModalOpen(false)} className="flex-1 bg-slate-800 text-white font-black py-4 rounded-2xl">Cancel</button>
                                    <button type="submit" disabled={submitting} className="flex-[2] bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">{submitting ? 'DEPLOYING...' : 'PUBLICIZE OPENING'}</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const ScoreBadge = ({ label, value, color }) => {
    const colors = {
        indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
        purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
    };
    return (
        <div className={`p-3 rounded-2xl border ${colors[color]} flex flex-col items-center`}>
            <span className="text-[10px] font-bold opacity-60 uppercase">{label}</span>
            <span className="text-lg font-black">{value}%</span>
        </div>
    )
};

export default RecruiterDashboard;
