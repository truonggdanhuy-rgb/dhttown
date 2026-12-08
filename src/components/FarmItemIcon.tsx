import React from 'react';
import { FarmProductId, FarmSupplyId } from '../data/farmCatalog';

export const FarmProductIcon: React.FC<{
  productId: FarmProductId;
  className?: string;
}> = ({ productId, className = 'w-10 h-10' }) => {
  switch (productId) {
    case 'mut_dau':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="8" y="10" width="16" height="17" rx="4" fill="#DC2626" stroke="#450A0A" strokeWidth="2" />
          <rect x="10" y="14" width="12" height="7" rx="1.5" fill="#FEF3C7" />
          <circle cx="16" cy="17.5" r="2.2" fill="#E11D48" />
          <rect x="9" y="6" width="14" height="4.5" rx="1.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.6" />
          <path d="M10 10.5Q13 13 16 10.5Q19 13 22 10.5" fill="#FCA5A5" />
        </svg>
      );
    case 'tra_huong_duong':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M7 13H22V21C22 24.5 19 27 14.5 27C10 27 7 24.5 7 21V13Z" fill="#FEF9C3" stroke="#78350F" strokeWidth="2" />
          <path d="M22 15H25C26.7 15 27.5 16.2 27.5 18C27.5 19.8 26.7 21 25 21H22" fill="none" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="14.5" cy="13" rx="7.5" ry="2.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <path d="M11 8Q12 6 11 4M15 7.5Q16 5.5 15 3.5M18.5 8Q19.5 6 18.5 4" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'nuoc_ep_tao':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="9" y="11" width="14" height="16" rx="2.5" fill="#FFE4E6" stroke="#881337" strokeWidth="2" />
          <rect x="11" y="14" width="10" height="11" rx="1.5" fill="#FB7185" />
          <path d="M18 12L22 5" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="13" cy="11" r="3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.3" />
        </svg>
      );
    case 'tui_thom_oai_huong':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M10 12L8 25C8 26.5 9.5 28 16 28C22.5 28 24 26.5 24 25L22 12H10Z" fill="#DDD6FE" stroke="#4C1D95" strokeWidth="2" />
          <path d="M11 8L13 12H19L21 8Z" fill="#C4B5FD" stroke="#4C1D95" strokeWidth="1.8" />
          <rect x="10" y="11.5" width="12" height="2.5" rx="1" fill="#F59E0B" />
          <circle cx="16" cy="19" r="3" fill="#9333EA" />
          <circle cx="14.2" cy="17.5" r="1.4" fill="#C084FC" />
          <circle cx="17.8" cy="17.5" r="1.4" fill="#C084FC" />
        </svg>
      );
    case 'tra_tre_mat':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="9" y="10" width="14" height="17" rx="2" fill="#86EFAC" stroke="#14532D" strokeWidth="2" />
          <rect x="9" y="16" width="14" height="2" fill="#15803D" />
          <path d="M14 10C14 7 18 5 21 5C20 8 18 10 15 10Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.3" />
          <ellipse cx="16" cy="10" rx="7" ry="2" fill="#DCFCE7" stroke="#14532D" strokeWidth="1.5" />
        </svg>
      );
    case 'cao_ho_lo':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="21" r="7" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <circle cx="16" cy="12" r="4.8" fill="#FBBF24" stroke="#78350F" strokeWidth="2" />
          <rect x="14.5" y="5" width="3" height="3.5" rx="1" fill="#DC2626" stroke="#78350F" strokeWidth="1.2" />
          <rect x="12" y="15" width="8" height="2.2" rx="1" fill="#EF4444" />
        </svg>
      );
  }
};

export const FarmSupplyIcon: React.FC<{
  supplyId: FarmSupplyId;
  className?: string;
}> = ({ supplyId, className = 'w-10 h-10' }) => {
  switch (supplyId) {
    case 'phan_bon_huu_co':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M8 10H24L26 26C26 27.5 24.5 28 16 28C7.5 28 6 27.5 6 26L8 10Z" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <path d="M10 6H22L21 10H11L10 6Z" fill="#FDE68A" stroke="#451A03" strokeWidth="1.6" />
          <circle cx="16" cy="19" r="4" fill="#16A34A" />
          <path d="M16 15V23M13 19H19" stroke="#DCFCE7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'nuoc_gieng_mat':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M8 12H24L22 27H10L8 12Z" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="16" cy="12" rx="8" ry="2.8" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M9 12C9 6 23 6 23 12" fill="none" stroke="#475569" strokeWidth="2" />
        </svg>
      );
    case 'thuc_an_vit':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="7" y="9" width="18" height="19" rx="4" fill="#FEF08A" stroke="#713F12" strokeWidth="2" />
          <ellipse cx="16" cy="19" rx="5" ry="4" fill="#FACC15" stroke="#713F12" strokeWidth="1.3" />
          <path d="M19 19L22.5 18.2L21.5 20.5Z" fill="#EA580C" />
          <circle cx="17.5" cy="17.8" r="1" fill="#1E293B" />
        </svg>
      );
    case 'thoc_giong_vang':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M7 18C7 24 11 27 16 27C21 27 25 24 25 18Z" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="16" cy="18" rx="9" ry="3.5" fill="#FDE047" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="13" cy="17" r="1.2" fill="#D97706" />
          <circle cx="16" cy="16" r="1.2" fill="#D97706" />
          <circle cx="19" cy="17.5" r="1.2" fill="#D97706" />
        </svg>
      );
    case 'hat_giong_hiem':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="8" y="6" width="16" height="21" rx="2.5" fill="#DCFCE7" stroke="#14532D" strokeWidth="2" />
          <path d="M16 11C13 13 12 16 16 20C20 16 19 13 16 11Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.4" />
          <circle cx="16" cy="22" r="1.5" fill="#EAB308" />
        </svg>
      );
    case 'moi_cau_tep':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="7" y="13" width="18" height="13" rx="3" fill="#FFEDD5" stroke="#7C2D12" strokeWidth="2" />
          <rect x="6" y="10" width="20" height="4" rx="1.5" fill="#FB923C" stroke="#7C2D12" strokeWidth="1.6" />
          <path d="M12 20C14 17 19 17 20 20" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
};
