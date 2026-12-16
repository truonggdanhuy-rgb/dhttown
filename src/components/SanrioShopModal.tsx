import React, { useEffect, useState } from 'react';
import {
  Armchair,
  Check,
  Coins,
  Footprints,
  Gift,
  Heart,
  Lock,
  PaintBucket,
  PawPrint,
  Shirt,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BoutiqueSingleBottomItem,
  BoutiqueSingleTopItem,
  CASUAL_BOTTOM_CATALOG,
  CASUAL_TOP_CATALOG,
  FashionSetBundle,
  FIXED_COLOR_HAIR_IDS,
  FURNITURE_CATALOG,
  getAllFashionSetBundles,
  HAIR_SALON_CATALOG,
  HairSalonItem,
  TOY_SHOP_CATALOG,
  ToyShopItem,
} from '../data/catalog';
import { PET_CATALOG, PetId } from '../data/petCatalog';
import { renderFurnitureThumbDataUrl } from '../engine/furnitureRenderer';
import { loadPackManifest, subscribePackLoaded } from '../engine/packLoader';
import { getPetThumbUrl } from '../engine/petRenderer';
import { SanrioCounterId } from '../engine/sanrioStoreWorld';
import {
  BackId,
  BottomId,
  FurnitureItemId,
  HairStyleId,
  HandId,
  HeadwearId,
  SetId,
  TopId,
} from '../types/avatar';
import { MannequinThumb } from './MannequinThumb';

interface SanrioShopModalProps {
  counterId: SanrioCounterId;
  coins: number;
  // Pet Counter props
  ownedPets: PetId[];
  equippedPetId: PetId | null;
  onBuyPet: (petId: PetId) => void;
  onToggleEquipPet: (petId: PetId) => void;
  // Clothing Counter props
  ownedPresets: string[];
  ownedTops: TopId[];
  ownedBottoms: BottomId[];
  currentSetId: SetId;
  currentTopId: TopId;
  currentBottomId: BottomId;
  currentHairStyle: HairStyleId;
  onBuySetBundle: (bundle: FashionSetBundle) => void;
  onEquipSetBundle: (bundle: FashionSetBundle) => void;
  onBuyCasualTop: (item: BoutiqueSingleTopItem) => void;
  onEquipCasualTop: (topId: TopId) => void;
  onBuyCasualBottom: (item: BoutiqueSingleBottomItem) => void;
  onEquipCasualBottom: (bottomId: BottomId) => void;
  // Furniture Counter props
  houseInventoryCounts: Record<FurnitureItemId, number>;
  onBuyHouseItem: (itemId: FurnitureItemId) => void;
  // Accessories & Sanrio Hair Counter props
  ownedHands: HandId[];
  ownedBacks: BackId[];
  ownedHeadwear: HeadwearId[];
  ownedHairs: HairStyleId[];
  currentHandId: HandId;
  currentBackId: BackId;
  currentHeadwearId: HeadwearId;
  onBuyAccessory: (item: ToyShopItem) => void;
  onEquipAccessory: (item: ToyShopItem) => void;
  onBuyHair: (item: HairSalonItem) => void;
  onEquipHair: (hairId: HairStyleId) => void;
  onClose: () => void;
}

type ClothingTab = 'all' | 'melody' | 'set';
type FurnitureTab = 'all' | 'seat_table' | 'wall' | 'paint';

const COUNTER_HEADER_META: Record<
  SanrioCounterId,
  {
    title: string;
    subtitle: string;
    gradient: string;
    border: string;
    accentPill: string;
  }
> = {
  pet: {
    title: 'Quầy Thú Cưng Sanrio',
    subtitle: 'Người bạn đồng hành dễ thương độc quyền tại tiệm',
    gradient: 'from-pink-400 via-rose-400 to-emerald-400',
    border: 'border-pink-400',
    accentPill: 'bg-emerald-500 text-white',
  },
  clothing: {
    title: 'Quầy Quần Áo Sanrio',
    subtitle: 'Bộ sưu tập Melody & Set Pompompurin chính hãng',
    gradient: 'from-pink-500 via-rose-400 to-sky-400',
    border: 'border-pink-400',
    accentPill: 'bg-pink-500 text-white',
  },
  furniture: {
    title: 'Quầy Nội Thất Sanrio',
    subtitle: 'Nội thất & sơn tường sàn Hello Kitty pastel Full HD',
    gradient: 'from-sky-400 via-pink-400 to-rose-400',
    border: 'border-sky-400',
    accentPill: 'bg-sky-500 text-white',
  },
  accessories: {
    title: 'Quầy Phụ Kiện Sanrio',
    subtitle: 'Tai Hello Kitty, Mũ & Tóc nơ Pompurin & Bóng bay Sanrio',
    gradient: 'from-amber-400 via-pink-400 to-sky-400',
    border: 'border-pink-400',
    accentPill: 'bg-amber-500 text-white',
  },
};

export const SanrioShopModal: React.FC<SanrioShopModalProps> = ({
  counterId,
  coins,
  ownedPets,
  equippedPetId,
  onBuyPet,
  onToggleEquipPet,
  ownedPresets,
  ownedTops,
  ownedBottoms,
  currentSetId,
  currentTopId,
  currentBottomId,
  currentHairStyle,
  onBuySetBundle,
  onEquipSetBundle,
  onBuyCasualTop,
  onEquipCasualTop,
  onBuyCasualBottom,
  onEquipCasualBottom,
  houseInventoryCounts,
  onBuyHouseItem,
  ownedHands,
  ownedBacks,
  ownedHeadwear,
  ownedHairs,
  currentHandId,
  currentBackId,
  currentHeadwearId,
  onBuyAccessory,
  onEquipAccessory,
  onBuyHair,
  onEquipHair,
  onClose,
}) => {
  const [clothingTab, setClothingTab] = useState<ClothingTab>('all');
  const [furnitureTab, setFurnitureTab] = useState<FurnitureTab>('all');
  const [, setPackRev] = useState(0);

  useEffect(() => {
    void loadPackManifest();
    return subscribePackLoaded(() => setPackRev((v) => v + 1));
  }, []);

  const headerMeta = COUNTER_HEADER_META[counterId];

  // Compact Pet Counter (No Vet tab, bright fresh pastel pink + mint theme!)
  if (counterId === 'pet') {
    const sanrioPets = [...PET_CATALOG.filter((p) => p.shop === 'sanrio')].reverse();
    const ownedPetSet = new Set<PetId>(ownedPets);

    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px] p-3"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-[92vw] sm:max-w-md rounded-[26px] border-[3px] border-pink-400 bg-gradient-to-b from-pink-50 via-white to-emerald-50/75 shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Delicate bow & sparkle corner frame accents */}
          <div className="pointer-events-none absolute top-11 left-2.5 text-pink-300/80">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="pointer-events-none absolute top-11 right-2.5 text-emerald-300/80">
            <Heart className="w-4 h-4 fill-pink-200/70 text-pink-300" />
          </div>

          {/* Compact Header */}
          <div className="flex items-center justify-between px-3.5 py-2 bg-gradient-to-r from-pink-400 via-rose-400 to-emerald-400 text-white border-b-2 border-pink-300">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-xl bg-white/25 border border-white/50 flex items-center justify-center shrink-0">
                <PawPrint className="w-3.5 h-3.5 text-white" />
              </div>
              <h2 className="text-xs sm:text-sm font-extrabold tracking-tight truncate drop-shadow-sm">
                Quầy Pet Sanrio
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/25 border border-white/50 text-white font-extrabold text-[11px] tabular-nums">
                <Coins className="w-3 h-3 text-yellow-200" />
                <span>{coins.toLocaleString()}</span>
              </div>
              <button
                type="button"
                aria-label="Đóng quầy pet Sanrio"
                onClick={onClose}
                className="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/35 flex items-center justify-center transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Ultra-Compact Pet Body (Pet Bộ only, no Thú Y) */}
          <div className="p-3 space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800">
                <Footprints className="w-3.5 h-3.5 text-emerald-600" />
                <span>Pet Bộ Sanrio ({sanrioPets.length})</span>
              </span>
              <span className="text-[10px] font-bold text-pink-600">
                Đồng hành theo bước chân ♥
              </span>
            </div>

            <div className="space-y-2">
              {sanrioPets.map((pet) => {
                const isOwned = ownedPetSet.has(pet.id);
                const isEquipped = equippedPetId === pet.id;
                const canAfford = coins >= pet.priceCoins;
                const thumb = getPetThumbUrl(pet.id);

                return (
                  <div
                    key={pet.id}
                    className={`rounded-2xl border-2 p-2.5 flex items-center gap-3 transition-colors ${
                      isEquipped
                        ? 'border-emerald-400 bg-emerald-50/85 shadow-sm'
                        : isOwned
                          ? 'border-sky-300 bg-sky-50/75 shadow-sm'
                          : 'border-pink-200 bg-white/95 shadow-sm'
                    }`}
                  >
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-b from-emerald-100 via-sky-50 to-pink-50 border-2 border-pink-200 flex items-center justify-center p-1.5 relative shrink-0">
                      <img
                        src={thumb}
                        alt={pet.name}
                        className="w-full h-full object-contain [image-rendering:pixelated]"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[8px] font-extrabold leading-none shadow-sm">
                        Sanrio
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="text-sm font-extrabold text-slate-900 truncate">
                          {pet.name}
                        </h3>
                        {isEquipped && (
                          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[9px] font-extrabold shrink-0">
                            Đang đi
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-bold text-emerald-700">
                        {pet.breed} · Pet bộ đi 2 chân
                      </p>
                      <p className="text-[10px] text-slate-600 leading-snug line-clamp-2">
                        {pet.description}
                      </p>

                      <div className="pt-1">
                        {isOwned ? (
                          <button
                            type="button"
                            onClick={() => onToggleEquipPet(pet.id)}
                            className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                              isEquipped
                                ? 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                                : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-sm'
                            }`}
                          >
                            {isEquipped ? 'Cho nghỉ' : 'Dẫn theo'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyPet(pet.id)}
                            className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 tabular-nums transition-transform active:scale-95 ${
                              canAfford
                                ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-sm'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5 text-yellow-200 shrink-0" />
                            <span>Mua {pet.priceCoins.toLocaleString()} Xu</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Data preparation for Clothing, Furniture, Accessories
  const sanrioTops = [...CASUAL_TOP_CATALOG.filter((t) => t.shop === 'sanrio')].reverse();
  const sanrioBottoms = [...CASUAL_BOTTOM_CATALOG.filter((b) => b.shop === 'sanrio')].reverse();
  const sanrioBundles = [...getAllFashionSetBundles().filter((b) => b.shop === 'sanrio')].reverse();
  const melodyTotal = sanrioTops.length + sanrioBottoms.length;

  const sanrioFurniture = [...FURNITURE_CATALOG.filter((f) => f.shop === 'sanrio')].reverse();
  const filteredFurniture = sanrioFurniture.filter((item) => {
    if (furnitureTab === 'seat_table') {
      return item.category === 'floor';
    }
    if (furnitureTab === 'wall') return item.category === 'wall';
    if (furnitureTab === 'paint') {
      return (
        item.category === 'wall_paint' || item.category === 'floor_paint'
      );
    }
    return true;
  });

  const sanrioAccessories = [
    ...TOY_SHOP_CATALOG.filter((a) => a.shop === 'sanrio'),
  ].reverse();
  const sanrioHairs = [
    ...HAIR_SALON_CATALOG.filter((h) => h.shop === 'sanrio'),
  ].reverse();

  const ownedSetIds = new Set(ownedPresets);
  const ownedTopSet = new Set(ownedTops);
  const ownedBottomSet = new Set(ownedBottoms);
  const ownedHandSet = new Set(ownedHands);
  const ownedBackSet = new Set(ownedBacks);
  const ownedHeadSet = new Set(ownedHeadwear);
  const ownedHairSet = new Set<HairStyleId>(ownedHairs);

  const checkAccessoryOwned = (item: ToyShopItem): boolean => {
    if (item.category === 'hand') return ownedHandSet.has(item.itemId as HandId);
    if (item.category === 'back') return ownedBackSet.has(item.itemId as BackId);
    return ownedHeadSet.has(item.itemId as HeadwearId);
  };

  const checkAccessoryEquipped = (item: ToyShopItem): boolean => {
    if (item.category === 'hand') return currentHandId === item.itemId;
    if (item.category === 'back') return currentBackId === item.itemId;
    return currentHeadwearId === item.itemId;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-[94vw] sm:max-w-3xl max-h-[86dvh] rounded-3xl border-[3px] ${headerMeta.border} bg-[#FFF9FC] shadow-2xl flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bright Pastel Sanrio Header */}
        <div
          className={`flex items-center justify-between px-4 py-2.5 bg-gradient-to-r ${headerMeta.gradient} text-white border-b-2 border-pink-200/80`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/25 border border-white/50 flex items-center justify-center shrink-0">
              {counterId === 'clothing' ? (
                <Shirt className="w-4 h-4 text-white" />
              ) : counterId === 'furniture' ? (
                <Armchair className="w-4 h-4 text-white" />
              ) : (
                <Gift className="w-4 h-4 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold leading-tight truncate drop-shadow-sm">
                {headerMeta.title}
              </h2>
              <p className="hidden sm:block text-[11px] font-semibold text-white/90 truncate">
                {headerMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/25 border border-white/50 text-white font-extrabold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-200" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng quầy Sanrio"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/35 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs for Clothing or Furniture */}
        {counterId === 'clothing' && (
          <div className="px-3.5 py-2 bg-pink-50/90 border-b border-pink-200 flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: `Tất cả (${melodyTotal + sanrioBundles.length})` },
                { id: 'melody', label: `Đồ Melody (${melodyTotal})` },
                { id: 'set', label: `Set (${sanrioBundles.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setClothingTab(tab.id)}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-colors ${
                  clothingTab === tab.id
                    ? 'bg-pink-500 text-white border-pink-600 shadow-sm'
                    : 'bg-white text-pink-900 border-pink-200 hover:bg-pink-100/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {counterId === 'furniture' && (
          <div className="px-3.5 py-2 bg-sky-50/90 border-b border-sky-200 flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: `Tất cả (${sanrioFurniture.length})` },
                { id: 'seat_table', label: 'Bàn & Ghế (2)' },
                { id: 'wall', label: 'Treo tường (2)' },
                { id: 'paint', label: 'Sơn tường & sàn (2)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFurnitureTab(tab.id)}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-colors ${
                  furnitureTab === tab.id
                    ? 'bg-sky-500 text-white border-sky-600 shadow-sm'
                    : 'bg-white text-sky-900 border-sky-200 hover:bg-sky-100/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {/* CLOTHING COUNTER */}
          {counterId === 'clothing' && (
            <>
              {(clothingTab === 'all' || clothingTab === 'melody') && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-extrabold text-pink-900">
                      Trang phục My Melody
                    </h3>
                    <span className="text-[11px] font-bold text-pink-600">
                      {melodyTotal} món
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {sanrioTops.map((item) => {
                      const isOwned = ownedTopSet.has(item.id);
                      const isEquipped = isOwned && currentTopId === item.id;
                      const canAfford = coins >= item.price;
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                            isEquipped
                              ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                              : isOwned
                                ? 'border-sky-300 bg-sky-50/50'
                                : 'border-pink-200 bg-white shadow-sm'
                          }`}
                        >
                          <div className="w-full aspect-[5/6] rounded-xl border border-pink-100 bg-gradient-to-b from-pink-50 to-white relative flex items-center justify-center overflow-hidden">
                            <MannequinThumb
                              patch={{ topId: item.id }}
                              alt={item.label}
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-pink-500 text-white text-[8px] font-extrabold leading-none">
                              Áo
                            </span>
                            {isOwned && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 mb-1 text-[11px] leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[26px]">
                            {item.label}
                          </p>
                          {isOwned ? (
                            <button
                              type="button"
                              disabled={isEquipped}
                              onClick={() => onEquipCasualTop(item.id)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-500 text-white cursor-default'
                                  : 'bg-sky-500 hover:bg-sky-600 text-white'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyCasualTop(item)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                                canAfford
                                  ? 'bg-pink-500 hover:bg-pink-600 text-white shadow-sm'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3" />
                              <span>{item.price.toLocaleString()} Xu</span>
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {sanrioBottoms.map((item) => {
                      const isOwned = ownedBottomSet.has(item.id);
                      const isEquipped = isOwned && currentBottomId === item.id;
                      const canAfford = coins >= item.price;
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                            isEquipped
                              ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                              : isOwned
                                ? 'border-sky-300 bg-sky-50/50'
                                : 'border-pink-200 bg-white shadow-sm'
                          }`}
                        >
                          <div className="w-full aspect-[5/6] rounded-xl border border-pink-100 bg-gradient-to-b from-pink-50 to-white relative flex items-center justify-center overflow-hidden">
                            <MannequinThumb
                              patch={{ bottomId: item.id }}
                              alt={item.label}
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-rose-400 text-white text-[8px] font-extrabold leading-none">
                              Quần/Váy
                            </span>
                            {isOwned && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 mb-1 text-[11px] leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[26px]">
                            {item.label}
                          </p>
                          {isOwned ? (
                            <button
                              type="button"
                              disabled={isEquipped}
                              onClick={() => onEquipCasualBottom(item.id)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-500 text-white cursor-default'
                                  : 'bg-sky-500 hover:bg-sky-600 text-white'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyCasualBottom(item)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                                canAfford
                                  ? 'bg-pink-500 hover:bg-pink-600 text-white shadow-sm'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3" />
                              <span>{item.price.toLocaleString()} Xu</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {(clothingTab === 'all' || clothingTab === 'set') && (
                <section className="space-y-2 pt-1 border-t border-pink-200/80 first:border-t-0 first:pt-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-extrabold text-amber-900">
                      Set Pompompurin (Kèm tóc)
                    </h3>
                    <span className="text-[11px] font-bold text-amber-600">
                      {sanrioBundles.length} bộ
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {sanrioBundles.map((bundle) => {
                      const isOwned = ownedSetIds.has(bundle.presetId);
                      const isEquipped =
                        isOwned &&
                        currentSetId === bundle.apply.setId &&
                        (!bundle.apply.hairStyle ||
                          currentHairStyle === bundle.apply.hairStyle);
                      const canAfford = coins >= bundle.price;

                      return (
                        <div
                          key={bundle.presetId}
                          className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                            isEquipped
                              ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                              : isOwned
                                ? 'border-sky-300 bg-sky-50/50'
                                : 'border-amber-300 bg-gradient-to-b from-amber-50/75 to-white shadow-sm'
                          }`}
                        >
                          <div className="w-full aspect-[5/6] rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white relative flex items-center justify-center overflow-hidden">
                            <MannequinThumb
                              patch={bundle.apply}
                              alt={bundle.label}
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[8px] font-extrabold leading-none">
                              Set
                            </span>
                            {isOwned && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 mb-1 text-[11px] leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[26px]">
                            {bundle.label}
                          </p>
                          {isOwned ? (
                            <button
                              type="button"
                              disabled={isEquipped}
                              onClick={() => onEquipSetBundle(bundle)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-500 text-white cursor-default'
                                  : 'bg-sky-500 hover:bg-sky-600 text-white'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuySetBundle(bundle)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                                canAfford
                                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3" />
                              <span>{bundle.price.toLocaleString()} Xu</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}

          {/* FURNITURE COUNTER */}
          {counterId === 'furniture' && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {filteredFurniture.map((item) => {
                const owned = houseInventoryCounts[item.id] ?? 0;
                const isPaint =
                  item.category === 'floor_paint' ||
                  item.category === 'wall_paint';
                const isLocked = isPaint && owned >= 5;
                const canAfford = coins >= item.price && !isLocked;

                return (
                  <div
                    key={item.id}
                    title={`${item.name} — ${item.hint}`}
                    className="flex flex-col justify-between rounded-2xl border-2 border-pink-200 bg-white hover:border-sky-400 p-1.5 shadow-sm transition-colors"
                  >
                    <div>
                      <div className="w-full aspect-square rounded-xl bg-gradient-to-b from-pink-50 to-sky-50/70 border border-pink-100 flex items-center justify-center relative overflow-hidden p-1">
                        <img
                          src={renderFurnitureThumbDataUrl(item.id)}
                          alt={item.name}
                          className="pixelated max-w-[84%] max-h-[84%] object-contain"
                        />
                        {isPaint && (
                          <span className="absolute top-1 left-1 w-4 h-4 rounded-md bg-pink-500 text-white flex items-center justify-center">
                            <PaintBucket className="w-2.5 h-2.5" />
                          </span>
                        )}
                        <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-900/75 text-white text-[9px] font-bold tabular-nums">
                          {owned}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-800 line-clamp-2 min-h-[26px] text-center">
                        {item.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => onBuyHouseItem(item.id)}
                      className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 tabular-nums transition-transform active:scale-95 ${
                        isLocked
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : canAfford
                            ? 'bg-gradient-to-r from-sky-500 to-pink-500 hover:from-sky-600 hover:to-pink-600 text-white shadow-sm'
                            : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isLocked ? (
                        <>
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>Đã đủ 5</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3 h-3 shrink-0" />
                          <span>{item.price.toLocaleString()}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* ACCESSORIES COUNTER */}
          {counterId === 'accessories' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {sanrioAccessories.map((item) => {
                const isOwned = checkAccessoryOwned(item);
                const isEquipped = isOwned && checkAccessoryEquipped(item);
                const canAfford = coins >= item.price;
                const thumbPatch =
                  item.category === 'hand'
                    ? { handId: item.itemId as HandId }
                    : item.category === 'back'
                      ? { backId: item.itemId as BackId, view: 'back' as const }
                      : { headwearId: item.itemId as HeadwearId };

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col rounded-2xl border-2 p-2 transition-all ${
                      isEquipped
                        ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                        : isOwned
                          ? 'border-sky-300 bg-sky-50/50'
                          : 'border-pink-200 bg-white shadow-sm'
                    }`}
                  >
                    <div className="w-full aspect-[5/6] rounded-xl border border-pink-100 bg-gradient-to-b from-pink-50 to-amber-50/40 relative flex items-center justify-center overflow-hidden">
                      <MannequinThumb
                        patch={thumbPatch}
                        alt={item.label}
                        className="w-full h-full object-contain"
                      />
                      <span
                        className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none text-white ${
                          item.category === 'hand'
                            ? 'bg-sky-500'
                            : 'bg-pink-500'
                        }`}
                      >
                        {item.category === 'hand' ? 'Cầm tay' : 'Đội đầu'}
                      </span>
                      {isOwned && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 mb-1.5 text-xs leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[28px]">
                      {item.label}
                    </p>
                    {isOwned ? (
                      <button
                        type="button"
                        disabled={isEquipped}
                        onClick={() => onEquipAccessory(item)}
                        className={`mt-auto w-full py-1.5 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 ${
                          isEquipped
                            ? 'bg-emerald-500 text-white cursor-default'
                            : 'bg-sky-500 hover:bg-sky-600 text-white'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isEquipped ? 'Đang đeo' : 'Đeo ngay'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyAccessory(item)}
                        className={`mt-auto w-full py-1.5 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                          canAfford
                            ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-sm'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{item.price.toLocaleString()} Xu</span>
                      </button>
                    )}
                  </div>
                );
              })}

              {sanrioHairs.map((hair) => {
                const isOwned = ownedHairSet.has(hair.id);
                const isEquipped = isOwned && currentHairStyle === hair.id;
                const canAfford = coins >= hair.price;
                const genderLabel =
                  hair.gender === 'female'
                    ? 'Nữ'
                    : hair.gender === 'male'
                      ? 'Nam'
                      : 'Unisex';

                return (
                  <div
                    key={hair.id}
                    className={`flex flex-col rounded-2xl border-2 p-2 transition-all ${
                      isEquipped
                        ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                        : isOwned
                          ? 'border-sky-300 bg-sky-50/50'
                          : 'border-amber-200 bg-gradient-to-b from-amber-50/50 to-white shadow-sm'
                    }`}
                  >
                    <div className="w-full aspect-[5/6] rounded-xl border border-amber-100 bg-gradient-to-b from-amber-50 to-pink-50/40 relative flex items-center justify-center overflow-hidden">
                      <MannequinThumb
                        patch={{ hairStyle: hair.id }}
                        alt={hair.label}
                        className="w-full h-full object-contain"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none text-white bg-amber-500">
                        Tóc Sanrio
                      </span>
                      {isOwned && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[28px]">
                      {hair.label}
                    </p>
                    <p className="mb-1 text-[10px] font-medium text-slate-500 text-center truncate">
                      {FIXED_COLOR_HAIR_IDS.has(hair.id) ? `${genderLabel} · Không đổi màu` : genderLabel}
                    </p>
                    {isOwned ? (
                      <button
                        type="button"
                        disabled={isEquipped}
                        onClick={() => onEquipHair(hair.id)}
                        className={`mt-auto w-full py-1.5 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 ${
                          isEquipped
                            ? 'bg-emerald-500 text-white cursor-default'
                            : 'bg-sky-500 hover:bg-sky-600 text-white'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isEquipped ? 'Đang để' : 'Đổi tóc'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyHair(hair)}
                        className={`mt-auto w-full py-1.5 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                          canAfford
                            ? 'bg-gradient-to-r from-amber-500 to-pink-500 hover:from-amber-600 hover:to-pink-600 text-white shadow-sm'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{hair.price.toLocaleString()} Xu</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
