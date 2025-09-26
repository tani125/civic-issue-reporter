"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language, TranslationKey, getCurrentLanguage, getTranslation } from '@/lib/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  availableLanguages: { code: Language; name: string; nativeName: string }[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const availableLanguages = [
  { code: 'en' as Language, name: 'English', nativeName: 'English' },
  { code: 'hi' as Language, name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'bn' as Language, name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'te' as Language, name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'mr' as Language, name: 'Marathi', nativeName: 'मराठी' },
  { code: 'ta' as Language, name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'ur' as Language, name: 'Urdu', nativeName: 'اردو' },
  { code: 'gu' as Language, name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'kn' as Language, name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml' as Language, name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'pa' as Language, name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'or' as Language, name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
  { code: 'as' as Language, name: 'Assamese', nativeName: 'অসমীয়া' },
  { code: 'sd' as Language, name: 'Sindhi', nativeName: 'سنڌي' },
  { code: 'ks' as Language, name: 'Kashmiri', nativeName: 'کٲشُر' },
  { code: 'ne' as Language, name: 'Nepali', nativeName: 'नेपाली' },
  { code: 'kok' as Language, name: 'Konkani', nativeName: 'कोंकणी' },
  { code: 'mai' as Language, name: 'Maithili', nativeName: 'मैथिली' },
  { code: 'sa' as Language, name: 'Sanskrit', nativeName: 'संस्कृतम्' },
  { code: 'sat' as Language, name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ' },
  { code: 'doi' as Language, name: 'Dogri', nativeName: 'डोगरी' },
  { code: 'mni' as Language, name: 'Manipuri', nativeName: 'মৈতৈলোন্' },
];

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    // Initialize language from localStorage or browser preference
    const savedLanguage = getCurrentLanguage();
    setLanguageState(savedLanguage);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferred-language', lang);
    }
  };

  const t = (key: TranslationKey): string => {
    return getTranslation(language, key);
  };

  const value = {
    language,
    setLanguage,
    t,
    availableLanguages
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}