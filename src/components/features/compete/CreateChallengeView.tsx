'use client';

import { DailyQuotaLimitModal } from '@/components/modals/DailyQuotaLimitModal';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { useCreateChallengePage } from '@/hooks/pages/compete/useCreateChallengePage';
import { cn } from '@/lib/utils';
import type { MatchFormatEnum } from '@/types';

const FORMAT_OPTIONS: Array<{ value: MatchFormatEnum; label: string }> = [
  { value: 'SOLO_1V1', label: 'انفرادی ۱v۱' },
  { value: 'TEAM_VS_TEAM', label: 'تیمی' },
  { value: 'MULTI_PLAYER_FFA', label: 'چندنفره آزاد' },
];

/**
 * M18 & X18 — ساخت چالش آنلاین دوستانه و چالش رسمی حضوری (Thin View)
 */
export function CreateChallengeView() {
  const {
    mode,
    setMode,
    opponentDisplayName,
    defenderUserId,
    setDefenderUserId,
    defenderUsername,
    setDefenderUsername,
    games,
    selectedGameId,
    setSelectedGameId,
    matchFormat,
    setMatchFormat,
    venues,
    selectedVenueId,
    handleSelectVenue,
    venueResources,
    selectedResourceId,
    setSelectedResourceId,
    myTeams,
    selectedTeam1Id,
    setSelectedTeam1Id,
    taunts,
    selectedTauntId,
    setSelectedTauntId,
    dateSlotOptions,
    selectedSlotStartIso,
    setSelectedSlotStartIso,
    notes,
    setNotes,
    isSubmitting,
    handleSubmit,
    showQuotaModal,
    setShowQuotaModal,
  } = useCreateChallengePage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">
            {mode === 'OFFICIAL_VENUE' ? 'چالش رسمی حضوری' : 'ساخت چالش'}
          </h1>
          <p className="text-xs text-hh-muted">
            {mode === 'OFFICIAL_VENUE'
              ? 'پیش از ارسال، زمان و مجموعه را مشخص کن'
              : 'جزئیات چالش دوستانه آنلاین'}
          </p>
        </div>

        {opponentDisplayName ? (
          <Card className="flex items-center gap-3 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/avatar-cyber.png"
              alt={opponentDisplayName}
              className="h-12 w-12 rounded-full object-cover"
            />
            <div className="text-start">
              <p className="text-sm font-bold text-hh-text">{opponentDisplayName}</p>
              <p className="text-xs text-hh-muted">حریف انتخاب‌شده از حریف‌یابی</p>
            </div>
          </Card>
        ) : null}

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setMode('CASUAL_ONLINE')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-3 text-xs font-bold transition sm:text-sm',
              mode === 'CASUAL_ONLINE'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            دوستانه آنلاین
          </button>
          <button
            type="button"
            onClick={() => setMode('OFFICIAL_VENUE')}
            className={cn(
              'rounded-[var(--radius-sm)] border py-3 text-xs font-bold transition sm:text-sm',
              mode === 'OFFICIAL_VENUE'
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            رسمی حضوری
          </button>
        </div>

        <Card className="flex flex-col gap-4 p-5">
          <Input
            label="شناسه حریف (UUID)"
            placeholder="Defender User UUID"
            dir="ltr"
            className="text-end"
            value={defenderUserId}
            onChange={(e) => setDefenderUserId(e.target.value)}
          />

          {mode === 'OFFICIAL_VENUE' ? (
            <Input
              label="یا نام کاربری حریف"
              placeholder="nima_play"
              dir="ltr"
              className="text-end"
              value={defenderUsername}
              onChange={(e) => setDefenderUsername(e.target.value)}
            />
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="بازی"
              placeholder="انتخاب بازی"
              value={selectedGameId}
              onChange={(e) => setSelectedGameId(e.target.value)}
              options={games.map((g) => ({ value: g.id, label: g.titleFa || g.title }))}
            />
            <Select
              label="فرمت مسابقه"
              value={matchFormat}
              onChange={(e) => setMatchFormat(e.target.value as MatchFormatEnum)}
              options={FORMAT_OPTIONS}
            />
          </div>

          {matchFormat === 'TEAM_VS_TEAM' && myTeams.length > 0 ? (
            <Select
              label="تیم شما"
              placeholder="انتخاب تیم"
              value={selectedTeam1Id}
              onChange={(e) => setSelectedTeam1Id(e.target.value)}
              options={myTeams.map((t) => ({ value: t.id, label: `${t.name} [${t.tag}]` }))}
            />
          ) : null}

          {mode === 'OFFICIAL_VENUE' ? (
            <>
              <Select
                label="مجموعه میزبان"
                placeholder="انتخاب مجموعه"
                value={selectedVenueId}
                onChange={(e) => handleSelectVenue(e.target.value)}
                options={venues.map((v) => ({ value: v.id, label: v.name }))}
              />

              {venueResources.length > 0 ? (
                <Select
                  label="منبع / ایستگاه (اختیاری)"
                  placeholder="انتخاب خودکار"
                  value={selectedResourceId}
                  onChange={(e) => setSelectedResourceId(e.target.value)}
                  options={venueResources.map((r) => ({ value: r.id, label: r.name }))}
                />
              ) : null}

              <Select
                label="زمان شروع و پایان (به وقت تهران)"
                value={selectedSlotStartIso}
                onChange={(e) => setSelectedSlotStartIso(e.target.value)}
                options={dateSlotOptions.map((s) => ({ value: s.startIso, label: s.label }))}
              />

              <Select
                label="کری‌خوانی مجاز"
                placeholder="انتخاب پیام کری‌خوانی (اختیاری)"
                value={selectedTauntId}
                onChange={(e) => setSelectedTauntId(e.target.value)}
                options={taunts.map((t) => ({ value: t.id, label: t.phraseText }))}
              />
            </>
          ) : (
            <Input
              label="یادداشت چالش (اختیاری)"
              placeholder="مثلاً سرور اروپا، مچ اول..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          )}
        </Card>

        <Card className="border-hh-gold/35 p-4 text-center text-xs leading-6 text-hh-gold">
          {mode === 'CASUAL_ONLINE'
            ? 'مسابقهٔ دوستانه فقط روی امتیاز دوستانه اثر دارد؛ ELO رسمی و عنوان مجموعه تغییر نمی‌کند.'
            : 'رقابت رسمی با حضور بازیکنان در مجموعه، پرداخت سهم ۵۰٪ و ثبت نتیجه توسط داور تأیید می‌شود.'}
        </Card>

        <Button fullWidth size="lg" isLoading={isSubmitting} onClick={handleSubmit}>
          {mode === 'OFFICIAL_VENUE' ? 'ارسال دعوت حضوری' : 'ارسال چالش'}
        </Button>

        <DailyQuotaLimitModal
          isOpen={showQuotaModal}
          onClose={() => setShowQuotaModal(false)}
        />
      </div>
    </PlayerShell>
  );
}

