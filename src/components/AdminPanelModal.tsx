import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Check,
  Crown,
  Edit3,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createAuthorizedUser,
  deleteAuthorizedUser,
  subscribeAuthorizedUsers,
  updateAuthorizedUser,
  type AppUserRecord,
} from '../services/userDirectory';
import type { PlanTier } from '../types/chef';
import {
  USER_SCHEMA_LIMITS,
  type UserAccountStatus,
  type UserRole,
} from '../utils/userValidation';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  onNotify,
}) => {
  const { authReady, isAdmin, firebaseUser } = useAuth();
  const [users, setUsers] = useState<AppUserRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Create form state
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [planTier, setPlanTier] = useState<PlanTier>('hogar');
  const [role, setRole] = useState<UserRole>('user');
  const [status, setStatus] = useState<UserAccountStatus>('active');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Edit & Delete inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('user');
  const [editPlan, setEditPlan] = useState<PlanTier>('free');
  const [editStatus, setEditStatus] = useState<UserAccountStatus>('active');
  const [editNotes, setEditNotes] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  // Subscribe to authorized users ONLY when modal is open, auth is ready, and current user is admin
  useEffect(() => {
    if (!isOpen || !authReady || !isAdmin) return;
    setLoadingList(true);
    setListError(null);

    const unsubscribe = subscribeAuthorizedUsers(
      (records) => {
        setUsers(records);
        setLoadingList(false);
      },
      (error) => {
        setListError(error.message);
        setLoadingList(false);
      }
    );

    return unsubscribe;
  }, [isOpen, authReady, isAdmin]);

  const stats = useMemo(() => {
    const active = users.filter((u) => u.status === 'active').length;
    const hogar = users.filter((u) => u.planTier === 'hogar').length;
    const suspended = users.filter((u) => u.status === 'suspended').length;
    return { total: users.length, active, hogar, suspended };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.notes.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await createAuthorizedUser({
        email,
        displayName,
        role,
        planTier,
        status,
        notes,
      });
      onNotify(`Usuario ${email.trim().toLowerCase()} creado`);
      setEmail('');
      setDisplayName('');
      setNotes('');
      setPlanTier('hogar');
      setRole('user');
      setStatus('active');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'No se pudo crear el usuario.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (record: AppUserRecord) => {
    setEditingId(record.id);
    setEditName(record.displayName);
    setEditRole(record.role);
    setEditPlan(record.planTier);
    setEditStatus(record.status);
    setEditNotes(record.notes);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (record: AppUserRecord) => {
    setBusyUserId(record.id);
    try {
      await updateAuthorizedUser(record, {
        displayName: editName,
        role: editRole,
        planTier: editPlan,
        status: editStatus,
        notes: editNotes,
      });
      setEditingId(null);
      onNotify(`Usuario ${record.displayName} actualizado`);
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : 'Error al actualizar usuario.'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleQuickToggleStatus = async (record: AppUserRecord) => {
    setBusyUserId(record.id);
    const nextStatus: UserAccountStatus =
      record.status === 'active' ? 'suspended' : 'active';
    try {
      await updateAuthorizedUser(record, {
        displayName: record.displayName,
        role: record.role,
        planTier: record.planTier,
        status: nextStatus,
        notes: record.notes,
      });
      onNotify(
        nextStatus === 'active'
          ? `${record.displayName} reactivado`
          : `${record.displayName} suspendido`
      );
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : 'Error al cambiar estado.'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleQuickTogglePlan = async (record: AppUserRecord) => {
    setBusyUserId(record.id);
    const nextPlan: PlanTier = record.planTier === 'hogar' ? 'free' : 'hogar';
    try {
      await updateAuthorizedUser(record, {
        displayName: record.displayName,
        role: record.role,
        planTier: nextPlan,
        status: record.status,
        notes: record.notes,
      });
      onNotify(
        `${record.displayName}: ${nextPlan === 'hogar' ? 'Plan Hogar' : 'Plan Gratuito'}`
      );
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : 'Error al cambiar plan.'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDelete = async (record: AppUserRecord) => {
    setBusyUserId(record.id);
    try {
      await deleteAuthorizedUser(record);
      setConfirmDeleteId(null);
      onNotify(`Usuario ${record.email} eliminado`);
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : 'Error al eliminar usuario.'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl bg-[#FAFAF9] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-white border-b border-stone-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-[#10B981]" />
            </div>
            <div className="min-w-0">
              <h2
                id="admin-panel-title"
                className="text-base font-extrabold text-[#1C1917] truncate"
              >
                Panel Administrativo
              </h2>
              <p className="text-[11px] text-stone-500 truncate">
                {firebaseUser?.email} · Gestión de usuarios
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel administrativo"
            className="min-h-[40px] min-w-[40px] rounded-xl text-stone-500 hover:bg-stone-100 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {!isAdmin ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
              Solo los administradores autorizados pueden acceder a este panel.
            </div>
          ) : (
            <>
              {/* Stats Strip */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-2xl bg-white border border-[#E7E5E4] p-2.5">
                  <p className="text-lg font-extrabold font-mono-num text-[#1C1917]">
                    {stats.total}
                  </p>
                  <p className="text-[10px] font-semibold text-stone-500">
                    Total
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E7E5E4] p-2.5">
                  <p className="text-lg font-extrabold font-mono-num text-[#10B981]">
                    {stats.active}
                  </p>
                  <p className="text-[10px] font-semibold text-stone-500">
                    Activos
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E7E5E4] p-2.5">
                  <p className="text-lg font-extrabold font-mono-num text-[#F97316]">
                    {stats.hogar}
                  </p>
                  <p className="text-[10px] font-semibold text-stone-500">
                    Hogar
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#E7E5E4] p-2.5">
                  <p className="text-lg font-extrabold font-mono-num text-rose-600">
                    {stats.suspended}
                  </p>
                  <p className="text-[10px] font-semibold text-stone-500">
                    Pausados
                  </p>
                </div>
              </div>

              {/* Create User Form */}
              <form
                onSubmit={(e) => void handleCreateUser(e)}
                className="rounded-2xl bg-white border border-[#E7E5E4] p-4 space-y-3 shadow-xs"
              >
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#10B981]" />
                  <h3 className="text-sm font-bold text-[#1C1917]">
                    Crear nuevo usuario
                  </h3>
                </div>
                <p className="text-[11px] text-stone-500 leading-snug">
                  Al crear un usuario con su correo de Google, podrá iniciar
                  sesión en ChefNevera con el plan que le asignés.
                </p>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div>
                    <label
                      htmlFor="admin-new-email"
                      className="block text-[11px] font-bold text-stone-600 mb-1"
                    >
                      Correo electrónico (Google)
                    </label>
                    <input
                      id="admin-new-email"
                      type="email"
                      required
                      maxLength={USER_SCHEMA_LIMITS.emailMax}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ej. maria.lopez@gmail.com"
                      className="w-full rounded-xl border border-stone-200 bg-[#FAFAF9] px-3 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-new-name"
                      className="block text-[11px] font-bold text-stone-600 mb-1"
                    >
                      Nombre completo
                    </label>
                    <input
                      id="admin-new-name"
                      type="text"
                      required
                      minLength={USER_SCHEMA_LIMITS.displayNameMin}
                      maxLength={USER_SCHEMA_LIMITS.displayNameMax}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Ej. María López"
                      className="w-full rounded-xl border border-stone-200 bg-[#FAFAF9] px-3 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[44px]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label
                        htmlFor="admin-new-plan"
                        className="block text-[11px] font-bold text-stone-600 mb-1"
                      >
                        Plan
                      </label>
                      <select
                        id="admin-new-plan"
                        value={planTier}
                        onChange={(e) =>
                          setPlanTier(e.target.value as PlanTier)
                        }
                        className="w-full rounded-xl border border-stone-200 bg-[#FAFAF9] px-2.5 py-2 text-xs font-semibold text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[42px]"
                      >
                        <option value="hogar">Plan Hogar</option>
                        <option value="free">Gratuito</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-new-role"
                        className="block text-[11px] font-bold text-stone-600 mb-1"
                      >
                        Rol
                      </label>
                      <select
                        id="admin-new-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="w-full rounded-xl border border-stone-200 bg-[#FAFAF9] px-2.5 py-2 text-xs font-semibold text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[42px]"
                      >
                        <option value="user">Usuario</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-new-status"
                        className="block text-[11px] font-bold text-stone-600 mb-1"
                      >
                        Estado
                      </label>
                      <select
                        id="admin-new-status"
                        value={status}
                        onChange={(e) =>
                          setStatus(e.target.value as UserAccountStatus)
                        }
                        className="w-full rounded-xl border border-stone-200 bg-[#FAFAF9] px-2.5 py-2 text-xs font-semibold text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[42px]"
                      >
                        <option value="active">Activo</option>
                        <option value="suspended">Suspendido</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-new-notes"
                      className="block text-[11px] font-bold text-stone-600 mb-1"
                    >
                      Nota interna (opcional)
                    </label>
                    <input
                      id="admin-new-notes"
                      type="text"
                      maxLength={USER_SCHEMA_LIMITS.notesMax}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ej. Pago mensual, San Salvador..."
                      className="w-full rounded-xl border border-stone-200 bg-[#FAFAF9] px-3 py-2 text-xs text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[40px]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-3 text-xs font-bold text-white shadow-xs hover:bg-[#EA580C] disabled:opacity-60 transition-colors min-h-[46px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>{submitting ? 'Creando usuario...' : 'Crear usuario'}</span>
                </button>
              </form>

              {/* Users List */}
              <section aria-label="Listado de usuarios" className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1C1917]">
                    Usuarios autorizados ({filteredUsers.length})
                  </h3>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por nombre o correo..."
                    aria-label="Buscar usuarios creados"
                    className="w-full rounded-xl border border-[#E7E5E4] bg-white pl-9 pr-3 py-2.5 text-xs text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[42px]"
                  />
                </div>

                {listError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800"
                  >
                    {listError}
                  </div>
                )}

                {loadingList ? (
                  <p className="text-xs text-stone-500 text-center py-6 bg-white rounded-2xl border border-[#E7E5E4]">
                    Cargando usuarios...
                  </p>
                ) : filteredUsers.length === 0 ? (
                  <p className="text-xs text-stone-500 text-center py-6 bg-white rounded-2xl border border-[#E7E5E4]">
                    {users.length === 0
                      ? 'Todavía no has creado usuarios. Usá el formulario de arriba para agregar el primero.'
                      : 'No hay usuarios que coincidan con tu búsqueda.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredUsers.map((record) => {
                      const isEditing = editingId === record.id;
                      const isBusy = busyUserId === record.id;

                      if (isEditing) {
                        return (
                          <div
                            key={record.id}
                            className="rounded-2xl bg-white border border-[#10B981] p-3.5 space-y-2.5"
                          >
                            <p className="text-[11px] font-semibold text-stone-500">
                              Editando: <strong className="text-[#1C1917]">{record.email}</strong>
                            </p>
                            <input
                              type="text"
                              value={editName}
                              maxLength={USER_SCHEMA_LIMITS.displayNameMax}
                              onChange={(e) => setEditName(e.target.value)}
                              aria-label="Editar nombre"
                              className="w-full rounded-xl border border-stone-200 bg-[#FAFAF9] px-3 py-2 text-xs font-semibold text-[#1C1917]"
                            />
                            <div className="grid grid-cols-3 gap-2">
                              <select
                                value={editPlan}
                                onChange={(e) =>
                                  setEditPlan(e.target.value as PlanTier)
                                }
                                aria-label="Editar plan"
                                className="rounded-xl border border-stone-200 bg-[#FAFAF9] px-2 py-2 text-xs font-semibold"
                              >
                                <option value="hogar">Plan Hogar</option>
                                <option value="free">Gratuito</option>
                              </select>
                              <select
                                value={editRole}
                                onChange={(e) =>
                                  setEditRole(e.target.value as UserRole)
                                }
                                aria-label="Editar rol"
                                className="rounded-xl border border-stone-200 bg-[#FAFAF9] px-2 py-2 text-xs font-semibold"
                              >
                                <option value="user">Usuario</option>
                                <option value="admin">Admin</option>
                              </select>
                              <select
                                value={editStatus}
                                onChange={(e) =>
                                  setEditStatus(
                                    e.target.value as UserAccountStatus
                                  )
                                }
                                aria-label="Editar estado"
                                className="rounded-xl border border-stone-200 bg-[#FAFAF9] px-2 py-2 text-xs font-semibold"
                              >
                                <option value="active">Activo</option>
                                <option value="suspended">Suspendido</option>
                              </select>
                            </div>
                            <input
                              type="text"
                              value={editNotes}
                              maxLength={USER_SCHEMA_LIMITS.notesMax}
                              onChange={(e) => setEditNotes(e.target.value)}
                              placeholder="Nota interna..."
                              aria-label="Editar nota"
                              className="w-full rounded-xl border border-stone-200 bg-[#FAFAF9] px-3 py-2 text-xs text-[#1C1917]"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleSaveEdit(record)}
                                className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#10B981] py-2 text-xs font-bold text-white hover:bg-[#059669] min-h-[40px]"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Guardar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="px-3 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 min-h-[40px]"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <article
                          key={record.id}
                          className="rounded-2xl bg-white border border-[#E7E5E4] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <p className="text-sm font-bold text-[#1C1917] truncate">
                                  {record.displayName}
                                </p>
                                {record.role === 'admin' && (
                                  <span className="rounded-md bg-stone-900 text-white px-1.5 py-0.5 text-[10px] font-bold">
                                    Admin
                                  </span>
                                )}
                                <span
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                    record.status === 'active'
                                      ? 'bg-emerald-50 text-[#059669] border border-emerald-200'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}
                                >
                                  {record.status === 'active'
                                    ? 'Activo'
                                    : 'Suspendido'}
                                </span>
                                <span
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                    record.planTier === 'hogar'
                                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                      : 'bg-stone-100 text-stone-600'
                                  }`}
                                >
                                  {record.planTier === 'hogar'
                                    ? 'Plan Hogar'
                                    : 'Gratuito'}
                                </span>
                              </div>
                              <p className="text-xs text-stone-600 truncate mt-0.5">
                                {record.email}
                              </p>
                              <p className="text-[11px] text-stone-400 mt-0.5">
                                {record.lastLoginAt
                                  ? `Último acceso: ${record.lastLoginAt.toLocaleDateString('es-SV')}`
                                  : 'Aún no ha iniciado sesión'}
                                {record.notes ? ` · ${record.notes}` : ''}
                              </p>
                            </div>
                          </div>

                          {/* Actions */}
                          {confirmDeleteId === record.id ? (
                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                              <span className="text-[11px] font-semibold text-rose-700">
                                ¿Eliminar este usuario?
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDelete(record)}
                                  className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-rose-700 min-h-[34px]"
                                >
                                  Sí, eliminar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-[11px] font-semibold text-stone-600 min-h-[34px]"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 pt-2 border-t border-stone-100 flex-wrap">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleQuickTogglePlan(record)}
                                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#1C1917] hover:bg-stone-100 min-h-[34px]"
                              >
                                <Crown className="w-3 h-3 text-[#F97316]" />
                                <span>
                                  {record.planTier === 'hogar'
                                    ? 'Pasar a Gratis'
                                    : 'Dar Plan Hogar'}
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleQuickToggleStatus(record)
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-50 min-h-[34px]"
                              >
                                {record.status === 'active' ? (
                                  <>
                                    <UserX className="w-3 h-3 text-rose-500" />
                                    <span>Suspender</span>
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="w-3 h-3 text-[#10B981]" />
                                    <span>Activar</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => startEdit(record)}
                                aria-label={`Editar a ${record.displayName}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-50 min-h-[34px]"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Editar</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(record.id)}
                                aria-label={`Eliminar a ${record.displayName}`}
                                className="ml-auto p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 min-h-[34px] min-w-[34px] flex items-center justify-center"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};
