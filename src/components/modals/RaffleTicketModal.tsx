'use client';

import { Gift, Sparkles, Ticket } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useRaffleTicketModal } from '@/hooks/pages/modals/useRaffleTicketModal';
import { formatJalaliDateTime, toPersianDigits } from '@/lib/utils';
import type { LoyaltyRaffleResponse } from '@/types';

export interface RaffleTicketModalProps {
  raffle: LoyaltyRaffleResponse | null;
  loyaltyBalance: number;
  onClose: () => void;
}

/**
 * X21 — مودال خرید بلیت گردونه و قرعه‌کشی (Thin View)
 */
export function RaffleTicketModal({
  raffle,
  loyaltyBalance,
  onClose,
}: RaffleTicketModalProps) {
  const controller = useRaffleTicketModal(raffle, loyaltyBalance, onClose);

  if (!controller.isOpen || !controller.raffle) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="شرکت در قرعه‌کشی وفاداری"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
    >
      <Card className="w-full max-w-md p-5">
        <div className="flex items-center justify-between border-b border-hh-border pb-3">
          <div className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-hh-gold" />
            <h2 className="text-lg font-extrabold text-hh-text">قرعه‌کشی وفاداری</h2>
          </div>
          <button
            type="button"
            onClick={controller.closeModal}
            className="text-sm text-hh-muted hover:text-hh-text"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {controller.issuedTicket ? (
            <div className="rounded-[var(--radius-sm)] border border-hh-green/40 bg-hh-green/10 p-4 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-hh-gold" />
              <p className="mt-2 text-base font-extrabold text-hh-green">
                بلیت قرعه‌کشی صادر شد!
              </p>
              <p className="hh-tabular mt-1 text-2xl font-extrabold text-hh-text">
                شماره #{toPersianDigits(controller.issuedTicket.ticketNumber)}
              </p>
              <p className="mt-2 text-xs text-hh-muted">
                قرعه‌کشی با سید تصادفی امن (`SecureRandom`) پس از پایان مهلت انجام می‌شود.
              </p>
            </div>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-hh-text">{controller.raffle.title}</h3>
                  <Badge variant={controller.raffle.status === 'ACTIVE' ? 'green' : 'gold'}>
                    {controller.raffle.status === 'ACTIVE' ? 'فعال' : controller.raffle.status}
                  </Badge>
                </div>
                {controller.raffle.description ? (
                  <p className="mt-1 text-xs leading-6 text-hh-muted">
                    {controller.raffle.description}
                  </p>
                ) : null}
              </div>

              <div className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg/60 p-3.5 text-xs leading-6">
                <p className="font-bold text-hh-gold">
                  جایزه: {controller.raffle.prizeDescription}
                </p>
                <p className="hh-tabular text-hh-muted">
                  هزینه هر بلیت: {toPersianDigits(controller.raffle.ticketPointsCost)} امتیاز وفاداری
                </p>
                <p className="hh-tabular text-hh-muted">
                  موجودی امتیاز شما: {toPersianDigits(controller.loyaltyBalance)} امتیاز
                </p>
                <p className="hh-tabular text-hh-muted">
                  پایان مهلت: {formatJalaliDateTime(controller.raffle.endTime)}
                </p>
                {controller.raffle.winnerTicketNumber ? (
                  <p className="hh-tabular mt-1 font-bold text-hh-cyan">
                    بلیت برنده: #{toPersianDigits(controller.raffle.winnerTicketNumber)} (Seed:{' '}
                    {controller.raffle.randomSeed ?? '-'})
                  </p>
                ) : null}
              </div>

              <Button
                fullWidth
                isLoading={controller.isPending}
                disabled={controller.raffle.status !== 'ACTIVE' || !controller.canAfford}
                onClick={() => void controller.handleBuyTicket()}
                startIcon={<Ticket className="h-4 w-4" />}
              >
                {controller.canAfford
                  ? `خرید بلیت با ${toPersianDigits(controller.raffle.ticketPointsCost)} امتیاز`
                  : 'امتیاز وفاداری کافی نیست'}
              </Button>
            </>
          )}

          <Button variant="secondary" fullWidth onClick={controller.closeModal}>
            بستن
          </Button>
        </div>
      </Card>
    </div>
  );
}
