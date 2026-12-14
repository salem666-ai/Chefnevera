export const BOOTSTRAPPED_ADMIN_EMAIL = 'salem666@gmail.com';

// Verbatim constants synchronized with firebase-blueprint.json
export const USER_SCHEMA_LIMITS = {
  emailMin: 5,
  emailMax: 160,
  emailPattern: /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/,
  displayNameMin: 2,
  displayNameMax: 80,
  notesMax: 240,
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_\-]+$/,
} as const;

export type UserRole = 'user' | 'admin';
export type UserAccountStatus = 'active' | 'suspended';

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function emailToDocId(rawEmail: string): string {
  const normalized = normalizeEmail(rawEmail);
  const encoded = normalized
    .replace(/@/g, '_at_')
    .replace(/\./g, '_dot_')
    .replace(/[^a-z0-9_\-]/g, '_');
  return encoded.slice(0, USER_SCHEMA_LIMITS.idMax);
}

export interface CreateUserInput {
  email: string;
  displayName: string;
  role: UserRole;
  planTier: 'free' | 'hogar';
  status: UserAccountStatus;
  notes?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: {
    email: string;
    docId: string;
    displayName: string;
    role: UserRole;
    planTier: 'free' | 'hogar';
    status: UserAccountStatus;
    notes: string;
  };
}

export function validateCreateUserInput(input: CreateUserInput): ValidationResult {
  const email = normalizeEmail(input.email);
  const displayName = input.displayName.trim().replace(/\s+/g, ' ');
  const notes = (input.notes ?? '').trim().slice(0, USER_SCHEMA_LIMITS.notesMax);

  if (
    email.length < USER_SCHEMA_LIMITS.emailMin ||
    email.length > USER_SCHEMA_LIMITS.emailMax ||
    !USER_SCHEMA_LIMITS.emailPattern.test(email)
  ) {
    return {
      valid: false,
      error: 'Ingresá un correo electrónico válido (ej. maria@gmail.com).',
    };
  }

  if (
    displayName.length < USER_SCHEMA_LIMITS.displayNameMin ||
    displayName.length > USER_SCHEMA_LIMITS.displayNameMax
  ) {
    return {
      valid: false,
      error: 'El nombre debe tener entre 2 y 80 caracteres.',
    };
  }

  if (input.role !== 'user' && input.role !== 'admin') {
    return { valid: false, error: 'Rol no válido.' };
  }

  if (input.planTier !== 'free' && input.planTier !== 'hogar') {
    return { valid: false, error: 'Plan no válido.' };
  }

  if (input.status !== 'active' && input.status !== 'suspended') {
    return { valid: false, error: 'Estado de cuenta no válido.' };
  }

  const docId = emailToDocId(email);
  if (!docId || !USER_SCHEMA_LIMITS.idPattern.test(docId)) {
    return { valid: false, error: 'No se pudo generar un identificador válido.' };
  }

  return {
    valid: true,
    sanitized: {
      email,
      docId,
      displayName,
      role: input.role,
      planTier: input.planTier,
      status: input.status,
      notes,
    },
  };
}
