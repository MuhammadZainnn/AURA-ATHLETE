import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  sendPasswordResetEmail, 
  sendEmailVerification,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile, Badge } from '../types';
import { INITIAL_USER_PROFILE } from '../data';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userProfile: UserProfile | null;
  guestMode: boolean;
  onboardingCompleted: boolean;
  signUp: (email: string, password: string) => Promise<User>;
  signIn: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  sendVerification: () => Promise<void>;
  reloadUser: () => Promise<void>;
  updateProfileData: (updated: Partial<UserProfile>) => Promise<void>;
  setGuestUser: (profile?: UserProfile) => void;
  completeOnboarding: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [guestMode, setGuestMode] = useState<boolean>(false);
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(false);

  // Check if onboarding was completed previously
  useEffect(() => {
    const obVal = localStorage.getItem('aura_onboarding_completed');
    if (obVal === 'true') {
      setOnboardingCompleted(true);
    }
    
    const savedGuest = localStorage.getItem('aura_guest_mode');
    if (savedGuest === 'true') {
      setGuestMode(true);
      const guestProfile = localStorage.getItem('aura_guest_profile');
      if (guestProfile) {
        setUserProfile(JSON.parse(guestProfile));
      } else {
        setUserProfile(INITIAL_USER_PROFILE);
      }
    }
  }, []);

  useEffect(() => {
    // Unsubscribe from Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        setUser(currentUser);
        setGuestMode(false);
        localStorage.removeItem('aura_guest_mode');

        // Setup real-time listener or get document
        const userDocRef = doc(db, 'users', currentUser.uid);
        try {
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            setUserProfile(docSnap.data() as UserProfile);
          } else {
            // Profile doesn't exist yet, wait for onboarding/registration to complete it.
            // But we can create a default one for safety if they just signed up without questionnaires
            const defaultProfile: UserProfile = {
              ...INITIAL_USER_PROFILE,
              name: currentUser.displayName || currentUser.email?.split('@')[0] || "Athlete"
            };
            await setDoc(userDocRef, defaultProfile);
            setUserProfile(defaultProfile);
          }
        } catch (err) {
          console.error("Firestore loading error:", err);
          // Try local storage recovery in case permissions prevent direct load or setup is fresh
          const savedProfile = localStorage.getItem('aura_profile');
          if (savedProfile) {
            setUserProfile(JSON.parse(savedProfile));
          } else {
            setUserProfile(INITIAL_USER_PROFILE);
          }
        }
      } else {
        setUser(null);
        if (!guestMode) {
          setUserProfile(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [guestMode]);

  const signUp = async (email: string, password: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      return cred.user;
    } catch (error) {
      console.error("Auth sign up failed:", error);
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return cred.user;
    } catch (error) {
      console.error("Auth sign in failed:", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setUserProfile(null);
      setGuestMode(false);
      localStorage.removeItem('aura_guest_mode');
      localStorage.removeItem('aura_guest_profile');
    } catch (error) {
      console.error("Auth sign out failed:", error);
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error("Auth reset password failed:", error);
      throw error;
    }
  };

  const sendVerification = async () => {
    if (auth.currentUser) {
      try {
        await sendEmailVerification(auth.currentUser);
      } catch (error) {
        console.error("Auth verification failed:", error);
        throw error;
      }
    }
  };

  const reloadUser = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser({ ...auth.currentUser });
    }
  };

  const updateProfileData = async (updated: Partial<UserProfile>) => {
    if (guestMode) {
      setUserProfile(prev => {
        if (!prev) return null;
        const next = { ...prev, ...updated };
        localStorage.setItem('aura_guest_profile', JSON.stringify(next));
        return next;
      });
    } else if (user) {
      const userDocRef = doc(db, 'users', user.uid);
      try {
        await updateDoc(userDocRef, updated);
        setUserProfile(prev => {
          if (!prev) return null;
          return { ...prev, ...updated };
        });
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
        } catch (jsonErr) {
          // If update fails (e.g. if the doc doesn't exist yet but user is registered)
          // we attempt setDoc with merge instead
          try {
            await setDoc(userDocRef, updated, { merge: true });
            setUserProfile(prev => {
              if (!prev) return null;
              return { ...prev, ...updated };
            });
          } catch (retryErr) {
            handleFirestoreError(retryErr, OperationType.WRITE, `users/${user.uid}`);
          }
        }
      }
    }
  };

  const setGuestUser = (profile?: UserProfile) => {
    setGuestMode(true);
    localStorage.setItem('aura_guest_mode', 'true');
    const targetProfile = profile || INITIAL_USER_PROFILE;
    setUserProfile(targetProfile);
    localStorage.setItem('aura_guest_profile', JSON.stringify(targetProfile));
  };

  const completeOnboarding = () => {
    setOnboardingCompleted(true);
    localStorage.setItem('aura_onboarding_completed', 'true');
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      userProfile,
      guestMode,
      onboardingCompleted,
      signUp,
      signIn,
      signOut,
      resetPassword,
      sendVerification,
      reloadUser,
      updateProfileData,
      setGuestUser,
      completeOnboarding
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
