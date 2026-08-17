import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import api from '../services/api';


// ========================================
// Auth Context
// ========================================

const AuthContext =
  createContext(null);


// ========================================
// Auth Provider
// ========================================

export const AuthProvider = ({
  children,
}) => {

  // ======================================
  // User State
  // ======================================

  const [user, setUser] = useState(() => {
    try {
      const savedUser =
        localStorage.getItem('user');

      return savedUser
        ? JSON.parse(savedUser)
        : null;

    } catch (error) {
      console.error(
        'Invalid saved user:',
        error
      );

      return null;
    }
  });


  // ======================================
  // Loading State
  // ======================================

  const [isLoading, setIsLoading] =
    useState(() => {
      return Boolean(
        localStorage.getItem('token')
      );
    });


  // ======================================
  // Save User
  // ======================================

  const saveUser = useCallback(
    (profile) => {
      if (!profile) {
        return;
      }

      setUser(profile);

      localStorage.setItem(
        'user',
        JSON.stringify(profile)
      );
    },
    []
  );


  // ======================================
  // Clear Authentication
  // ======================================

  const clearAuth = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
  }, []);


  // ======================================
  // Refresh Profile
  // ======================================

  const refreshProfile =
    useCallback(async () => {

      const token =
        localStorage.getItem('token');

      // No token
      if (!token) {
        setUser(null);
        setIsLoading(false);

        return null;
      }

      try {

        const { data } =
          await api.get(
            '/user/profile'
          );

        const profile =
          data?.user;

        if (!profile) {
          throw new Error(
            'Profile data missing'
          );
        }

        saveUser(profile);

        return profile;

      } catch (error) {

        console.error(
          'Failed to load profile:',
          error
        );

        clearAuth();

        return null;

      } finally {

        setIsLoading(false);

      }

    }, [
      clearAuth,
      saveUser,
    ]);


  // ======================================
  // Check Authentication On App Start
  // ======================================

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);


  // ======================================
  // Login
  // ======================================

  const login = useCallback(
    (token, profile) => {

      if (!token) {
        console.error(
          'Login failed: token missing'
        );

        return;
      }

      // Save JWT
      localStorage.setItem(
        'token',
        token
      );

      // Save user
      if (profile) {
        saveUser(profile);
      }

      setIsLoading(false);

    },
    [saveUser]
  );


  // ======================================
  // Logout
  // ======================================

  const logout = useCallback(() => {

    clearAuth();

    setIsLoading(false);

  }, [clearAuth]);


  // ======================================
  // Context Value
  // ======================================

  const value = {
    user,
    isLoading,

    login,
    logout,

    refreshProfile,
  };


  // ======================================
  // Provider
  // ======================================

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
};


// ========================================
// useAuth Hook
// ========================================

export const useAuth = () => {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
};