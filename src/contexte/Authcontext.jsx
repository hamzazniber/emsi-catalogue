import { createContext, useContext, useState } from "react";
import { verifierLogin } from "../data/users";
import { verifierConnexion } from "../services/usersSupabase";
import { avecDelai } from "../utilitaires/delai";
import { useDispatch } from "react-redux";
import { vider } from "../redux/panierSlice";

/**
 * @typedef {{ id: number, nom: string, login: string }} AuthUser
 * @typedef {{ user: AuthUser | null, login: (identifiant: string, motDePasse: string) => Promise<boolean>, logout: () => void }} AuthContextValue
 */

/** @type {import("react").Context<AuthContextValue | null>} */
const AuthContext = createContext(null);

/** @param {import("react").PropsWithChildren} props */
export function AuthProvider({ children }) {
  const dispatch = useDispatch();
  const [user, setUser] = useState(/** @type {AuthUser | null} */ (null));

  /** @param {string} identifiant @param {string} motDePasse */
  async function login(identifiant, motDePasse) {
    let trouve;
    try {
      trouve = await avecDelai(verifierConnexion(identifiant, motDePasse));
    } catch {
      trouve = verifierLogin(identifiant, motDePasse); // secours si Supabase ne répond pas
    }
    if (trouve === null) return false;
    setUser({ id: trouve.id, nom: trouve.nom, login: trouve.login });
    return true;
  }

  function logout() {
    dispatch(vider());
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexte = useContext(AuthContext);
  if (contexte === null) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider.");
  }
  return contexte;
}
