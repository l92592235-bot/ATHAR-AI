import {useEffect, useState} from 'react';
import {Delete, Lock, ShieldCheck, X} from 'lucide-react';
import {playInteractiveSound} from '../utils/sound';

interface PinLockModalProps {
  isOpen: boolean;
  storeName: string;
  onClose: () => void;
  onVerify: (pin: string) => Promise<boolean>;
}

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function PinLockModal({
  isOpen,
  storeName,
  onClose,
  onVerify,
}: PinLockModalProps) {
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setErrorMessage(null);
      setIsVerifying(false);
    }
  }, [isOpen]);

  const handleDigit = (digit: string) => {
    if (pin.length >= 6 || isVerifying) return;
    playInteractiveSound('tap');
    setErrorMessage(null);
    setPin((prev) => prev + digit);
  };

  const handleBackspace = () => {
    if (!pin.length || isVerifying) return;
    playInteractiveSound('tap');
    setErrorMessage(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (!pin.length || isVerifying) return;
    playInteractiveSound('tap');
    setErrorMessage(null);
    setPin('');
  };

  const handleSubmit = async () => {
    if (pin.length < 4 || isVerifying) return;
    setIsVerifying(true);
    setErrorMessage(null);
    try {
      const ok = await onVerify(pin);
      if (ok) {
        playInteractiveSound('advance');
        setPin('');
      } else {
        playInteractiveSound('tap');
        setErrorMessage('الرمز السري غير صحيح. حاول مرة أخرى.');
        setPin('');
      }
    } catch {
      setErrorMessage('تعذر التحقق من الرمز السري حالياً.');
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isVerifying) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        setErrorMessage(null);
        setPin((prev) => prev.slice(0, -1));
        return;
      }
      if (e.key === 'Enter' && pin.length >= 4) {
        e.preventDefault();
        void handleSubmit();
        return;
      }
      const westernDigit = e.key.replace(/[٠-٩]/g, (d) =>
        String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)),
      );
      if (/^[0-9]$/.test(westernDigit) && pin.length < 6) {
        e.preventDefault();
        playInteractiveSound('tap');
        setErrorMessage(null);
        setPin((prev) => prev + westernDigit);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isVerifying, pin, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-lock-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-[#D4AF37]/35 bg-[#14110F] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D4AF37]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFD166]/40 bg-[#7A4D0D]/40 text-[#FFD166]">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="pin-lock-title"
                className="font-display text-xl font-bold text-[#F3E5AB]"
              >
                قفل إدارة البوث
              </h2>
              <p className="text-[11px] text-[#A69D91]">{storeName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playInteractiveSound('tap');
              onClose();
            }}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/25 text-[#A69D91] transition-colors hover:border-[#D4AF37] hover:text-[#F5EFE6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-[#E2D9CC]">
          أدخل الرمز السري (PIN) للوصول إلى إعدادات الشركة والمخزون وبيانات العملاء.
        </p>

        {/* PIN Mask Indicator */}
        <div
          dir="ltr"
          className="mt-4 flex min-h-[54px] items-center justify-center gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#0B0908] px-4 py-3"
        >
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const filled = idx < pin.length;
            const visibleSlot = idx < 4 || filled;
            if (!visibleSlot) return null;
            return (
              <span
                key={idx}
                className={`h-3.5 w-3.5 rounded-full transition-all ${
                  filled
                    ? 'scale-110 bg-[#FFD166] shadow-[0_0_10px_rgba(255,209,102,0.65)]'
                    : 'border border-[#D4AF37]/35 bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-2.5 text-center text-xs font-medium text-amber-300"
          >
            {errorMessage}
          </p>
        )}

        {/* Tactile iPad Numeric Keypad */}
        <div dir="ltr" className="mt-5 grid grid-cols-3 gap-2.5">
          {KEYPAD_DIGITS.map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="min-h-[52px] rounded-2xl border border-[#D4AF37]/25 bg-[#1B1612] text-xl font-bold tabular-nums text-[#F5EFE6] transition-all hover:border-[#D4AF37]/65 hover:bg-[#261F18] active:scale-95"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            onClick={handleClear}
            className="min-h-[52px] rounded-2xl border border-[#D4AF37]/20 bg-[#110E0C] text-xs font-semibold text-[#A69D91] transition-all hover:text-[#F5EFE6] active:scale-95"
          >
            مسح
          </button>

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="min-h-[52px] rounded-2xl border border-[#D4AF37]/25 bg-[#1B1612] text-xl font-bold tabular-nums text-[#F5EFE6] transition-all hover:border-[#D4AF37]/65 hover:bg-[#261F18] active:scale-95"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="حذف رقم"
            className="flex min-h-[52px] items-center justify-center rounded-2xl border border-[#D4AF37]/20 bg-[#110E0C] text-[#A69D91] transition-all hover:text-[#F5EFE6] active:scale-95"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          disabled={pin.length < 4 || isVerifying}
          onClick={() => void handleSubmit()}
          className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] px-5 py-2.5 text-sm font-bold text-[#1A1002] transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>{isVerifying ? 'جاري التحقق...' : 'فتح لوحة الإدارة'}</span>
        </button>
      </div>
    </div>
  );
}
