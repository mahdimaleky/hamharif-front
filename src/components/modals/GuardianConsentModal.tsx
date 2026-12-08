'use client';

import { FileCheck2, Flame, ShieldCheck, Smartphone } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useGuardianConsentModal } from '@/hooks/pages/modals/useGuardianConsentModal';
import type { GuardianRelationshipResponse } from '@/types';

export interface GuardianConsentModalProps {
  relationship: GuardianRelationshipResponse | null;
  onClose: () => void;
}

/**
 * X11 — مودال تایید پیامکی اتصال والد و بارگذاری امن مدرک سرپرستی با تضمین امحای آنی (Thin View)
 */
export function GuardianConsentModal({ relationship, onClose }: GuardianConsentModalProps) {
  const controller = useGuardianConsentModal(relationship, onClose);

  if (!controller.isOpen || !controller.relationship) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تایید رضایت پیامکی و مدرک سرپرستی"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="max-h-[90dvh] w-full max-w-lg overflow-y-auto p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-hh-green" />
            <h2 className="text-lg font-extrabold text-hh-text">
              تایید اتصال و احراز سرپرستی
            </h2>
          </div>
          <button
            type="button"
            onClick={controller.closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4 text-xs leading-6">
          <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3">
            <div>
              <p className="text-sm font-bold text-hh-text">
                {controller.relationship.minorDisplayName}
              </p>
              <p className="text-hh-muted">@{controller.relationship.minorUsername}</p>
            </div>
            <Badge variant={controller.relationship.consentStatus === 'VERIFIED' ? 'green' : 'gold'}>
              {controller.relationship.consentStatus}
            </Badge>
          </div>

          {/* Step 1: 5-digit OTP Verification */}
          <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-surface p-4">
            <p className="flex items-center gap-1.5 text-sm font-bold text-hh-text">
              <Smartphone className="h-4 w-4 text-hh-cyan" />
              مرحله ۱: تایید کد پیامکی فرزند
            </p>
            <p className="mt-1 text-hh-muted">
              کد ۵ رقمی پیامک‌شده به شماره موبایل فرزند را برای ثبت رضایت دوطرفه وارد کنید.
            </p>
            <div className="mt-3 flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label="کد ۵ رقمی تایید"
                  value={controller.otpCode}
                  onChange={(e) => controller.setOtpCode(e.target.value)}
                  placeholder="مثلاً ۱۲۳۴۵"
                  maxLength={5}
                />
              </div>
              <Button
                isLoading={controller.isVerifying}
                onClick={() => void controller.handleVerifyOtp()}
              >
                تایید کد
              </Button>
            </div>
          </div>

          {/* Step 2: KYC Document + Explicit Privacy / Shredding Guarantee */}
          <div className="rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-green/10 p-4">
            <p className="flex items-center gap-1.5 text-sm font-bold text-hh-green">
              <Flame className="h-4 w-4" />
              تضمین حریم خصوصی و امحای فیزیکی مدارک (KYC Shredding)
            </p>
            <p className="mt-1 text-hh-text">
              تصویر مدرک سرپرستی (شناسنامه یا کارت ملی) صرفاً برای تطبیق هویت با دسترسی موقت محدود (`PRIVATE`) بررسی شده و{' '}
              <strong>
                بلافاصله پس از تایید یا رد توسط ادمین، فایل فیزیکی آن به صورت دائمی از سرورهای هم‌حریف امحا (حذف غیرقابل بازگشت) می‌شود
              </strong>{' '}
              و تنها هش ممیزی آن ثبت می‌گردد.
            </p>

            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-hh-green/60 bg-hh-bg/70 px-4 py-3 font-bold text-hh-text hover:border-hh-green">
              <FileCheck2 className="h-4 w-4 text-hh-green" />
              <span>
                {controller.isUploading
                  ? 'در حال بارگذاری امن مدرک...'
                  : controller.uploadedAttachmentId
                    ? 'مدرک با موفقیت ارسال و در صف ممیزی امن ثبت شد'
                    : 'انتخاب و آپلود تصویر مدرک سرپرستی'}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                disabled={controller.isUploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void controller.handleUploadKycFile(file);
                }}
              />
            </label>
          </div>

          {controller.errorMessage ? (
            <p className="font-bold text-hh-red">{controller.errorMessage}</p>
          ) : null}

          <Button variant="secondary" fullWidth onClick={controller.closeModal}>
            بستن
          </Button>
        </div>
      </Card>
    </div>
  );
}

