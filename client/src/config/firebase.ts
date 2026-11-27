import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider
} from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAZeuES1GbxUuNjmsnXKa7EbZ-9MGhUmS4',
  authDomain: 'myfirebaseauthapp-4e73b.firebaseapp.com',
  databaseURL: 'https://myfirebaseauthapp-4e73b.firebaseio.com',
  projectId: 'myfirebaseauthapp-4e73b',
  storageBucket: 'myfirebaseauthapp-4e73b.firebasestorage.app',
  messagingSenderId: '604394584148',
  appId: '1:604394584148:web:4245327efbad447061d5c1',
  measurementId: 'G-2RY4BM339H'
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const facebookProvider = new FacebookAuthProvider();

export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then(supported => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics errors in restricted browser environments
    });
}
