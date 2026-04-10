import { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('resqai_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('resqai_token') || null);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Determine whether to add or remove dark class based on theme state
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Update data attribute for any potential legacy CSS usages as fallback, though mainly use classList for Tailwind
    document.documentElement.setAttribute('data-theme', theme);
    // Persist to localStorage with the requested key
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Network & Socket Connection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    let newSocket = null;
    if (token) {
      newSocket = io('http://localhost:5000', {
        auth: { token }
      });
      setSocket(newSocket);
      newSocket.on('connect', () => setIsSocketConnected(true));
      newSocket.on('disconnect', () => setIsSocketConnected(false));
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (newSocket) newSocket.disconnect();
    };
  }, [token]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('resqai_user', JSON.stringify(userData));
    localStorage.setItem('resqai_token', jwtToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('resqai_user');
    localStorage.removeItem('resqai_token');
    localStorage.removeItem('resqai_refresh_token'); // If used
    if (socket) socket.disconnect();
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isOnline, isSocketConnected, socket, theme, toggleTheme }}>
      {children}
    </AuthContext.Provider>
  );
};
