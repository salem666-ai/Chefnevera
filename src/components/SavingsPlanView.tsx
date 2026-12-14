import React from 'react';
import {
  Check,
  ChefHat,
  Crown,
  Heart,
  History,
  LogIn,
  PiggyBank,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RECETAS_DB } from '../data/recipes';
import type { PlanTier, Recipe } from '../types/chef';
import { PWAInstallButton } from './PWAHelpers';

interface SavingsPlanViewProps {
  planTier: PlanTier;
  savingsTotal: number;
  cookedCount: number;
  favoriteIds: string[];
  searchHistory: string[];
  onTogglePlan: () => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
}

export const SavingsPlanView: React.FC<SavingsPlanViewProps> = ({
  planTier,
  savingsTotal,
  cookedCount,
  favoriteIds,
  searchHistory,
  onTogglePlan,
  onOpenRecipe,
  onOpenAuth,
  onOpenAdmin,
}) => {
  const { firebaseUser, userRecord, isAdmin, accessStatus } = useAuth();
  const monthlyGoal = 55;
  const progressPercent = Math.min(
    100,
    Math.round((savingsTotal / monthlyGoal) * 100)
  );

  const favoriteRecipes = RECETAS_DB.filter((r) => favoriteIds.includes(r.id));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#1C1917]">
          Mi Ahorro y Plan
        </h1>
        <p className="text-xs text-stone-500 mt-0.5">
          Calculado frente al costo promedio de delivery ($6–$12 USD por comida)
        </p>
      </div>

      {/* Savings metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white border border-[#E7E5E4] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <PiggyBank className="w-4 h-4 text-[#10B981]" />
            <span>Ahorro acumulado</span>
          </div>
          <p
            className="mt-2 text-2xl font-extrabold font-mono-num text-[#059669]"
            data-testid="total-savings-amount"
          >
            ${savingsTotal.toFixed(2)}
          </p>
          <p className="text-[11px] text-stone-400 mt-0.5">USD ahorrados</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E7E5E4] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <ChefHat className="w-4 h-4 text-[#F97316]" />
            <span>En casa</span>
          </div>
          <p
            className="mt-2 text-2xl font-extrabold font-mono-num text-[#1C1917]"
            data-testid="cooked-meals-count"
          >
            {cookedCount}
          </p>
          <p className="text-[11px] text-stone-400 mt-0.5">
            comidas preparadas
          </p>
        </div>
      </div>

      {/* Monthly goal progress */}
      <div className="rounded-2xl bg-white border border-[#E7E5E4] p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#1C1917]">
            Meta mensual de ahorro ($45–$60 USD)
          </span>
          <span className="font-mono-num font-bold text-[#10B981]">
            {progressPercent}%
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-stone-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#10B981] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-xs text-stone-500">
          {savingsTotal >= 45
            ? '¡Excelente! Ya superaste la meta mensual cocinando en casa.'
            : `Te faltan $${Math.max(0, 45 - savingsTotal).toFixed(2)} USD para alcanzar la meta inicial de $45.00 USD este mes.`}
        </p>
      </div>

      {/* Plan comparison */}
      <section aria-label="Comparativa de planes" className="space-y-3">
        <h2 className="text-sm font-bold text-[#1C1917]">Tu suscripción</h2>

        <div className="grid grid-cols-1 gap-3">
          {/* Plan Gratuito */}
          <div
            className={`rounded-2xl p-4 border ${
              planTier === 'free'
                ? 'bg-white border-[#1C1917]'
                : 'bg-white/70 border-[#E7E5E4]'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1C1917]">Plan Gratuito</h3>
              <span className="font-mono-num text-xs font-bold text-stone-600">
                $0.00 / mes
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-stone-600">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                <span>3 búsquedas o recetas a medida al día</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                <span>30 recetas rápidas y Modo Cocina por voz</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Lista de compras agrupada por pasillo</span>
              </li>
            </ul>
          </div>

          {/* Plan Hogar */}
          <div
            className={`rounded-2xl p-4 border ${
              planTier === 'hogar'
                ? 'bg-emerald-50/70 border-[#10B981]'
                : 'bg-white border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#F97316]" />
                <h3 className="text-sm font-bold text-[#1C1917]">Plan Hogar</h3>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#059669]">
                $2.49/mes · $19.99/año
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-stone-700">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Búsquedas y recetas a medida ilimitadas</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Escaneo inteligente por foto de tu refri</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Calorías y macros + Menú semanal Lunes a Viernes</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={onTogglePlan}
              className={`mt-3.5 w-full rounded-xl py-2.5 text-xs font-bold transition-colors min-h-[44px] ${
                planTier === 'hogar'
                  ? 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  : 'bg-[#F97316] text-white hover:bg-[#EA580C]'
              }`}
            >
              {planTier === 'hogar'
                ? 'Plan Hogar activo (Cambiar a Gratuito)'
                : 'Activar Plan Hogar ($2.49/mes)'}
            </button>
          </div>
        </div>
      </section>

      {/* Account & Admin Panel Card */}
      <section
        aria-label="Cuenta y administración"
        className="rounded-2xl bg-white border border-[#E7E5E4] p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#1C1917]">
              Cuenta y acceso
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {firebaseUser
                ? `${userRecord?.displayName || firebaseUser.displayName || firebaseUser.email} (${
                    isAdmin
                      ? 'Administrador'
                      : accessStatus === 'authorized'
                        ? 'Autorizado'
                        : 'Acceso pendiente'
                  })`
                : 'Iniciá sesión con la cuenta creada por el administrador.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-bold text-[#1C1917] hover:bg-stone-100 transition-colors min-h-[44px]"
          >
            <LogIn className="w-4 h-4 text-[#10B981]" />
            <span>
              {firebaseUser ? 'Administrar mi sesión' : 'Iniciar sesión con Google'}
            </span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1C1917] px-4 py-2.5 text-xs font-bold text-white hover:bg-stone-800 transition-colors min-h-[44px]"
            >
              <Shield className="w-4 h-4 text-[#10B981]" />
              <span>Abrir Panel Administrativo de Usuarios</span>
            </button>
          )}
        </div>
      </section>

      {/* PWA Install button */}
      <PWAInstallButton variant="card" />

      {/* Favorites */}
      <section aria-label="Recetas favoritas" className="space-y-2.5">
        <h2 className="text-sm font-bold text-[#1C1917] flex items-center gap-1.5">
          <Heart className="w-4 h-4 text-rose-500" />
          <span>Mis favoritas ({favoriteRecipes.length})</span>
        </h2>
        {favoriteRecipes.length === 0 ? (
          <p className="text-xs text-stone-500 rounded-2xl bg-white border border-[#E7E5E4] p-3.5">
            Marca con corazón cualquier receta para tenerla siempre a la mano.
          </p>
        ) : (
          <div className="space-y-2">
            {favoriteRecipes.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onOpenRecipe(r)}
                className="w-full rounded-2xl bg-white border border-[#E7E5E4] p-3.5 text-left hover:border-[#10B981] transition-colors"
              >
                <p className="text-xs font-bold text-[#1C1917]">{r.title}</p>
                <p className="text-[11px] text-stone-500 mt-0.5 font-mono-num">
                  {r.cuisine} · {r.timeMinutes} min · Ahorro ${r.savingsUsd.toFixed(2)}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Search History */}
      {searchHistory.length > 0 && (
        <section aria-label="Historial reciente" className="space-y-2">
          <h2 className="text-sm font-bold text-[#1C1917] flex items-center gap-1.5">
            <History className="w-4 h-4 text-stone-500" />
            <span>Búsquedas recientes</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {searchHistory.map((entry, idx) => (
              <span
                key={`${entry}-${idx}`}
                className="text-xs text-stone-600 bg-white border border-[#E7E5E4] rounded-xl px-2.5 py-1"
              >
                {entry}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
