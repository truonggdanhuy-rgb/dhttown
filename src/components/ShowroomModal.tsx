import React, { useState } from 'react';
import { Bike, Coins, Compass, Gauge, Lock, Sparkles, X } from 'lucide-react';

interface ShowroomModalProps {
  coins: number;
  onClose: () => void;
}

type MountCategory = 'all' | 'bicycle' | 'motorbike' | 'special';

interface ShowroomMountPreview {
  id: string;
  name: string;
  category: Exclude<MountCategory, 'all'>;
  categoryLabel: string;
  speedBonus: string;
  desc: string;
  accentHex: string;
  frameHex: string;
}

const SHOWROOM_MOUNTS: ShowroomMountPreview[] = [
  {
    id: 'xe_dap_the_thao',
    name: 'Xe Đạp Thể Thao Đỏ',
    category: 'bicycle',
    categoryLabel: 'Xe Đạp',
    speedBonus: '+25% tốc độ',
    desc: 'Khung sườn mảnh nhẹ phối màu đỏ ánh kim, lướt êm trên đường phố Thị Trấn.',
    accentHex: '#F43F5E',
    frameHex: '#E11D48',
  },
  {
    id: 'xe_dap_dao_pho',
    name: 'Xe Đạp Dạo Phố Giỏ Mây',
    category: 'bicycle',
    categoryLabel: 'Xe Đạp',
    speedBonus: '+20% tốc độ',
    desc: 'Kiểu dáng cổ điển thanh lịch kèm giỏ mây trước đầu xe, đậm chất dạo mát.',
    accentHex: '#14B8A6',
    frameHex: '#0D9488',
  },
  {
    id: 'tay_ga_sai_gon',
    name: 'Tay Ga Sài Gòn 2000s',
    category: 'motorbike',
    categoryLabel: 'Xe Máy',
    speedBonus: '+45% tốc độ',
    desc: 'Dòng tay ga dáng bầu huyền thoại đầu thập niên 2000 với mặt đồng hồ mạ crôm.',
    accentHex: '#06B6D4',
    frameHex: '#0F766E',
  },
  {
    id: 'xe_so_do_co_dien',
    name: 'Xe Số Đỏ Đô Cổ Điển',
    category: 'motorbike',
    categoryLabel: 'Xe Máy',
    speedBonus: '+40% tốc độ',
    desc: 'Mẫu xe máy quốc dân bền bỉ, đèn pha tròn sáng rực và pô xi bóng loáng.',
    accentHex: '#FB7185',
    frameHex: '#BE123C',
  },
  {
    id: 'van_truot_phan_luc',
    name: 'Ván Lướt Ánh Bạc',
    category: 'special',
    categoryLabel: 'Thú Cưỡi Khác',
    speedBonus: '+50% tốc độ',
    desc: 'Thú cưỡi công nghệ cao phát sáng đường viền khi lướt qua các khu chợ.',
    accentHex: '#F59E0B',
    frameHex: '#D97706',
  },
  {
    id: 'xich_lo_hoang_gia',
    name: 'Thú Cưỡi Cơ Khí Đặc Biệt',
    category: 'special',
    categoryLabel: 'Thú Cưỡi Khác',
    speedBonus: '+55% tốc độ',
    desc: 'Phiên bản trưng bày giới hạn tại tầng 2 Showroom, đang hoàn thiện lắp ráp.',
    accentHex: '#8B5CF6',
    frameHex: '#6D28D9',
  },
];

function MountPreviewArt({ item }: { item: ShowroomMountPreview }) {
  if (item.category === 'bicycle') {
    return (
      <svg viewBox="0 0 96 56" className="w-24 h-14 drop-shadow-sm" aria-hidden="true">
        <rect x="14" y="45" width="68" height="4" rx="2" fill="#CBD5E1" />
        <circle cx="28" cy="36" r="11" fill="none" stroke="#1E293B" strokeWidth="3.5" />
        <circle cx="28" cy="36" r="8" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
        <circle cx="68" cy="36" r="11" fill="none" stroke="#1E293B" strokeWidth="3.5" />
        <circle cx="68" cy="36" r="8" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
        <path
          d="M28 36 L44 36 L58 21 L40 21 Z M40 21 L38 15 M58 21 L63 14 L69 14 M58 21 L68 36"
          fill="none"
          stroke={item.frameHex}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="33" y="13" width="10" height="3.5" rx="1.5" fill="#1E293B" />
        {item.id === 'xe_dap_dao_pho' && (
          <rect x="64" y="15" width="11" height="9" rx="2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
        )}
      </svg>
    );
  }

  if (item.category === 'motorbike') {
    return (
      <svg viewBox="0 0 96 56" className="w-24 h-14 drop-shadow-sm" aria-hidden="true">
        <rect x="12" y="45" width="72" height="4" rx="2" fill="#CBD5E1" />
        <circle cx="26" cy="37" r="9.5" fill="#1E293B" />
        <circle cx="26" cy="37" r="4.5" fill="#CBD5E1" />
        <circle cx="70" cy="37" r="9.5" fill="#1E293B" />
        <circle cx="70" cy="37" r="4.5" fill="#CBD5E1" />
        <rect x="18" y="34" width="15" height="4" rx="1.5" fill="#94A3B8" />
        <path
          d="M21 25 L48 25 L56 32 L68 32 L62 16 L54 16 L50 28 L38 28 L25 20 Z"
          fill={item.frameHex}
          stroke="#0F172A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="26" y="18" width="21" height="5" rx="2" fill="#1E293B" />
        <circle cx="67" cy="17" r="3" fill="#FEF08A" stroke="#0F172A" strokeWidth="1.2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 96 56" className="w-24 h-14 drop-shadow-sm" aria-hidden="true">
      <rect x="14" y="44" width="68" height="4" rx="2" fill="#CBD5E1" />
      <rect x="20" y="29" width="56" height="8" rx="4" fill={item.frameHex} stroke="#1E293B" strokeWidth="2" />
      <rect x="26" y="31" width="44" height="3" rx="1.5" fill="#FEF08A" opacity="0.85" />
      <circle cx="29" cy="40" r="5" fill="#0F172A" />
      <circle cx="67" cy="40" r="5" fill="#0F172A" />
      <rect x="43" y="15" width="4" height="15" rx="1.5" fill="#94A3B8" />
      <rect x="37" y="13" width="16" height="4" rx="2" fill="#0F172A" />
    </svg>
  );
}

export const ShowroomModal: React.FC<ShowroomModalProps> = ({ coins, onClose }) => {
  const [filter, setFilter] = useState<MountCategory>('all');

  const visibleItems =
    filter === 'all'
      ? SHOWROOM_MOUNTS
      : SHOWROOM_MOUNTS.filter((item) => item.category === filter);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[95vw] lg:max-w-4xl max-h-[88dvh] rounded-3xl border-4 border-[#134E4A] bg-[#F8FAFC] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 2000s Saigon Modern Showroom Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#0F766E] via-[#115E59] to-[#1E3A5F] text-white border-b-2 border-[#0F172A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-300/20 border border-amber-200/50 flex items-center justify-center shrink-0">
              <Bike className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold tracking-wide text-amber-100 truncate">
                SHOWROOM · THÚ CƯỠI
              </h2>
              <p className="text-[11px] font-medium text-teal-100/90 truncate">
                Khu trưng bày xe đạp, xe máy &amp; phương tiện dạo phố Thị Trấn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/30 border border-amber-200/35 text-amber-100 font-bold text-xs tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng Showroom"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs & Coming Soon Banner */}
        <div className="px-3 sm:px-5 pt-3 pb-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/85 overflow-x-auto">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'bicycle', label: 'Xe Đạp' },
                { id: 'motorbike', label: 'Xe Máy' },
                { id: 'special', label: 'Thú Cưỡi Khác' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors ${
                  filter === tab.id
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Trạng thái · Coming soon (Sắp mở bán)</span>
          </div>
        </div>

        {/* Main Showcase Content */}
        <div className="p-3 sm:p-5 overflow-y-auto space-y-4">
          {/* Announcement Notice */}
          <div className="rounded-2xl border-2 border-teal-200 bg-gradient-to-r from-teal-50 via-white to-sky-50 px-4 py-3 flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Compass className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
                  Khu Trưng Bày Thú Cưỡi Đang Chuẩn Bị Khai Trương
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Các mẫu xe đạp, xe máy và thú cưỡi tăng tốc độ di chuyển trong Thị Trấn sẽ sớm được mở bán tại đây.
                </p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-teal-700 whitespace-nowrap shrink-0">
              Coming soon
            </span>
          </div>

          {/* 3-Column Showcase Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border-2 border-slate-200 bg-white p-3.5 flex flex-col justify-between shadow-sm hover:border-teal-300 transition-colors"
              >
                <div>
                  <div className="relative h-24 rounded-xl bg-gradient-to-b from-sky-50 via-slate-50 to-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden mb-3">
                    <MountPreviewArt item={item} />
                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                      <Lock className="w-3 h-3" />
                      Sắp mở bán
                    </span>
                  </div>

                  <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                    {item.name}
                  </h4>
                  <p className="text-[11px] font-semibold text-teal-700 mt-0.5 flex items-center gap-1">
                    <Gauge className="w-3 h-3 shrink-0" />
                    <span>
                      {item.categoryLabel} · {item.speedBonus}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <button
                  type="button"
                  disabled
                  className="mt-3 w-full py-2 px-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Coming soon</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
