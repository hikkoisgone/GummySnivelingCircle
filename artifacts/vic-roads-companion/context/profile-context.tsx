import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ProfileData = {
  fullName: string;
  firstName: string;
  addressLine1: string;
  addressLine2: string;
  dateOfBirth: string;
  licenceNumber: string;
  licenceType: string;
  licenceIssueDate: string;
  licenceExpiryDate: string;
  demeritPoints: string;
  demeritLimit: string;
  photoUri: string;
  signatureUri: string;
};

export const SHAREABLE_PROFILE_FIELDS = [
  { key: 'fullName', label: 'Full name' },
  { key: 'dateOfBirth', label: 'Date of birth' },
  { key: 'address', label: 'Address' },
  { key: 'licenceNumber', label: 'Licence number' },
  { key: 'licenceType', label: 'Licence type' },
  { key: 'licenceIssueDate', label: 'Issue date' },
  { key: 'licenceExpiryDate', label: 'Expiry date' },
  { key: 'demeritPoints', label: 'Demerit points' },
  { key: 'demeritLimit', label: 'Demerit point limit' },
] as const;

export type ShareFieldKey = (typeof SHAREABLE_PROFILE_FIELDS)[number]['key'];

const defaultProfile: ProfileData = {
  fullName: 'John Doe',
  firstName: 'John',
  addressLine1: 'G10/2 Bailey Crescent',
  addressLine2: 'Oak Park, Vic 3046',
  dateOfBirth: '27/01/2008',
  licenceNumber: '44713509',
  licenceType: 'Car probationary permit',
  licenceIssueDate: '30/01/2026',
  licenceExpiryDate: '30/07/2027',
  demeritPoints: '0',
  demeritLimit: '5',
  photoUri: '',
  signatureUri: '',
};

type ProfileContextValue = {
  profile: ProfileData;
  selectedShareFields: ShareFieldKey[];
  ready: boolean;
  updateProfile: (key: keyof ProfileData, value: string) => void;
  setSelectedShareFields: (fields: ShareFieldKey[]) => void;
  resetProfile: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);
const STORAGE_KEY = '@vic-roads-companion/profile';
const SHARE_FIELDS_STORAGE_KEY = '@vic-roads-companion/share-fields';

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [selectedShareFields, setSelectedShareFieldsState] = useState<ShareFieldKey[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY),
      AsyncStorage.getItem(SHARE_FIELDS_STORAGE_KEY),
    ])
      .then(([storedProfile, storedShareFields]) => {
        if (storedProfile) {
          const savedProfile = JSON.parse(storedProfile) as Partial<ProfileData>;
          const isPreviousBuiltInProfile =
            savedProfile.fullName === 'Kyryl Iakovenko Pantovic' &&
            savedProfile.firstName === 'Kyryl';
          const nextProfile = {
            ...defaultProfile,
            ...savedProfile,
            ...(isPreviousBuiltInProfile
              ? { fullName: defaultProfile.fullName, firstName: defaultProfile.firstName }
              : {}),
          };

          setProfile(nextProfile);
          if (isPreviousBuiltInProfile) {
            AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile)).catch(() => undefined);
          }
        }

        if (storedShareFields) {
          const parsedFields: unknown = JSON.parse(storedShareFields);
          if (Array.isArray(parsedFields)) {
            const allowedFields = new Set<string>(SHAREABLE_PROFILE_FIELDS.map(({ key }) => key));
            const validFields = parsedFields.filter(
              (field): field is ShareFieldKey => typeof field === 'string' && allowedFields.has(field),
            );
            setSelectedShareFieldsState([...new Set(validFields)]);
          }
        }
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const updateProfile = (key: keyof ProfileData, value: string) => {
    setProfile((current) => {
      const next = { ...current, [key]: value };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const resetProfile = () => {
    setProfile(defaultProfile);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(defaultProfile)).catch(() => undefined);
  };

  const setSelectedShareFields = (fields: ShareFieldKey[]) => {
    const allowedFields = new Set<string>(SHAREABLE_PROFILE_FIELDS.map(({ key }) => key));
    const validFields = [...new Set(fields.filter((field) => allowedFields.has(field)))];
    setSelectedShareFieldsState(validFields);
    AsyncStorage.setItem(SHARE_FIELDS_STORAGE_KEY, JSON.stringify(validFields)).catch(() => undefined);
  };

  const value = useMemo(
    () => ({ profile, selectedShareFields, ready, updateProfile, setSelectedShareFields, resetProfile }),
    [profile, selectedShareFields, ready],
  );
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used inside ProfileProvider');
  return context;
}

export function getShareFieldValue(profile: ProfileData, field: ShareFieldKey): string {
  if (field === 'address') {
    return [profile.addressLine1, profile.addressLine2].map((part) => part.trim()).filter(Boolean).join(', ');
  }
  return profile[field];
}