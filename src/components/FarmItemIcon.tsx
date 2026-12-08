import React from 'react';
import {
  AnimalProduceId,
  FarmProductId,
  FarmSupplyId,
} from '../data/farmCatalog';

export const FarmProduceIcon: React.FC<{
  produceId: AnimalProduceId;
  className?: string;
}> = ({ produceId, className = 'w-10 h-10' }) => {
  switch (produceId) {
    case 'trung_ga':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M16 5C11.5 5 8.5 11.5 8.5 18.5C8.5 24 11.8 27.5 16 27.5C20.2 27.5 23.5 24 23.5 18.5C23.5 11.5 20.5 5 16 5Z"
            fill="#FEF3C7"
            stroke="#78350F"
            strokeWidth="2"
          />
          <ellipse cx="13.5" cy="13" rx="2" ry="3.5" fill="#FFFFFF" opacity="0.85" />
          <path
            d="M10 22C12 24.5 19.5 24.5 22 22"
            stroke="#F59E0B"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            opacity="0.45"
          />
        </svg>
      );
    case 'long_vit':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M24 6C17 6 11 11 9.5 18.5L13.5 22.5C21 21 26 15 26 8C26 6.8 25.2 6 24 6Z"
            fill="#F8FAFC"
            stroke="#0369A1"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M7 25L22 10"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M15 11L13.5 14M19 15L16 16.5"
            stroke="#7DD3FC"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'thit_lon':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M6 17C6 11.5 11.5 8 18 8C23 8 25.5 11.5 25.5 16C25.5 21 21 24.5 14 24.5C9.5 24.5 6 21.5 6 17Z"
            fill="#F43F5E"
            stroke="#4C0519"
            strokeWidth="2"
          />
          <ellipse cx="18.5" cy="15.5" rx="4.5" ry="3.5" fill="#FDA4AF" />
          <circle cx="19" cy="15.5" r="1.8" fill="#FFF1F2" stroke="#881337" strokeWidth="1" />
          <path
            d="M10 13C12 11.5 15 11 18 11.5"
            stroke="#FFE4E6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'binh_sua':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M12 6H20V9.5L22.5 13V25.5C22.5 26.8 21.5 27.5 20 27.5H12C10.5 27.5 9.5 26.8 9.5 25.5V13L12 9.5V6Z"
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <rect x="11" y="4.5" width="10" height="3" rx="1" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.4" />
          <rect x="10.5" y="15.5" width="11" height="7" fill="#E0F2FE" />
          <circle cx="16" cy="19" r="2.2" fill="#0284C7" />
        </svg>
      );
  }
};

export const FarmProductIcon: React.FC<{
  productId: FarmProductId;
  className?: string;
}> = ({ productId, className = 'w-10 h-10' }) => {
  switch (productId) {
    case 'banh_mi_lua':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="16" cy="18" rx="11" ry="6.5" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="16" cy="16.5" rx="9" ry="4" fill="#FBBF24" />
          <path d="M11 14L13 18M16 13.5L18 17.5M20.5 14L22 17" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'trung_op_la':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="17" r="10.5" fill="#E2E8F0" stroke="#334155" strokeWidth="2" />
          <path
            d="M10 17C10 13 13 11 17 11.5C21 12 23 14.5 22 18.5C21 22 16 23 12 21.5C10 20.5 10 19 10 17Z"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.2"
          />
          <circle cx="16.5" cy="16.5" r="3.4" fill="#FACC15" stroke="#D97706" strokeWidth="1.2" />
          <circle cx="11.5" cy="19.5" r="2.1" fill="#EF4444" />
        </svg>
      );
    case 'sua_tuoi_duong_den':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="9" y="9" width="14" height="18" rx="3" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
          <rect x="10.5" y="13" width="11" height="12" rx="1.5" fill="#E0F2FE" />
          <path d="M10.5 20.5H21.5V25H10.5Z" fill="#FACC15" opacity="0.85" />
          <path d="M18 9L22 4" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sup_bi_do':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M6 15H26C26 22 22 26.5 16 26.5C10 26.5 6 22 6 15Z" fill="#FFFBEB" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="16" cy="15" rx="10" ry="3.2" fill="#F97316" stroke="#78350F" strokeWidth="1.6" />
          <ellipse cx="16" cy="15" rx="5.5" ry="1.6" fill="#FEF3C7" />
          <circle cx="16" cy="15" r="1.3" fill="#16A34A" />
        </svg>
      );
    case 'thit_kho_tau':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M5.5 15H26.5C26.5 22 22 26.5 16 26.5C10 26.5 5.5 22 5.5 15Z" fill="#FEF3C7" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="16" cy="15" rx="10.5" ry="3.2" fill="#92400E" stroke="#451A03" strokeWidth="1.6" />
          <rect x="10" y="12" width="6" height="5" rx="1.5" fill="#B45309" stroke="#451A03" strokeWidth="1.3" />
          <ellipse cx="20" cy="14" rx="3" ry="2.4" fill="#FDE68A" stroke="#78350F" strokeWidth="1.2" />
        </svg>
      );
    case 'xien_thit_nuong':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M5 27L27 5" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="8.5" y="17.5" width="6" height="6" rx="1.5" transform="rotate(-15 11.5 20.5)" fill="#DC2626" stroke="#450A0A" strokeWidth="1.4" />
          <circle cx="16" cy="16" r="3.4" fill="#FACC15" stroke="#854D0E" strokeWidth="1.4" />
          <rect x="18" y="8.5" width="6" height="6" rx="1.5" transform="rotate(-15 21 11.5)" fill="#B45309" stroke="#451A03" strokeWidth="1.4" />
        </svg>
      );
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
    case 'mut_tao':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="8" y="10" width="16" height="17" rx="4" fill="#F43F5E" stroke="#4C0519" strokeWidth="2" />
          <rect x="10" y="14" width="12" height="7" rx="1.5" fill="#FFFBEB" />
          <circle cx="16" cy="17.5" r="2.5" fill="#EF4444" />
          <path d="M16 14.5L17.5 13" stroke="#16A34A" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="9" y="6" width="14" height="4.5" rx="1.5" fill="#FED7AA" stroke="#78350F" strokeWidth="1.6" />
        </svg>
      );
    case 'banh_tao_trung':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="16" cy="21" rx="11" ry="5.5" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="16" cy="18.5" rx="10" ry="5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.6" />
          <path d="M11 17C13 14.5 16 15 16 18C16 15 19 14.5 21 17" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.3" />
          <circle cx="16" cy="18" r="2.1" fill="#F97316" />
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
    case 'nuoc_ep_dua_hau':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="9" y="11" width="14" height="16" rx="2.5" fill="#DCFCE7" stroke="#14532D" strokeWidth="2" />
          <rect x="11" y="14" width="10" height="11" rx="1.5" fill="#F43F5E" />
          <path d="M17 12L21 5" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9 11A4 4 0 0 1 17 11Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.4" />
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
    case 'mu_long_vit':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="6.5" r="3.2" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.8" />
          <path d="M7 20C7 12.5 11 9 16 9C21 9 25 12.5 25 20H7Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2" />
          <rect x="6" y="19" width="20" height="5.5" rx="2.5" fill="#F8FAFC" stroke="#0C4A6E" strokeWidth="1.8" />
          <circle cx="16" cy="15" r="2.2" fill="#EF4444" />
        </svg>
      );
    case 'goi_long_vit':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="5" y="9" width="22" height="15" rx="5" fill="#DDD6FE" stroke="#4C1D95" strokeWidth="2" />
          <path d="M9 13C12 15 20 15 23 13" stroke="#A78BFA" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <circle cx="16" cy="17.5" r="2.8" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.3" />
        </svg>
      );
    case 'ao_khoac_long_vit':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M10 7L4 12L6.5 17L10 14.5V26H22V14.5L25.5 17L28 12L22 7H19L16 10L13 7H10Z"
            fill="#38BDF8"
            stroke="#0C4A6E"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M16 10V26" stroke="#0C4A6E" strokeWidth="1.6" />
          <rect x="11" y="23" width="10" height="3" fill="#F8FAFC" />
          <path d="M10.5 7H21.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'quat_long_vit':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M6 17C6 9.5 11 5.5 16 5.5C21 5.5 26 9.5 26 17L16 21L6 17Z"
            fill="#FFFFFF"
            stroke="#0F766E"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M10 17L12 8M16 18V7M22 17L20 8" stroke="#BAE6FD" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="14.5" y="19" width="3" height="9" rx="1.2" fill="#22C55E" stroke="#14532D" strokeWidth="1.4" />
          <circle cx="16" cy="16.5" r="2.5" fill="#FACC15" stroke="#854D0E" strokeWidth="1.2" />
        </svg>
      );
    case 'ao_len_do':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M10 7L4 12L6.5 16L10 13.5V26H22V13.5L25.5 16L28 12L22 7H19.5C18.5 9 13.5 9 12.5 7H10Z"
            fill="#EF4444"
            stroke="#7F1D1D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="10.5" y="23.5" width="11" height="2.5" fill="#FCA5A5" />
          <path d="M12.5 7C14 9.5 18 9.5 19.5 7" fill="none" stroke="#FEE2E2" strokeWidth="1.6" />
          <circle cx="16" cy="15.5" r="2.2" fill="#FEF2F2" />
        </svg>
      );
    case 'ao_len_tim':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M10 7L4 12L6.5 16L10 13.5V26H22V13.5L25.5 16L28 12L22 7H19.5C18.5 9 13.5 9 12.5 7H10Z"
            fill="#9333EA"
            stroke="#3B0764"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="10.5" y="23.5" width="11" height="2.5" fill="#D8B4FE" />
          <path d="M12.5 7C14 9.5 18 9.5 19.5 7" fill="none" stroke="#F3E8FF" strokeWidth="1.6" />
          <path d="M13.5 16L16 13.5L18.5 16L16 18.5Z" fill="#F3E8FF" />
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
    case 'bo_hoa_a':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M9 14L16 28L23 14Z" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M13 21H19" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="11.5" r="4" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
          <circle cx="12" cy="11.5" r="1.6" fill="#78350F" />
          <circle cx="20" cy="11.5" r="4" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
          <circle cx="20" cy="11.5" r="1.6" fill="#78350F" />
          <circle cx="16" cy="9" r="3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.4" />
        </svg>
      );
    case 'bo_hoa_b':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M9 14L16 28L23 14Z" fill="#FCE7F3" stroke="#831843" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M13 21H19" stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="4.2" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.4" />
          <circle cx="20" cy="12" r="4.2" fill="#C084FC" stroke="#4C1D95" strokeWidth="1.4" />
          <circle cx="16" cy="8.5" r="3.6" fill="#818CF8" stroke="#312E81" strokeWidth="1.4" />
          <circle cx="16" cy="8.5" r="1.2" fill="#FEF08A" />
        </svg>
      );
    case 'chau_tre_phat_tai':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M9 19H23L21 28H11L9 19Z" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <rect x="8" y="17.5" width="16" height="3" rx="1" fill="#F59E0B" stroke="#451A03" strokeWidth="1.4" />
          <rect x="11.5" y="7" width="3" height="10.5" fill="#22C55E" stroke="#14532D" strokeWidth="1.3" />
          <rect x="15.5" y="4.5" width="3.2" height="13" fill="#4ADE80" stroke="#14532D" strokeWidth="1.3" />
          <circle cx="21" cy="11" r="2.3" fill="#FACC15" stroke="#854D0E" strokeWidth="1.2" />
          <circle cx="21" cy="15" r="2" fill="#22C55E" stroke="#14532D" strokeWidth="1.1" />
        </svg>
      );
    case 'tra_sua_bi_do':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="9" y="10" width="14" height="17" rx="3" fill="#FFEDD5" stroke="#9A3412" strokeWidth="2" />
          <rect x="10.5" y="13" width="11" height="8" fill="#FB923C" />
          <rect x="10.5" y="21" width="11" height="4.5" fill="#F43F5E" />
          <path d="M17 10L21 4" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'lau_thit_nam_bo':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M5 16H27C27 23 22.5 27 16 27C9.5 27 5 23 5 16Z" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="16" cy="16" rx="11" ry="3.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
          <rect x="10" y="12.5" width="5" height="4" rx="1" fill="#92400E" stroke="#451A03" strokeWidth="1.2" />
          <circle cx="18.5" cy="15" r="2.5" fill="#F97316" stroke="#7C2D12" strokeWidth="1.1" />
        </svg>
      );
  }
};

export const FarmSupplyIcon: React.FC<{
  supplyId: FarmSupplyId;
  className?: string;
}> = ({ supplyId, className = 'w-10 h-10' }) => {
  switch (supplyId) {
    case 'thuc_an_gia_cam':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M8 9H24L25.5 26C25.5 27.5 24 28 16 28C8 28 6.5 27.5 6.5 26L8 9Z" fill="#FACC15" stroke="#713F12" strokeWidth="2" />
          <path d="M10 5.5H22L21 9H11L10 5.5Z" fill="#FEF08A" stroke="#713F12" strokeWidth="1.6" />
          <circle cx="16" cy="18.5" r="4.2" fill="#FEF9C3" stroke="#854D0E" strokeWidth="1.4" />
          <path d="M19.5 18L22 17.2L21 19.3Z" fill="#EA580C" />
        </svg>
      );
    case 'thuc_an_gia_suc':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M8 9H24L25.5 26C25.5 27.5 24 28 16 28C8 28 6.5 27.5 6.5 26L8 9Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
          <path d="M10 5.5H22L21 9H11L10 5.5Z" fill="#BBF7D0" stroke="#14532D" strokeWidth="1.6" />
          <rect x="11.5" y="14.5" width="9" height="7" rx="2" fill="#DCFCE7" stroke="#166534" strokeWidth="1.3" />
          <path d="M13 18H19" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'thuoc_chua_benh':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="9" y="10" width="14" height="17" rx="3" fill="#FFFFFF" stroke="#991B1B" strokeWidth="2" />
          <rect x="11" y="5.5" width="10" height="4.5" rx="1.2" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.6" />
          <path d="M16 14V23M11.5 18.5H20.5" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'thuoc_test_thu':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M12 6H20V11L24 23C24.5 25.5 23 27.5 16 27.5C9 27.5 7.5 25.5 8 23L12 11V6Z" fill="#E9D5FF" stroke="#4C1D95" strokeWidth="2" />
          <path d="M9.5 19H22.5L23.5 23C23.8 25 22.5 26 16 26C9.5 26 8.2 25 8.5 23L9.5 19Z" fill="#A855F7" />
          <rect x="10.5" y="4.5" width="11" height="3" rx="1" fill="#FACC15" stroke="#78350F" strokeWidth="1.4" />
          <path d="M16 12L17 15L20 15.5L17.5 17.5L18 20L16 18.5L14 20L14.5 17.5L12 15.5L15 15Z" fill="#FDE047" />
        </svg>
      );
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
  }
};
