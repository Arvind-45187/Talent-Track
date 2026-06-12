import api from './api';

const login = async (username, password) => {
    const response = await api.post('/auth/signin', { username, password });
    if (response.data.token) {
        localStorage.setItem('user', JSON.stringify(response.data));
        localStorage.setItem('token', response.data.token);
    }
    return response.data;
};

const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
};

const register = (username, email, password, role) => {
    return api.post('/auth/signup', { username, email, password, role });
};

const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem('user'));
};

const AuthService = {
    login,
    logout,
    register,
    getCurrentUser,
};

export default AuthService;
