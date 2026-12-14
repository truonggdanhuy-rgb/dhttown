import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Globe,
  HardDrive,
  KeyRound,
  LogOut,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { AvatarConfig } from '../types/avatar';
import {
  AuthResult,
  loginPlayerAccount,
  logoutPlayerAccount,
  PlayerSession,
  registerPlayerAccount,
  sanitizeCharacterName,
  updatePlayerCharacterName,
  validateCharacterNameInput,
  validatePasswordInput,
  validateUsernameInput,
} from '../engine/authService';
import { isSupabaseConfigured } from '../engine/supabaseClient';
import { getNameStickerSrc } from '../data/nameStickers';
import { AvatarCanvas } from './AvatarCanvas';

interface LobbyAuthScreenProps {
  session: PlayerSession | null;
  sessionNotice?: string | null;
  onDismissSessionNotice?: () => void;
  previewAvatarConfig: AvatarConfig;
  onAuthenticated: (result: AuthResult) => void;
  onCharacterNamed: (characterName: string) => void;
  onResetSession: () => void;
}

export const LobbyAuthScreen: React.FC<LobbyAuthScreenProps> = ({
  session,
  sessionNotice = null,
  onDismissSessionNotice,
  previewAvatarConfig,
  onAuthenticated,
  onCharacterNamed,
  onResetSession,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [charNameInput, setCharNameInput] = useState(
    session?.characterName ?? ''
  );
  const [nameError, setNameError] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);

  const onlineServerReady = isSupabaseConfigured();

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setAuthError(null);

    if (tab === 'register') {
      const uErr = validateUsernameInput(username);
      if (uErr) {
        setAuthError(uErr);
        return;
      }
      const pErr = validatePasswordInput(password);
      if (pErr) {
        setAuthError(pErr);
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Mật khẩu xác nhận chưa trùng khớp.');
        return;
      }
    } else if (!username.trim() || !password) {
      setAuthError('Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      const res =
        tab === 'register'
          ? await registerPlayerAccount(username, password)
          : await loginPlayerAccount(username, password);
      if (!res.ok || !res.session) {
        setAuthError(res.error ?? 'Không thể đăng nhập lúc này.');
        return;
      }
      onAuthenticated(res);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || savingName) return;
    setNameError(null);

    const err = validateCharacterNameInput(charNameInput);
    if (err) {
      setNameError(err);
      return;
    }

    setSavingName(true);
    try {
      const res = await updatePlayerCharacterName(session, charNameInput);
      if (!res.ok || !res.characterName) {
        setNameError(res.error ?? 'Không thể lưu tên nhân vật.');
        return;
      }
      onCharacterNamed(res.characterName);
    } finally {
      setSavingName(false);
    }
  };

  const handleSwitchAccount = async () => {
    if (session) {
      await logoutPlayerAccount(session);
    }
    setPassword('');
    setConfirmPassword('');
    setAuthError(null);
    setNameError(null);
    onResetSession();
  };

  const livePreviewName =
    sanitizeCharacterName(charNameInput) || 'TenNhanVat';
  const liveStickerSrc = getNameStickerSrc(previewAvatarConfig.nameStickerId);
  const liveNameWarning =
    charNameInput.length > 0 ? validateCharacterNameInput(charNameInput) : null;
  const activeNameWarning = nameError ?? liveNameWarning;

  return (
    <div className="relative w-dvw h-dvh overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#6CC4EE] via-[#A9E1F9] to-[#74A95B] flex items-center justify-center p-3 sm:p-6 select-none">
      {/* Crisp Pixel-Inspired Scenic Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute top-6 left-[8%] w-24 h-7 rounded-lg bg-white/75 shadow-sm" />
        <div className="absolute top-12 right-[12%] w-32 h-8 rounded-lg bg-white/70 shadow-sm" />
        <div className="absolute top-24 left-[30%] w-20 h-6 rounded-lg bg-white/55" />
        <div className="absolute bottom-0 inset-x-0 h-[34%] bg-[#6D945D] border-t-4 border-[#4F7741]" />
        <div className="absolute bottom-[28%] inset-x-0 h-10 bg-[#E6C79C]/50 border-y-2 border-[#C7A274]/40" />
      </div>

      <div className="relative z-10 w-full max-w-[440px] rounded-[24px] border-2 border-[#5D4029] bg-[#FDF6E9] shadow-[0_22px_50px_rgba(32,20,10,0.34)] overflow-hidden">
        {/* Title Banner */}
        <div className="px-5 pt-4 pb-3.5 bg-gradient-to-r from-[#2D6A4F] via-[#3B7A57] to-[#245953] text-white border-b-2 border-[#1B4332]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-[#FEF9C3]">
                DHT Town Online
              </h1>
              <p className="text-[11px] font-semibold text-emerald-100/95">
                Thị trấn sắc màu & kết nối bạn bè
              </p>
            </div>
            <div
              className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold inline-flex items-center gap-1 shrink-0 ${
                onlineServerReady
                  ? 'bg-emerald-900/55 border-emerald-300/50 text-emerald-100'
                  : 'bg-amber-900/55 border-amber-300/50 text-amber-100'
              }`}
            >
              {onlineServerReady ? (
                <>
                  <Globe className="w-3 h-3" />
                  <span>Online Server</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-3 h-3" />
                  <span>Chế độ cục bộ</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Step 2: Set In-Game Character Name */}
        {session && session.needsCharacterName ? (
          <div className="p-5 space-y-4">
            {sessionNotice && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 flex items-start justify-between gap-2"
              >
                <span>{sessionNotice}</span>
                {onDismissSessionNotice && (
                  <button
                    type="button"
                    onClick={onDismissSessionNotice}
                    className="text-amber-700 hover:text-amber-950 font-black shrink-0"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-black text-[#3D2818]">
                Đặt tên nhân vật
              </h2>
              <button
                type="button"
                onClick={() => void handleSwitchAccount()}
                className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#DBC6A6] bg-white hover:bg-[#F3E4CC] text-[#5A3D26] text-xs font-bold inline-flex items-center gap-1 shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Đổi TK</span>
              </button>
            </div>

            {/* Live Character Nameplate Preview */}
            <div className="rounded-2xl border border-[#E5D4B8] bg-gradient-to-b from-[#D7EFFD] via-[#E8F6FE] to-[#A6CE87] py-3 px-4 flex flex-col items-center justify-center relative">
              <div
                style={{
                  fontFamily: '"Nunito", "Plus Jakarta Sans", system-ui, sans-serif',
                  textShadow: '0 1px 2px rgba(15,23,42,0.36)',
                }}
                className="text-[#FEF08A] text-xs font-bold tracking-wide mb-0.5 select-none inline-flex items-center gap-1"
              >
                {liveStickerSrc && (
                  <img
                    src={liveStickerSrc}
                    alt=""
                    className="w-4 h-4 object-contain shrink-0 drop-shadow-[0_1px_1px_rgba(15,23,42,0.28)]"
                  />
                )}
                <span>{livePreviewName}</span>
              </div>
              <div className="w-20 h-24 flex items-center justify-center overflow-hidden">
                <AvatarCanvas config={previewAvatarConfig} scale={0.75} />
              </div>
            </div>

            <form onSubmit={handleNameSubmit} className="space-y-3">
              <div>
                <input
                  id="character-name-input"
                  type="text"
                  aria-label="Tên nhân vật"
                  value={charNameInput}
                  onChange={(e) => {
                    setCharNameInput(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  placeholder="Tối đa 10 chữ cái hoặc số"
                  maxLength={10}
                  autoFocus
                  className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border bg-white text-sm font-bold text-[#3D2818] placeholder:text-[#A89074] focus:outline-none focus:ring-2 ${
                    activeNameWarning
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#D4BD9B] focus:border-[#2D6A4F] focus:ring-emerald-500/20'
                  }`}
                />
              </div>

              {activeNameWarning && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800"
                >
                  {activeNameWarning}
                </div>
              )}

              <button
                type="submit"
                disabled={savingName}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#23543E] disabled:opacity-60 text-white text-sm font-extrabold shadow-sm inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
              >
                <Sparkles className="w-4 h-4" />
                <span>{savingName ? 'Đang lưu...' : 'Vào Thị Trấn'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          /* Step 1: Login / Register (No Gmail Needed) */
          <div className="p-5 space-y-4">
            {sessionNotice && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 flex items-start justify-between gap-2"
              >
                <span>{sessionNotice}</span>
                {onDismissSessionNotice && (
                  <button
                    type="button"
                    onClick={onDismissSessionNotice}
                    className="text-amber-700 hover:text-amber-950 font-black shrink-0"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFE4D2] border border-[#DFCEB2]">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setAuthError(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  tab === 'login'
                    ? 'bg-[#FFFBF4] text-[#3D2818] shadow-sm'
                    : 'text-[#6B4E35] hover:text-[#3D2818]'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Đăng nhập</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setAuthError(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  tab === 'register'
                    ? 'bg-[#FFFBF4] text-[#3D2818] shadow-sm'
                    : 'text-[#6B4E35] hover:text-[#3D2818]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Tạo tài khoản</span>
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="lobby-username"
                  className="block text-xs font-extrabold text-[#4A3423] mb-1"
                >
                  Tên tài khoản (không cần Gmail)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8D7156] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="lobby-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Ví dụ: minhanh99"
                    maxLength={20}
                    className="w-full min-h-[44px] pl-9 pr-3.5 py-2 rounded-xl border border-[#D4BD9B] bg-white text-sm font-bold text-[#3D2818] placeholder:text-[#A89074] focus:outline-none focus:border-[#2D6A4F] focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                {tab === 'register' && (
                  <p className="mt-1 text-[11px] font-medium text-[#7D5D40]">
                    3–20 ký tự chữ thường không dấu, số hoặc dấu gạch dưới (_).
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="lobby-password"
                  className="block text-xs font-extrabold text-[#4A3423] mb-1"
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    id="lobby-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      tab === 'register' ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Từ 6 ký tự trở lên"
                    maxLength={72}
                    className="w-full min-h-[44px] pl-3.5 pr-11 py-2 rounded-xl border border-[#D4BD9B] bg-white text-sm font-bold text-[#3D2818] placeholder:text-[#A89074] focus:outline-none focus:border-[#2D6A4F] focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                    }
                    onClick={() => setShowPassword((v) => !v)}
                    className="w-9 h-9 rounded-lg text-[#7D5D40] hover:bg-[#F3E4CC] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {tab === 'register' && (
                <div>
                  <label
                    htmlFor="lobby-confirm-password"
                    className="block text-xs font-extrabold text-[#4A3423] mb-1"
                  >
                    Nhập lại mật khẩu
                  </label>
                  <input
                    id="lobby-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Nhập lại mật khẩu"
                    maxLength={72}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4BD9B] bg-white text-sm font-bold text-[#3D2818] placeholder:text-[#A89074] focus:outline-none focus:border-[#2D6A4F] focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#C26A2D] hover:bg-[#A95720] disabled:opacity-60 text-white text-sm font-extrabold shadow-sm inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
              >
                <span>
                  {submitting
                    ? 'Đang xử lý...'
                    : tab === 'login'
                      ? 'Đăng nhập & Chơi ngay'
                      : 'Tạo tài khoản & Tiếp tục'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="rounded-xl border border-[#E5D4B8] bg-[#FFFBF4] px-3 py-2 text-[11px] font-medium text-[#6B4E35]">
              Tên tài khoản chỉ dùng để đăng nhập và hoàn toàn riêng tư. Tên nhân vật hiển thị trong game sẽ được tách riêng.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
