import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { SEED_USERS } from '../data/seedData';

interface AuthContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchUser: (userId: string) => void;
  allUsers: User[];
  hasRole: (roles: Role[]) => boolean;
  canManageTenant: boolean;
  canCreateProject: boolean;
  canEditTask: boolean;
  canManageUsers: boolean;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_USER_KEY = 'omni_saas_current_user_id_v3';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const saved = localStorage.getItem(AUTH_USER_KEY);
    return saved || 'user-superadmin';
  });

  const currentUser = SEED_USERS.find(u => u.id === currentUserId) || SEED_USERS[0];


  useEffect(() => {
    localStorage.setItem(AUTH_USER_KEY, currentUserId);
  }, [currentUserId]);

  const switchUser = (userId: string) => {
    const found = SEED_USERS.find(u => u.id === userId);
    if (found) {
      setCurrentUserId(found.id);
    }
  };

  const hasRole = (roles: Role[]): boolean => {
    if (currentUser.role === 'SUPER_ADMIN') return true;
    return roles.includes(currentUser.role);
  };

  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const canManageTenant = isSuperAdmin || currentUser.role === 'ORG_ADMIN';
  const canCreateProject = isSuperAdmin || currentUser.role === 'ORG_ADMIN' || currentUser.role === 'PROJECT_MANAGER';
  const canEditTask = isSuperAdmin || currentUser.role !== 'VIEWER';
  const canManageUsers = isSuperAdmin || currentUser.role === 'ORG_ADMIN';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser: (u: User) => setCurrentUserId(u.id),
        switchUser,
        allUsers: SEED_USERS,
        hasRole,
        canManageTenant,
        canCreateProject,
        canEditTask,
        canManageUsers,
        isSuperAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
