import { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const defaultAuthContext = {
  user: null,
  token: '',
  login: () => {},
  logout: () => {},
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  isSocketConnected: false,
  socket: null,
  theme: 'dark',
  toggleTheme: () => {},
};

const AuthContext = createContext(defaultAuthContext);

export const useAuth = () => useContext(AuthContext) || defaultAuthContext;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('resqai_user');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        ...parsed,
        role: parsed.role || 'victim',
        name: parsed.name || parsed.email || 'User',
      };
    } catch {
      localStorage.removeItem('resqai_user');
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('resqai_token') || '');
  
  const [theme, setTheme] = useState(() => localStorage.getItem('resqai_theme') || 'dark');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('resqai_theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);
    newSocket.on('connect', () => setIsSocketConnected(true));
    newSocket.on('disconnect', () => setIsSocketConnected(false));

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      newSocket.disconnect();
    };
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken || '');
    localStorage.setItem('resqai_user', JSON.stringify(userData));
    if (authToken) {
      localStorage.setItem('resqai_token', authToken);
    }
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('resqai_user');
    localStorage.removeItem('resqai_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isOnline, isSocketConnected, socket, theme, toggleTheme }}>
      {children}
    </AuthContext.Provider>
  );
};
