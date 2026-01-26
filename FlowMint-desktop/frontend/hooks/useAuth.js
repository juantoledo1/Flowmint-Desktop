import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      // In Electron, we check authentication status with the main process
      const currentUser = await window.api.authAPI.getCurrentUser();
      if (currentUser && currentUser.user_id) { // Assuming user_id indicates a logged-in user
        setUser(currentUser);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    };

    checkAuth();

    // No need for storage event listener as authentication is handled via IPC
  }, []);

  const login = async (credentials) => {
    try {
      const loggedInUser = await window.api.authAPI.login(credentials);
      if (loggedInUser && loggedInUser.user_id) {
        setUser(loggedInUser);
        setIsAuthenticated(true);
        return loggedInUser;
      }
      return null;
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  };

  const logout = async () => {
    await window.api.authAPI.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  return {
    isAuthenticated,
    user,
    login,
    logout
  };
};