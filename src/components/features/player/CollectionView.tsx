'use client';

import { Star } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ImageCard } from '@/components/ui/ImageCard';
import { useCollectionPage } from '@/hooks/pages/player/useCollectionPage';
import { cn, toPersianDigits } from '@/lib/utils';

/**
 * M27 — کلکسیون تأییدشده (VerifiedCollection) (Thin View)
 */
export function CollectionView() {
  const {
    games,
    selectedGameId,
    setSelectedGameId,
    items,
    isLoading,
    pageNumber,
    totalPages,
    isFirst,
    hasNext,
    nextPage,
    prevPage,
    isToggling,
    handleToggleFeatured,
  } = useCollectionPage();

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">کلکسیون تأییدشده</h1>
          <p className="text-sm text-hh-muted">دارایی‌های واقعی، سابقهٔ قابل اعتماد</p>
        </div>

        <Card className="relative overflow-hidden p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/trophy-compete.png"
            alt="کلکسیون تأییدشده"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="relative z-10 text-start">
            <h2 className="text-xl font-extrabold text-hh-text">ویترین کلکسیون</h2>
            <p className="mt-1 text-xs text-hh-muted">تأییدشده از خریدهای تکمیل‌شده</p>
          </div>
        </Card>

        {/* Game Filter Chips */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedGameId('')}
            className={cn(
              'rounded-[var(--radius-sm)] border px-3.5 py-2 text-xs font-bold transition',
              selectedGameId === ''
                ? 'border-hh-purple bg-hh-raised text-hh-purple'
                : 'border-hh-border bg-hh-surface text-hh-muted',
            )}
          >
            همه
          </button>
          {games.slice(0, 4).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGameId(g.id)}
              className={cn(
                'rounded-[var(--radius-sm)] border px-3.5 py-2 text-xs font-bold transition',
                selectedGameId === g.id
                  ? 'border-hh-purple bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted',
              )}
            >
              {g.titleFa || g.title}
            </button>
          ))}
        </div>

        {isLoading ? (
          <CardListSkeleton count={3} />
        ) : items.length === 0 ? (
          <EmptyState
            title="آیتمی در کلکسیون ثبت نشده است"
            description="دارایی جدید پس از تکمیل سفارش و تایید تحویل به صورت خودکار اضافه می‌شود."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((item) => (
              <ImageCard
                key={item.id}
                title={item.itemTitle}
                subtitle={`${item.storeName} • ${item.itemType}`}
                imageUrl={item.itemCoverUrl || '/images/shop-gear.png'}
                badge={
                  item.verifiedPurchaseBadge ? (
                    <Badge variant="green">خرید تأییدشده ✓</Badge>
                  ) : null
                }
                footer={
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-hh-green">
                      {item.featured ? 'منتخب در پاسپورت' : 'نمایش عادی'}
                    </span>
                    <Button
                      size="sm"
                      variant={item.featured ? 'secondary' : 'outline'}
                      disabled={isToggling}
                      onClick={() => handleToggleFeatured(item.id)}
                      startIcon={
                        <Star
                          className={cn(
                            'h-3.5 w-3.5',
                            item.featured ? 'fill-hh-gold text-hh-gold' : '',
                          )}
                        />
                      }
                    >
                      {item.featured ? 'برداشتن پین' : 'پین در پاسپورت'}
                    </Button>
                  </div>
                }
              />
            ))}
          </div>
        )}

        <Card className="p-3.5 text-center text-xs text-hh-cyan">
          دارایی جدید پس از تکمیل سفارش و پرداخت نهایی اضافه می‌شود.
        </Card>

        {totalPages > 1 ? (
          <div className="flex items-center justify-center gap-4">
            <Button variant="secondary" size="sm" disabled={isFirst} onClick={prevPage}>
              قبلی
            </Button>
            <span className="hh-tabular text-xs text-hh-muted">
              {toPersianDigits(pageNumber + 1)} از {toPersianDigits(totalPages)}
            </span>
            <Button variant="secondary" size="sm" disabled={!hasNext} onClick={nextPage}>
              بعدی
            </Button>
          </div>
        ) : null}
      </div>
    </PlayerShell>
  );
}

