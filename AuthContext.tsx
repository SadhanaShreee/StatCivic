import React, { createContext, useContext, useState, useCallback } from 'react';
import { User, UserRole } from '@/types/grievance';
import { mockUsers } from '@/data/mockData';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (phone: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (phone: string, role: UserRole): Promise<boolean> => {
    // Mock login - in production, this would call an API
    // For demo, we'll find or create a user
    let foundUser = mockUsers.find(u => u.phone === phone && u.role === role);
    
    if (!foundUser) {
      // Create a mock user for citizens
      if (role === 'citizen') {
        foundUser = {
          id: `citizen-${Date.now()}`,
          name: 'Demo User',
          email: '',
          phone,
          role: 'citizen'
        };
      } else {
        // For admin, require existing account
        foundUser = mockUsers.find(u => u.role === role);
      }
    }
    
    if (foundUser) {
      setUser(foundUser);
      return true;
    }
    
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
