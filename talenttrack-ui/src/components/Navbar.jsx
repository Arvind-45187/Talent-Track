import { LogOut, User, Briefcase, Users, LayoutDashboard } from 'lucide-react';

const Navbar = ({ user, onLogout }) => {
    return (
        <nav className="bg-slate-800/50 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
            <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-500 p-2 rounded-lg">
                        <Briefcase className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                        TalentTrack
                    </span>
                </div>

                <div className="flex items-center gap-8">
                    <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
                        <a href="/" className="hover:text-indigo-400 flex items-center gap-2 transition-colors">
                            <LayoutDashboard className="w-4 h-4" /> Dashboard
                        </a>
                        <a href="/candidates" className="hover:text-indigo-400 flex items-center gap-2 transition-colors">
                            <Users className="w-4 h-4" /> Candidates
                        </a>
                    </div>

                    <div className="flex items-center gap-4 border-l border-white/10 pl-8">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-indigo-400 font-bold">
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-semibold">{user.username}</p>
                                <p className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 uppercase tracking-wider">
                                    {user.role.replace('ROLE_', '')}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onLogout}
                            className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
