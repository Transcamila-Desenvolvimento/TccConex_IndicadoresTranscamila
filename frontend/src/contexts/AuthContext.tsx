import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '../types/domain';
import { apiService, SESSION_EXPIRED_EVENT } from '../services/apiService';
import { endpointDoNavegador } from '../services/webPush';
import { ACTIVE_ENVIRONMENTS, environmentRequiresFilial, normalizeEnvironment } from '../constants/environments';
import { branchesForModule } from '../constants/filiais';
import { AUTH_PROFILE_QUERY_KEY, useAuthProfile, useLogin } from '../hooks/useAuthProfile';
import {
  clearSessionContext,
  getSessionEnvironment,
  getSessionFilial,
  setSessionContext,
  setSessionEnvironment,
} from '../services/sessionContext';

const activeEnvSet = new Set<string>(ACTIVE_ENVIRONMENTS);

interface AuthContextType {
  user: User | null;
  selectedEnvironment: string | null;
  selectedFilial: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<User | null>;
  logout: () => void;
  selectEnvironmentAndFilial: (env: string, filial: string) => void;
  clearEnvironment: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [sessionActive, setSessionActive] = useState(() => !!apiService.getToken());
  const [selectedEnvironment, setSelectedEnvironment] = useState<string | null>(null);
  const [selectedFilial, setSelectedFilial] = useState<string | null>(null);

  const { data: user = null, isLoading: profileLoading } = useAuthProfile(sessionActive);
  const isLoading = sessionActive ? profileLoading : false;
  const loginMutation = useLogin();

  useEffect(() => {
    const rawEnv = getSessionEnvironment();
    const savedEnv = rawEnv ? normalizeEnvironment(rawEnv) : null;
    const savedFilial = getSessionFilial();
    if (savedEnv && activeEnvSet.has(savedEnv)) {
      if (rawEnv !== savedEnv) setSessionEnvironment(savedEnv);
      // Sessões antigas do SGQ (quando era global) ficam sem filial e a API passa a responder 403.
      if (environmentRequiresFilial(savedEnv)) {
        const allowed = branchesForModule(savedEnv);
        if (!savedFilial || !allowed.includes(savedFilial)) {
          clearSessionContext();
          return;
        }
      }
      setSelectedEnvironment(savedEnv);
      if (savedFilial) setSelectedFilial(savedFilial);
    } else if (savedEnv) {
      clearSessionContext();
    }
  }, []);

  // Sessão revogada no servidor (logout noutro cliente / novo login) → limpa o estado local.
  useEffect(() => {
    const onExpired = () => {
      setSessionActive(false);
      queryClient.setQueryData(AUTH_PROFILE_QUERY_KEY, null);
      queryClient.removeQueries({ queryKey: ['camilo'] });
      setSelectedEnvironment(null);
      setSelectedFilial(null);
      clearSessionContext();
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [queryClient]);

  // Profile nulo sem token (sessão caiu no getProfile) → encerra flag de sessão.
  useEffect(() => {
    if (sessionActive && !profileLoading && !user && !apiService.getToken()) {
      setSessionActive(false);
      clearSessionContext();
    }
  }, [sessionActive, profileLoading, user]);

  const login = async (username: string, password: string): Promise<User | null> => {
    try {
      const authenticatedUser = await loginMutation.mutateAsync({ username, password });
      if (authenticatedUser) {
        setSessionActive(true);
        queryClient.setQueryData(AUTH_PROFILE_QUERY_KEY, authenticatedUser);
        return authenticatedUser;
      }
    } catch (err) {
      console.error('Login error:', err);
      if (err instanceof Error && err.message === 'SERVER_OFFLINE') throw err;
    }
    return null;
  };

  const logout = () => {
    void (async () => {
      try {
        await desvincularPushDoUsuario();
      } catch {
        // push opcional
      }
      await apiService.logout();
      encerrarSessao();
    })();
  };

  // A inscrição do navegador continua; no próximo login ela é vinculada ao novo usuário.
  const desvincularPushDoUsuario = async () => {
    try {
      const endpoint = await endpointDoNavegador();
      if (endpoint) await apiService.cancelarPushNotificacoes(endpoint);
    } catch {
      // Sem rede/sessão expirada: o servidor já descarta inscrições inválidas.
    }
  };

  const encerrarSessao = () => {
    // Token já limpo em apiService.logout(); garante estado mesmo se só clearToken rodou.
    apiService.clearToken();
    setSessionActive(false);
    queryClient.setQueryData(AUTH_PROFILE_QUERY_KEY, null);
    queryClient.removeQueries({ queryKey: ['camilo'] });
    setSelectedEnvironment(null);
    setSelectedFilial(null);
    clearSessionContext();
  };

  const selectEnvironmentAndFilial = (env: string, filial: string) => {
    if (!activeEnvSet.has(env)) return;
    setSelectedEnvironment(env);
    setSelectedFilial(filial);
    setSessionContext(env, filial);
  };

  const clearEnvironment = () => {
    setSelectedEnvironment(null);
    setSelectedFilial(null);
    clearSessionContext();
  };

  return (
    <AuthContext.Provider value={{
      user,
      selectedEnvironment,
      selectedFilial,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      selectEnvironmentAndFilial,
      clearEnvironment
    }}>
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
