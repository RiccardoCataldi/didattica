import { useContext, useState, useEffect } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { AuthContext } from '@/context/AuthContext';
import { auth } from '../firebaseSetup';

export const useAuth = () => {
  const contextUser = useContext(AuthContext);
  const [user, setUser] = useState<User | null>(contextUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sign-In
  const signIn = (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  // Google Sign-In
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      return await signInWithPopup(auth, provider);
    } catch (error) {
      throw error;
    }
  };

  // Sign-Out
  const signOut = () => {
    return firebaseSignOut(auth);
  };

  // Sign-Up (Register User)
  const signUp = async (email: string, password: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const newUser = userCredential.user;
    await sendEmailVerification(newUser);
    return newUser;
  };

  // Password Reset
  const resetPassword = (email: string) => {
    return sendPasswordResetEmail(auth, email);
  };

  // Change Password
  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!user) {
      throw new Error("No authenticated user");
    }

    try {
      const credential = EmailAuthProvider.credential(
        user.email!,
        currentPassword
      );

      await reauthenticateWithCredential(user, credential);

      return updatePassword(user, newPassword);
    } catch (error) {
      throw error;
    }
  };

  return { user, loading, signIn, signOut, signUp, resetPassword, changePassword, signInWithGoogle };
};
