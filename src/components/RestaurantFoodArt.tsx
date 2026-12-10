import React from 'react';
import {
  DISH_BY_ID,
  DishId,
  INGREDIENT_BY_ID,
  IngredientId,
  VesselId,
} from '../data/restaurantCatalog';

export const VesselIcon: React.FC<{ id: VesselId; size?: number }> = ({
  id,
  size = 34,
}) => {
  if (id === 'to_su') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <ellipse cx="18" cy="25" rx="9" ry="3" fill="#CBD5E1" />
        <path
          d="M5 15 C5 25, 11 28, 18 28 C25 28, 31 25, 31 15 Z"
          fill="#FFFFFF"
          stroke="#334155"
          strokeWidth="2"
        />
        <ellipse
          cx="18"
          cy="15"
          rx="13"
          ry="4.2"
          fill="#E0F2FE"
          stroke="#334155"
          strokeWidth="2"
        />
        <path d="M11 21 Q18 23.5 25 21" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'dia_tron') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <ellipse cx="18" cy="21" rx="14" ry="8" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
        <ellipse cx="18" cy="20" rx="9.5" ry="5" fill="#FFF7ED" stroke="#CBD5E1" strokeWidth="1.4" />
        <path d="M11 19 Q18 17 25 19" stroke="#FDBA74" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'dia_dai') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <rect
          x="3"
          y="12"
          width="30"
          height="13"
          rx="5"
          fill="#FFFFFF"
          stroke="#334155"
          strokeWidth="2"
        />
        <rect
          x="7"
          y="15"
          width="22"
          height="7"
          rx="3"
          fill="#ECFDF5"
          stroke="#6EE7B7"
          strokeWidth="1.2"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <rect
        x="6"
        y="12"
        width="24"
        height="14"
        rx="4"
        fill="#FCE7F3"
        stroke="#831843"
        strokeWidth="2"
      />
      <ellipse cx="18" cy="12" rx="12" ry="4" fill="#FFF1F2" stroke="#831843" strokeWidth="2" />
      <path d="M10 18 H26" stroke="#F472B6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

export const IngredientIcon: React.FC<{
  id: IngredientId;
  size?: number;
}> = ({ id, size = 30 }) => {
  const ing = INGREDIENT_BY_ID[id];
  switch (id) {
    case 'tom_tuoi':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M22 9 C14 7, 8 13, 10 20 C11 23, 15 24, 18 22 C15 21, 14 18, 16 15 C18 13, 21 13, 24 14 Z"
            fill="#FB7185"
            stroke="#881337"
            strokeWidth="1.8"
          />
          <circle cx="21" cy="11" r="1.3" fill="#0F172A" />
          <path d="M24 10 L27 7 M25 12 L28 11" stroke="#F43F5E" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'nam_huong':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="13" y="16" width="6" height="9" rx="2" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.6" />
          <path d="M6 17 C6 9, 26 9, 26 17 Z" fill="#C28E5C" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="13" cy="13" r="1.4" fill="#FEF3C7" />
          <circle cx="19" cy="12" r="1.2" fill="#FEF3C7" />
        </svg>
      );
    case 'thit_bo':
    case 'thit_xay':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect
            x="6"
            y="10"
            width="20"
            height="13"
            rx="5"
            fill={id === 'thit_bo' ? '#DC2626' : '#EF4444'}
            stroke="#7F1D1D"
            strokeWidth="1.8"
          />
          <path d="M10 14 Q16 16 22 13" stroke="#FEE2E2" strokeWidth="2" strokeLinecap="round" />
          <circle cx="14" cy="19" r="1.6" fill="#FECACA" />
        </svg>
      );
    case 'ca_hoi':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M5 17 C9 9, 23 9, 27 17 C23 23, 9 23, 5 17 Z"
            fill="#FB923C"
            stroke="#9A3412"
            strokeWidth="1.8"
          />
          <path d="M11 12 L13 20 M16 11 L18 21 M21 12 L22 19" stroke="#FED7AA" strokeWidth="1.6" />
        </svg>
      );
    case 'uc_ga':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <ellipse cx="16" cy="16" rx="10" ry="7" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.8" />
          <circle cx="13" cy="15" r="2" fill="#FFF7ED" />
        </svg>
      );
    case 'trung_ga':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <ellipse cx="13" cy="17" rx="6" ry="7.5" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.6" />
          <ellipse cx="20" cy="18" rx="6" ry="7" fill="#FDE68A" stroke="#92400E" strokeWidth="1.6" />
        </svg>
      );
    case 'dau_tay':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M16 26 C11 23, 8 16, 10 11 C12 9, 20 9, 22 11 C24 16, 21 23, 16 26 Z"
            fill="#F43F5E"
            stroke="#881337"
            strokeWidth="1.8"
          />
          <path d="M11 11 L16 7 L21 11 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.4" />
          <circle cx="14" cy="16" r="1" fill="#FEF08A" />
          <circle cx="18" cy="17" r="1" fill="#FEF08A" />
          <circle cx="16" cy="21" r="1" fill="#FEF08A" />
        </svg>
      );
    case 'bot_mi':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="8" y="8" width="16" height="18" rx="3" fill="#FEF3C7" stroke="#0369A1" strokeWidth="1.8" />
          <rect x="10" y="13" width="12" height="7" rx="1" fill="#38BDF8" />
          <path d="M12 16 H20" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sua_tuoi':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M10 11 L16 6 L22 11 V25 H10 Z" fill="#F8FAFC" stroke="#0284C7" strokeWidth="1.8" />
          <rect x="10" y="15" width="12" height="6" fill="#38BDF8" />
        </svg>
      );
    case 'kem_beo':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M8 22 C8 17, 24 17, 24 22 Z" fill="#F472B6" stroke="#831843" strokeWidth="1.6" />
          <path d="M10 18 C10 13, 22 13, 22 18 Z" fill="#FFF1F2" stroke="#831843" strokeWidth="1.6" />
          <circle cx="16" cy="11" r="2.5" fill="#F43F5E" />
        </svg>
      );
    case 'socola':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="7" y="9" width="18" height="15" rx="2" fill="#78350F" stroke="#451A03" strokeWidth="1.8" />
          <path d="M13 9 V24 M19 9 V24 M7 16 H25" stroke="#92400E" strokeWidth="1.4" />
        </svg>
      );
    case 'ca_chua':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="17" r="8" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" />
          <path d="M13 9 L16 12 L19 9" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'bong_cai':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="14" y="17" width="4" height="8" rx="1" fill="#86EFAC" stroke="#14532D" strokeWidth="1.4" />
          <circle cx="12" cy="14" r="5" fill="#22C55E" stroke="#14532D" strokeWidth="1.6" />
          <circle cx="20" cy="14" r="5" fill="#16A34A" stroke="#14532D" strokeWidth="1.6" />
          <circle cx="16" cy="11" r="5" fill="#4ADE80" stroke="#14532D" strokeWidth="1.6" />
        </svg>
      );
    case 'pho_mai':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M6 21 L24 10 L26 22 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="1.8" />
          <circle cx="17" cy="18" r="1.6" fill="#CA8A04" />
          <circle cx="22" cy="16" r="1.2" fill="#CA8A04" />
        </svg>
      );
    case 'muoi':
    case 'duong':
    case 'tieu':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect
            x="10"
            y="10"
            width="12"
            height="15"
            rx="2"
            fill={ing.colorHex}
            stroke="#334155"
            strokeWidth="1.8"
          />
          <rect x="11" y="7" width="10" height="4" rx="1" fill={ing.accentHex} stroke="#334155" strokeWidth="1.5" />
          <circle cx="14" cy="9" r="0.8" fill="#FFFFFF" />
          <circle cx="18" cy="9" r="0.8" fill="#FFFFFF" />
        </svg>
      );
    case 'dau_an':
    case 'nuoc_tuong':
    case 'sot_ca':
    case 'tuong_ot':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="13" y="6" width="6" height="4" rx="1" fill="#E2E8F0" stroke="#1E293B" strokeWidth="1.4" />
          <rect x="10" y="10" width="12" height="16" rx="3" fill={ing.colorHex} stroke="#1E293B" strokeWidth="1.8" />
          <rect x="12" y="14" width="8" height="6" rx="1" fill="#FFFFFF" opacity="0.85" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="9" fill={ing?.colorHex ?? '#FDE68A'} stroke={ing?.accentHex ?? '#92400E'} strokeWidth="2" />
          <circle cx="13" cy="13" r="2.2" fill="#FFFFFF" opacity="0.65" />
        </svg>
      );
  }
};

export const DishPlateArt: React.FC<{ dishId: DishId; size?: number }> = ({
  dishId,
  size = 52,
}) => {
  const dish = DISH_BY_ID[dishId];
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <ellipse cx="28" cy="34" rx="22" ry="12" fill="#E2E8F0" stroke="#334155" strokeWidth="2.2" />
      <ellipse cx="28" cy="32" rx="18" ry="9.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
      <ellipse cx="28" cy="31" rx="13" ry="6.5" fill={dish.platePrimaryHex} />
      <circle cx="24" cy="29" r="3.4" fill={dish.plateSecondaryHex} />
      <circle cx="32" cy="30" r="3" fill={dish.accentHex} />
      <circle cx="28" cy="26" r="2.2" fill="#22C55E" />
      <path d="M18 19 Q20 14 22 19 M28 16 Q30 11 32 16" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
};
