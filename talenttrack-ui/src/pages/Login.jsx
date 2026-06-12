import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Briefcase, Eye, EyeOff } from 'lucide-react';
import AuthService from '../services/auth.service';

const Login = ({ onLoginSuccess }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await AuthService.login(username, password);
            onLoginSuccess(user);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials. Please make sure the backend is running and your credentials are correct.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-[80vh] items-center justify-center p-4">
            <div className="bg-slate-800/50 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex max-w-4xl w-full">
                {/* Left Side: Illustration/Text */}
                <div className="hidden lg:flex flex-col justify-center p-12 bg-indigo-600 w-1/2 relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="bg-white/20 p-4 rounded-2xl w-fit mb-8 backdrop-blur-md border border-white/20">
                            <Briefcase className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
                            Scale your team <br /> with precision.
                        </h2>
                        <p className="text-indigo-100/80">
                            The modern ATS built for high-performance recruiting teams. Track, collaborate, and hire the best talent.
                        </p>
                    </div>

                    {/* Abstract background blobs */}
                    <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-[-20%] left-[-10%] w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"></div>
                </div>

                {/* Right Side: Form */}
                <div className="p-8 lg:p-12 w-full lg:w-1/2">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold mb-2">Welcome Back</h1>
                        <p className="text-slate-500 text-sm">Enter your credentials to access TalentTrack</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 p-3 rounded-lg text-red-400 text-sm">
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-400">Username</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 pl-11 pr-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                                    placeholder="Enter your username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-400">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 pl-11 pr-12 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-xs sm:text-sm">
                            <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-300">
                                <input type="checkbox" className="rounded border-white/10 bg-slate-900 text-indigo-500 w-4 h-4" />
                                Remember me
                            </label>
                            <a href="#" className="text-indigo-400 hover:text-indigo-300 font-medium">Forgot Password?</a>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? "Signing in..." : (
                                <>
                                    <LogIn className="w-5 h-5" /> Sign In
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-slate-500">
                        Don't have an account? <button onClick={() => navigate('/signup')} className="text-indigo-400 hover:text-indigo-300 font-medium">Sign up for free</button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
