import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  ExternalLink,
  LogIn,
  LogOut,
  RefreshCw,
  Shield,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAdminPanel: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onOpenAdminPanel,
}) => {
  const {
    firebaseUser,
    userRecord,
    isAdmin,
    accessStatus,
    authError,
    suggestNewTab,
    signingIn,
    signInWithGoogle,
    signOutUser,
    refreshAuthorization,
  } = useAuth();
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen || typeof document === 'undefined') return null;

  let isInIframe = false;
  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl border border-stone-200 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              {isAdmin ? (
                <Shield className="w-5 h-5 text-[#10B981]" />
              ) : (
                <LogIn className="w-5 h-5 text-[#10B981]" />
              )}
            </div>
            <div>
              <h2
                id="auth-modal-title"
                className="text-base font-extrabold text-[#1C1917]"
              >
                {firebaseUser ? 'Tu cuenta en ChefNevera' : 'Iniciar sesión'}
              </h2>
              <p className="text-xs text-stone-500">
                {firebaseUser
                  ? firebaseUser.email
                  : 'Accedé con la cuenta autorizada por el administrador'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de acceso"
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Error notice */}
        {authError && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 border border-rose-200 p-3 space-y-2.5 text-xs text-rose-800"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span className="leading-relaxed">{authError}</span>
            </div>

            {(suggestNewTab || isInIframe) && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-rose-200 px-3 py-2 text-[11px] font-bold text-[#1C1917] hover:bg-stone-50 min-h-[38px]"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Abrir en pestaña nueva</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-rose-200 px-3 py-2 text-[11px] font-bold text-[#1C1917] hover:bg-stone-50 min-h-[38px]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-stone-500" />
                      <span>Copiar enlace</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Guest state */}
        {!firebaseUser && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 text-xs text-stone-600 space-y-1.5 leading-relaxed">
              <p className="font-bold text-[#1C1917]">
                Acceso controlado por administrador
              </p>
              <p>
                Iniciá sesión con tu correo de Google registrado en ChefNevera
                para cargar tu plan asignado (Gratuito u Hogar). Si sos
                administrador, al entrar se habilitará el{' '}
                <strong>Panel Admin</strong> para crear y gestionar usuarios.
              </p>
            </div>

            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              data-testid="google-signin-button"
              className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-[#1C1917] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-stone-800 disabled:opacity-60 transition-colors min-h-[48px]"
            >
              <LogIn className="w-4 h-4 text-[#10B981]" />
              <span>
                {signingIn ? 'Conectando con Google...' : 'Continuar con Google'}
              </span>
            </button>
          </div>
        )}

        {/* Loading verification */}
        {firebaseUser && accessStatus === 'loading' && (
          <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 text-center text-xs text-stone-600">
            Verificando permisos de tu cuenta...
          </div>
        )}

        {/* Authorized state */}
        {firebaseUser && accessStatus === 'authorized' && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                  <p className="text-sm font-bold text-[#1C1917] truncate">
                    {userRecord?.displayName ||
                      firebaseUser.displayName ||
                      'Usuario autorizado'}
                  </p>
                </div>
                <span className="rounded-lg bg-white border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-[#059669] shrink-0">
                  {isAdmin ? 'Admin' : 'Activo'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
                <span className="inline-flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>{isAdmin ? 'Acceso total de administrador' : 'Cuenta autorizada'}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#1C1917]">
                  <Crown className="w-3.5 h-3.5 text-[#F97316]" />
                  <span>
                    {userRecord?.planTier === 'hogar' || isAdmin
                      ? 'Plan Hogar'
                      : 'Plan Gratuito'}
                  </span>
                </span>
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdminPanel();
                }}
                data-testid="open-admin-panel-from-auth"
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#059669] transition-colors min-h-[48px]"
              >
                <Shield className="w-4 h-4" />
                <span>Abrir Panel Administrativo de Usuarios</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void signOutUser()}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50 transition-colors min-h-[44px]"
            >
              <LogOut className="w-4 h-4 text-stone-500" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        )}

        {/* Unauthorized or suspended state */}
        {firebaseUser &&
          (accessStatus === 'unauthorized' || accessStatus === 'suspended') && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <ShieldAlert className="w-4 h-4 text-[#F97316] shrink-0" />
                  <span>
                    {accessStatus === 'suspended'
                      ? 'Tu cuenta está suspendida'
                      : 'Cuenta aún no registrada'}
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {accessStatus === 'suspended'
                    ? `El acceso para ${firebaseUser.email} fue pausado temporalmente por el administrador.`
                    : `El correo ${firebaseUser.email} todavía no ha sido creado por el administrador en el panel de usuarios.`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void refreshAuthorization()}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-bold text-[#1C1917] hover:bg-stone-50 min-h-[44px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Verificar</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1C1917] px-3 py-2.5 text-xs font-bold text-white hover:bg-stone-800 min-h-[44px]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
};
