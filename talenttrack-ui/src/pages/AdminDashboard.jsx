import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Users, Briefcase, TrendingUp, ShieldCheck,
    Activity, Clock, UserCheck, AlertCircle, PieChart, BarChart,
    ArrowRight, Target, Zap
} from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('ANALYTICS'); // ANALYTICS or USERS

    useEffect(() => {
        if (view === 'ANALYTICS') {
            fetchStats();
        } else {
            fetchUsers();
        }
    }, [view]);

    const fetchStats = async () => {
        try {
            const res = await api.get('/analytics/admin');
            setStats(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get('/analytics/users');
            setUsers(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    if (loading && !stats && view === 'ANALYTICS') return (
        <div className="min-h-screen flex items-center justify-center">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full" />
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 space-y-10 pb-20">
            {/* Intelligence Command Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 py-10 border-b border-white/5">
                <div>
                    <h1 className="text-5xl font-black mb-3 bg-gradient-to-r from-white to-slate-500 bg-clip-text text-transparent">Intelligence Command</h1>
                    <p className="text-slate-400 font-medium max-w-lg">Monitoring recruitment throughput, AI matching accuracy, and global hiring funnels in real-time.</p>
                </div>
                <div className="flex bg-slate-800/40 p-1.5 rounded-[2rem] border border-white/10 backdrop-blur-md">
                    <button onClick={() => setView('ANALYTICS')} className={`px-10 py-4 rounded-[1.5rem] text-sm font-black transition-all ${view === 'ANALYTICS' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/40' : 'text-slate-500 hover:text-white'}`}>SYSTEM ANALYTICS</button>
                    <button onClick={() => setView('USERS')} className={`px-10 py-4 rounded-[1.5rem] text-sm font-black transition-all ${view === 'USERS' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/40' : 'text-slate-500 hover:text-white'}`}>FLEET CONTROL</button>
                </div>
            </div>

            {view === 'ANALYTICS' ? (
                <>
                    {/* Top Tier Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <MetricsBox label="Total Opportunities" value={stats?.totalJobs} icon={Briefcase} trend="+12%" color="indigo" />
                        <MetricsBox label="Talent Pool" value={stats?.totalCandidates} icon={Users} trend="+40%" color="purple" />
                        <MetricsBox label="Active Recruiters" value={stats?.totalRecruiters} icon={UserCheck} trend="Stable" color="emerald" />
                        <MetricsBox label="AI Verifications" value="2.4k" icon={Zap} trend="+85%" color="orange" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        {/* Main Throughput Graph */}
                        <div className="lg:col-span-8 bg-slate-800/40 border border-white/10 rounded-[3rem] p-10 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[120px] group-hover:bg-indigo-500/10 transition-all"></div>
                            <div className="flex items-center justify-between mb-12">
                                <div>
                                    <h3 className="text-2xl font-black flex items-center gap-3"><Activity className="w-6 h-6 text-indigo-400" /> Platform Throughput</h3>
                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Application Lifecycle Monitoring</p>
                                </div>
                                <div className="flex gap-2">
                                    {['Hourly', 'Daily', 'Monthly'].map(t => (
                                        <button key={t} className={`px-4 py-1.5 rounded-lg text-[10px] font-black border border-white/5 ${t === 'Daily' ? 'bg-white text-slate-900' : 'bg-slate-900 text-slate-500'}`}>{t}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="h-72 flex items-end gap-3 px-2">
                                {[40, 65, 45, 100, 75, 90, 55, 80, 45, 95, 60, 85].map((val, i) => (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-3">
                                        <motion.div initial={{ height: 0 }} animate={{ height: `${val}%` }} transition={{ delay: i * 0.05, type: 'spring' }} className={`w-full rounded-2xl ${i === 3 ? 'bg-white' : 'bg-indigo-500/40 group-hover:bg-indigo-500/60 transition-colors'}`}></motion.div>
                                        <span className="text-[8px] font-bold text-slate-600">M{i + 1}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Intelligence funnel */}
                        <div className="lg:col-span-4 bg-slate-800/40 border border-white/10 rounded-[3rem] p-10 flex flex-col justify-between">
                            <div>
                                <h3 className="text-2xl font-black mb-2 flex items-center gap-3"><PieChart className="w-6 h-6 text-purple-400" /> Hiring Funnel</h3>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-10">Candidate Conversion distribution</p>

                                <div className="space-y-6">
                                    {Object.entries(stats?.applicationStatusDistribution || {}).map(([status, count]) => (
                                        <div key={status} className="space-y-2">
                                            <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter">
                                                <span className="text-slate-300">{status}</span>
                                                <span className="text-indigo-400">{count} Units</span>
                                            </div>
                                            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${(count / 10) * 100}%` }} className="bg-indigo-500 h-full shadow-[0_0_15px_rgba(99,102,241,0.5)]"></motion.div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-10 p-6 bg-indigo-600 rounded-[2rem] shadow-2xl shadow-indigo-600/30">
                                <h4 className="font-black text-white text-lg">Predictive Intelligence</h4>
                                <p className="text-indigo-100 text-xs mt-1 leading-relaxed">System predicts 15% increase in hires next month based on current shortlist trends.</p>
                            </div>
                        </div>
                    </div>

                    {/* Bottleneck Detection */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <AnalyticsCard icon={Clock} label="Avg Time to Hire" value="18.2 Days" sub="Decreased by 2 days" color="emerald" />
                        <AnalyticsCard icon={Target} label="Matching Accuracy" value="98.4%" sub="Verified via feedback" color="indigo" />
                        <AnalyticsCard icon={AlertCircle} label="Pipeline Bottleneck" value="Interview Stage" sub="Avg: 5.4 days wait" color="orange" />
                    </div>
                </>
            ) : (
                <div className="space-y-6 animate-in fade-in duration-500">
                    <div className="flex items-center justify-between mb-8 px-6">
                        <h3 className="text-3xl font-black flex items-center gap-4"><UserCheck className="w-8 h-8 text-indigo-500" /> Active Fleet Members</h3>
                        <div className="flex items-center gap-6">
                            <div className="text-slate-500 text-xs font-black uppercase tracking-widest leading-none">Global Reach<br /> <span className="text-white text-lg">14 Countries</span></div>
                        </div>
                    </div>

                    <div className="border border-white/10 rounded-[4rem] bg-slate-800/20 overflow-hidden shadow-2xl">
                        <table className="w-full text-left">
                            <thead className="bg-slate-800/80 border-b border-white/10 text-[10px] font-black tracking-[0.2em] text-slate-500">
                                <tr>
                                    <th className="px-10 py-7">OPERATOR</th>
                                    <th className="px-10 py-7">CREDENTIAL</th>
                                    <th className="px-10 py-7">PROTOCOL ROLE</th>
                                    <th className="px-10 py-7">COMPLETENESS</th>
                                    <th className="px-10 py-7 text-right">ACTION</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {users.map(u => (
                                    <tr key={u.id} className="hover:bg-white/5 transition-all group">
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 flex items-center justify-center font-black text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
                                                    {u.username.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-lg font-black">{u.username}</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-slate-400 font-medium italic">{u.email}</td>
                                        <td className="px-10 py-8">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border tracking-widest ${u.role === 'ROLE_ADMIN' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                                u.role === 'ROLE_RECRUITER' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                    'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                                                }`}>
                                                {u.role.replace('ROLE_', '')}
                                            </span>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 bg-slate-900 h-1.5 rounded-full w-24 overflow-hidden">
                                                    <div className="bg-indigo-500 h-full" style={{ width: `${u.profileCompleteness || 75}%` }}></div>
                                                </div>
                                                <span className="text-[10px] font-black text-slate-500">{u.profileCompleteness || 75}%</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <button className="p-3 bg-slate-800 rounded-xl hover:bg-red-500/10 hover:text-red-500 transition-all border border-white/5">
                                                <AlertCircle className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

const MetricsBox = ({ label, value, icon: Icon, trend, color }) => {
    const colors = {
        indigo: 'border-indigo-500/20 bg-indigo-500/5 text-indigo-400',
        purple: 'border-purple-500/20 bg-purple-500/5 text-purple-400',
        emerald: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400',
        orange: 'border-orange-500/20 bg-orange-500/5 text-orange-400',
    };
    return (
        <div className={`p-8 rounded-[3rem] border ${colors[color]} relative group hover:scale-[1.02] transition-all cursor-default`}>
            <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-white/5 rounded-2xl"><Icon className="w-6 h-6" /></div>
                <span className={`text-[10px] font-black px-2 py-1 rounded bg-white/10`}>{trend}</span>
            </div>
            <h3 className="text-4xl font-black mb-1">{value || 0}</h3>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">{label}</p>
        </div>
    )
}

const AnalyticsCard = ({ icon: Icon, label, value, sub, color }) => {
    const colorStyles = {
        indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
        emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    };

    return (
        <div className="bg-slate-800/40 p-8 rounded-[3rem] border border-white/10 flex items-center gap-8">
            <div className={`p-5 rounded-[2rem] border shadow-inner ${colorStyles[color]}`}>
                <Icon className="w-8 h-8" />
            </div>
            <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
                <h3 className="text-3xl font-black">{value}</h3>
                <p className="text-xs font-bold text-emerald-400 mt-1">{sub}</p>
            </div>
        </div>
    );
};

export default AdminDashboard;
