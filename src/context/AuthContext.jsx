import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase/config";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserRole(data.role);
            setUserData(data);
          } else {
            // This shouldn't happen after signup, but fallback
            setUserRole("student");
            setUserData({ role: "student" });
          }
        } catch (error) {
          console.error("Error fetching user doc:", error);
          setUserRole("student");
          setUserData({ role: "student" });
        }
      } else {
        setUserRole(null);
        setUserData(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);

  const signup = async (email, password, role, extraData = {}) => {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);
    const userData = { email, role, ...extraData };
    await setDoc(doc(db, "users", userCred.user.uid), userData);
    // Immediately set the role in state to avoid waiting for the listener
    setUserRole(role);
    setUserData(userData);
    return userCred;
  };

  const logout = () => signOut(auth);

  const value = { currentUser, userRole, userData, login, signup, logout, loading };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
