import { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('resqai_user');
    return saved ? JSON.parse(saved) : null;
  });
  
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

  const login = (role, email) => {
    const userData = { id: Date.now().toString(), role, email, name: email.split('@')[0] || 'User' };
    setUser(userData);
    localStorage.setItem('resqai_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('resqai_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isOnline, isSocketConnected, socket, theme, toggleTheme }}>
      {children}
    </AuthContext.Provider>
  );
};
