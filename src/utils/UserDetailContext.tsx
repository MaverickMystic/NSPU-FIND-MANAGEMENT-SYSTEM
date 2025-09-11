import React, { createContext, useContext, useEffect, useState } from "react";
import { useUser } from "../hooks/useUser";

type UserType = {
  id:string|null,
  name: string | null;
  email: string | null;
  role: string | null;
  department: string | null;
  phone: string | null;
  university: string | null;
  avatar_url: string | null;
};


const CurrentUserContext = createContext<UserType | undefined>(undefined);

export const CurrentUserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserType>({
    id:null,
    name: null,
    email: null,
    role: null,
    department: null,
    phone: null,
    university: null,
    avatar_url: null,
  });

  const { isLoading, data } = useUser();

  useEffect(() => {
    if (!isLoading && data) {
      setUser({
        id:data.id??null,
        name: data.name ?? null,
        email: data.email ?? null,
        role: data.role ?? null,
        department: data.department_id ?? null,
        phone: data.phone ?? null,
        university: data.university ?? null,
        avatar_url: data.avatar_url ?? null,
      });
    }
  }, [isLoading, data]);

  return (
    <CurrentUserContext.Provider value={user}>
      {children}
    </CurrentUserContext.Provider>
  );
};


export const useCurrentUser = () => {
  const context = useContext(CurrentUserContext);
  if (context === undefined) {
    throw new Error("useCurrentUser must be used within a CurrentUserProvider");
  }
  return context;
};
