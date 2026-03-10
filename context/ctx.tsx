import { use, createContext, type PropsWithChildren, useState } from 'react';


const AuthContext = createContext<{
  signIn: () => void;
  signOut: () => void;
  session?: string | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setClasse: (classe: Classe | null) => void;
  user: User | null;
  classe: Classe | null;
  mode: boolean;
  setMode: (mode: boolean) => void;
  reload: boolean;
  setReload: (reload: boolean) => void;
}>({
  signIn: () => null,
  signOut: () => null,
  setUser: () => null,
  setClasse: () => null,
  user: null,
  classe: null,
  session: null,
  isLoading: false,
  mode: false,
  setMode: () => null,
  reload: false,
  setReload: () => null,
});
interface User {
    id: number;
    [key: string]: any;
  }

  interface Classe {
    id: string;
    nome: string;
    scuola: string;
    citta: string;
    programmate: string;
  }

// Use this hook to access the user info.
export function useSession() {
  const value = use(AuthContext);
  if (!value) {
    throw new Error('useSession must be wrapped in a <SessionProvider />');
  }

  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [classe, setClasse] = useState<Classe | null>(null);
  const [mode, setMode] = useState(false);
  const [reload, setReload] = useState(false);

  return (
    <AuthContext.Provider
      value={{
        signIn: () => {
          // Perform sign-in logic here
          setSession('xxx');
        },
        signOut: () => {
          setSession(null);
        },
        session,
        isLoading,
        setUser,
        setClasse,
        user,
        classe,
        mode,
        setMode,
        reload,
        setReload,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
