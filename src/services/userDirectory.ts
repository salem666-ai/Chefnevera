import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { PlanTier } from '../types/chef';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  normalizeEmail,
  USER_SCHEMA_LIMITS,
  validateCreateUserInput,
  type CreateUserInput,
  type UserAccountStatus,
  type UserRole,
} from '../utils/userValidation';

export interface AppUserRecord {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  planTier: PlanTier;
  status: UserAccountStatus;
  notes: string;
  uid: string;
  createdByUid: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  lastLoginAt: Date | null;
}

function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

function mapDocToRecord(
  id: string,
  data: Record<string, unknown>
): AppUserRecord {
  return {
    id,
    email: String(data.email ?? ''),
    displayName: String(data.displayName ?? ''),
    role: data.role === 'admin' ? 'admin' : 'user',
    planTier: data.planTier === 'hogar' ? 'hogar' : 'free',
    status: data.status === 'suspended' ? 'suspended' : 'active',
    notes: String(data.notes ?? ''),
    uid: String(data.uid ?? ''),
    createdByUid: String(data.createdByUid ?? ''),
    createdAt: toDateOrNull(data.createdAt),
    updatedAt: toDateOrNull(data.updatedAt),
    lastLoginAt: toDateOrNull(data.lastLoginAt),
  };
}

export function isBootstrappedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return normalizeEmail(email) === BOOTSTRAPPED_ADMIN_EMAIL;
}

export async function checkIsAdminByUid(uid: string): Promise<boolean> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAuthorizedUserByEmail(
  rawEmail: string
): Promise<AppUserRecord | null> {
  const email = normalizeEmail(rawEmail);
  const path = 'app_users';
  try {
    const q = query(
      collection(db, path),
      where('email', '==', email),
      limit(1)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return null;
    }
    const first = snapshot.docs[0];
    return mapDocToRecord(first.id, first.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordUserLogin(
  userKey: string,
  uid: string
): Promise<void> {
  const path = `app_users/${userKey}`;
  try {
    await updateDoc(doc(db, 'app_users', userKey), {
      uid,
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAuthorizedUsers(
  onUpdate: (users: AppUserRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'app_users';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records = snapshot.docs.map((d) => mapDocToRecord(d.id, d.data()));
      onUpdate(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createAuthorizedUser(
  input: CreateUserInput
): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) {
    throw new Error('Debés iniciar sesión como administrador para crear usuarios.');
  }

  const validation = validateCreateUserInput(input);
  if (!validation.valid || !validation.sanitized) {
    throw new Error(validation.error ?? 'Datos del usuario no válidos.');
  }

  const { email, docId, displayName, role, planTier, status, notes } =
    validation.sanitized;
  const path = `app_users/${docId}`;

  try {
    const ref = doc(db, 'app_users', docId);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      throw new Error(`Ya existe un usuario registrado con el correo ${email}.`);
    }

    await setDoc(ref, {
      email,
      displayName,
      role,
      planTier,
      status,
      notes,
      uid: '',
      createdByUid: currentUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith('Ya existe un usuario')
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface UpdateUserPatch {
  displayName: string;
  role: UserRole;
  planTier: PlanTier;
  status: UserAccountStatus;
  notes: string;
}

export async function updateAuthorizedUser(
  record: AppUserRecord,
  patch: UpdateUserPatch
): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) {
    throw new Error('Sesión de administrador requerida.');
  }

  const displayName = patch.displayName
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, USER_SCHEMA_LIMITS.displayNameMax);
  if (displayName.length < USER_SCHEMA_LIMITS.displayNameMin) {
    throw new Error('El nombre debe tener al menos 2 caracteres.');
  }

  const notes = patch.notes.trim().slice(0, USER_SCHEMA_LIMITS.notesMax);
  const path = `app_users/${record.id}`;

  try {
    await updateDoc(doc(db, 'app_users', record.id), {
      displayName,
      role: patch.role,
      planTier: patch.planTier,
      status: patch.status,
      notes,
      updatedAt: serverTimestamp(),
    });

    // Keep /admins/{uid} synchronized when the user already has a linked Firebase UID
    if (record.uid && record.uid.length > 0) {
      const adminDocPath = `admins/${record.uid}`;
      const adminRef = doc(db, 'admins', record.uid);
      if (patch.role === 'admin' && patch.status === 'active') {
        try {
          const existingAdmin = await getDoc(adminRef);
          if (!existingAdmin.exists()) {
            await setDoc(adminRef, {
              uid: record.uid,
              email: record.email,
              grantedByUid: currentUid,
              createdAt: serverTimestamp(),
            });
          }
        } catch (adminErr) {
          handleFirestoreError(adminErr, OperationType.CREATE, adminDocPath);
        }
      } else if (record.uid !== currentUid) {
        try {
          await deleteDoc(adminRef);
        } catch (adminErr) {
          handleFirestoreError(adminErr, OperationType.DELETE, adminDocPath);
        }
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAuthorizedUser(record: AppUserRecord): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) {
    throw new Error('Sesión de administrador requerida.');
  }
  const path = `app_users/${record.id}`;
  try {
    await deleteDoc(doc(db, 'app_users', record.id));
    if (record.uid && record.uid !== currentUid) {
      await deleteDoc(doc(db, 'admins', record.uid));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
