export interface AuthErrorInfo {
  code: string;
  message: string;
  suggestNewTab: boolean;
}

export function formatFirebaseAuthError(
  error: unknown,
  hostname: string
): AuthErrorInfo {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return {
        code,
        message: 'Cerraste la ventana de Google antes de completar el ingreso.',
        suggestNewTab: false,
      };
    case 'auth/popup-blocked':
      return {
        code,
        message:
          'El navegador bloqueó la ventana de Google. Permití las ventanas emergentes o abrí ChefNevera en una pestaña nueva.',
        suggestNewTab: true,
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        message:
          'Ya había un intento de inicio de sesión abierto. Tocá nuevamente "Continuar con Google".',
        suggestNewTab: false,
      };
    case 'auth/unauthorized-domain':
      return {
        code,
        message: `El dominio "${hostname}" no está autorizado en Firebase Auth. Abrí la app desde su enlace oficial o agregá este dominio en Firebase Console → Authentication → Authorized domains.`,
        suggestNewTab: true,
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'El proveedor de Google no está habilitado en tu proyecto de Firebase Authentication.',
        suggestNewTab: false,
      };
    case 'auth/operation-not-supported-in-this-environment':
    case 'auth/web-storage-unsupported':
      return {
        code,
        message:
          'Esta vista integrada bloquea cookies o almacenamiento para Google. Abrí ChefNevera en una pestaña directa de Chrome o Safari.',
        suggestNewTab: true,
      };
    case 'auth/internal-error':
      return {
        code,
        message:
          'No se pudo completar el acceso con Google en esta vista (suele ocurrir si las cookies de terceros están bloqueadas en un iframe). Abrí ChefNevera en una pestaña nueva e intentá de nuevo.',
        suggestNewTab: true,
      };
    case 'auth/network-request-failed':
      return {
        code,
        message:
          'Error de conexión al contactar Google. Revisá tu internet o desactivá bloqueadores de rastreadores/anuncios para este sitio.',
        suggestNewTab: true,
      };
    default: {
      const detail = code ? ` (${code})` : '';
      return {
        code: code || 'unknown',
        message: `No se pudo iniciar sesión con Google${detail}. Probá abriendo ChefNevera en una pestaña nueva del navegador.`,
        suggestNewTab: true,
      };
    }
  }
}
