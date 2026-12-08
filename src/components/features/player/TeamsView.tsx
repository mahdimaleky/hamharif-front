'use client';

import { Search } from 'lucide-react';

import { EmptyState } from '@/components/shared/EmptyState';
import { CardListSkeleton } from '@/components/shared/Skeletons';
import { PlayerShell } from '@/components/shells/PlayerShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { useTeamsPage } from '@/hooks/pages/player/useTeamsPage';
import { translateStatus, translateTeamRole } from '@/lib/labels';
import { cn, toPersianDigits } from '@/lib/utils';
import type { PagedResponse, TeamResponse, TeamRoleEnum } from '@/types';

const ROLE_OPTIONS: Array<{ value: TeamRoleEnum; label: string }> = [
  { value: 'MEMBER', label: 'بازیکن اصلی' },
  { value: 'VICE_CAPTAIN', label: 'نایب کاپیتان' },
  { value: 'SUBSTITUTE', label: 'بازیکن ذخیره' },
  { value: 'COACH', label: 'مربی' },
];

export interface TeamsViewProps {
  initialTeams?: PagedResponse<TeamResponse>;
}

/**
 * M16 — تیم‌ها و کلن‌ها (Thin View)
 */
export function TeamsView({ initialTeams }: TeamsViewProps) {
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    games,
    teams,
    myTeams,
    activeTeam,
    setSelectedTeamId,
    members,
    isLoading,
    isLoadingMembers,
    isCaptain,
    inviteUserId,
    setInviteUserId,
    inviteRole,
    setInviteRole,
    isInviting,
    handleInviteMember,
    respondInvitation,
    removeMember,
    changeMemberRole,
    editTeamName,
    setEditTeamName,
    editTeamBio,
    setEditTeamBio,
    isUpdatingTeam,
    handleUpdateTeam,
    leaveTeam,
    newTeamName,
    setNewTeamName,
    newTeamTag,
    setNewTeamTag,
    newTeamGameId,
    setNewTeamGameId,
    newTeamBio,
    setNewTeamBio,
    isCreating,
    handleCreateTeam,
    pageNumber,
    totalPages,
    isFirst,
    hasNext,
    nextPage,
    prevPage,
  } = useTeamsPage(initialTeams);

  return (
    <PlayerShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-hh-text">تیم‌ها و کلن‌ها</h1>
          <p className="text-sm text-hh-muted">با تیم خودت وارد رقابت شو</p>
        </div>

        {/* Active Team Banner */}
        {activeTeam ? (
          <Card className="relative overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeTeam.logoUrl || '/images/hero-arena.png'}
              alt={activeTeam.name}
              className="h-40 w-full object-cover opacity-65"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-hh-bg via-hh-bg/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-start">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-hh-text">{activeTeam.name}</h2>
                <Badge variant="cyan" className="hh-tabular">
                  ELO {toPersianDigits(activeTeam.eloRating)}
                </Badge>
              </div>
              <p className="text-xs text-hh-muted">
                تگ: {activeTeam.tag} • کاپیتان: {activeTeam.captainDisplayName}
              </p>
            </div>
          </Card>
        ) : null}

        {/* Team Selector */}
        {myTeams.length > 0 || teams.length > 0 ? (
          <Select
            label="انتخاب تیم"
            value={activeTeam?.id ?? ''}
            onChange={(e) => setSelectedTeamId(e.target.value)}
            options={[...myTeams, ...teams.filter((t) => !myTeams.some((m) => m.id === t.id))].map(
              (team) => ({
                value: team.id,
                label: `${team.name} [${team.tag}]`,
              }),
            )}
          />
        ) : null}

        {/* Tabs: اعضا | سابقه | دعوت‌ها */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'MEMBERS', label: 'اعضا' },
              { key: 'HISTORY', label: 'سابقه' },
              { key: 'INVITES', label: 'دعوت‌ها' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'rounded-[var(--radius-sm)] border py-2.5 text-xs font-bold transition sm:text-sm',
                activeTab === tab.key
                  ? 'border-hh-purple bg-hh-raised text-hh-purple'
                  : 'border-hh-border bg-hh-surface text-hh-muted',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Members Tab */}
        {activeTab === 'MEMBERS' && activeTeam ? (
          <div className="flex flex-col gap-3">
            {isLoadingMembers ? (
              <CardListSkeleton count={3} />
            ) : members.length === 0 ? (
              <EmptyState title="عضوی ثبت نشده است" description="اعضای تیم اینجا نمایش داده می‌شوند." />
            ) : (
              members.map((member) => (
                <Card key={member.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={member.avatarUrl || '/images/avatar-cyber.png'}
                      alt={member.displayName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div className="text-start">
                      <p className="text-sm font-bold text-hh-text">{member.displayName}</p>
                      <p className="text-xs text-hh-muted">
                        {translateTeamRole(member.role)} • {translateStatus(member.status)}
                      </p>
                    </div>
                  </div>

                  {isCaptain && member.role !== 'CAPTAIN' ? (
                    <div className="flex items-center gap-2">
                      <select
                        aria-label="تغییر نقش عضو"
                        value={member.role}
                        onChange={(e) =>
                          changeMemberRole(
                            activeTeam.id,
                            member.userId,
                            e.target.value as TeamRoleEnum,
                          )
                        }
                        className="rounded-[var(--radius-sm)] border border-hh-border bg-hh-bg px-2 py-1.5 text-xs text-hh-text"
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => removeMember(activeTeam.id, member.userId)}
                      >
                        حذف
                      </Button>
                    </div>
                  ) : null}
                </Card>
              ))
            )}

            {isCaptain ? (
              <div className="flex flex-col gap-3">
                <Card className="flex flex-col gap-3 p-4">
                  <h3 className="text-sm font-bold text-hh-text">دعوت بازیکن</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="شناسه بازیکن (UUID)"
                      placeholder="User UUID"
                      dir="ltr"
                      className="text-end"
                      value={inviteUserId}
                      onChange={(e) => setInviteUserId(e.target.value)}
                    />
                    <Select
                      label="نقش در تیم"
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as TeamRoleEnum)}
                      options={ROLE_OPTIONS}
                    />
                  </div>
                  <Button fullWidth isLoading={isInviting} onClick={handleInviteMember}>
                    دعوت بازیکن
                  </Button>
                </Card>

                <Card className="flex flex-col gap-3 p-4">
                  <h3 className="text-sm font-bold text-hh-text">ویرایش اطلاعات تیم</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="نام جدید تیم (اختیاری)"
                      placeholder={activeTeam.name}
                      value={editTeamName}
                      onChange={(e) => setEditTeamName(e.target.value)}
                    />
                    <Input
                      label="توضیحات جدید تیم (اختیاری)"
                      placeholder={activeTeam.bio || 'بیوگرافی تیم'}
                      value={editTeamBio}
                      onChange={(e) => setEditTeamBio(e.target.value)}
                    />
                  </div>
                  <Button variant="secondary" isLoading={isUpdatingTeam} onClick={handleUpdateTeam}>
                    ذخیره تغییرات تیم
                  </Button>
                </Card>
              </div>
            ) : (
              <Button variant="outline" onClick={() => leaveTeam(activeTeam.id)}>
                خروج از تیم
              </Button>
            )}
          </div>
        ) : null}

        {/* History Tab */}
        {activeTab === 'HISTORY' && activeTeam ? (
          <Card className="grid grid-cols-3 gap-3 p-5 text-center">
            <div>
              <p className="text-xs text-hh-muted">کل مسابقات</p>
              <p className="hh-tabular mt-1 text-lg font-extrabold text-hh-text">
                {toPersianDigits(activeTeam.totalMatches)}
              </p>
            </div>
            <div>
              <p className="text-xs text-hh-muted">برد</p>
              <p className="hh-tabular mt-1 text-lg font-extrabold text-hh-green">
                {toPersianDigits(activeTeam.wins)}
              </p>
            </div>
            <div>
              <p className="text-xs text-hh-muted">نرخ برد</p>
              <p className="hh-tabular mt-1 text-lg font-extrabold text-hh-cyan">
                {toPersianDigits(Math.round(activeTeam.winRatePercent))}٪
              </p>
            </div>
          </Card>
        ) : null}

        {/* Invites & Search Tab */}
        {activeTab === 'INVITES' ? (
          <div className="flex flex-col gap-3">
            <Input
              placeholder="جستجوی تیم‌ها و کلن‌ها..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              startSlot={<Search className="h-4 w-4" />}
            />
            {isLoading ? (
              <CardListSkeleton count={3} />
            ) : (
              teams.map((team) => (
                <Card key={team.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="text-start">
                    <p className="text-sm font-bold text-hh-text">
                      {team.name} [{team.tag}]
                    </p>
                    <p className="hh-tabular text-xs text-hh-muted">
                      {toPersianDigits(team.memberCount)} عضو • ELO {toPersianDigits(team.eloRating)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => respondInvitation(team.id, true)}
                    >
                      پذیرش دعوت
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => respondInvitation(team.id, false)}
                    >
                      رد
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        ) : null}

        {/* Create New Team */}
        <Card className="flex flex-col gap-3 p-5">
          <h2 className="text-base font-bold text-hh-text">ساخت تیم جدید</h2>
          <Input
            label="نام تیم جدید"
            placeholder="نام ۳ تا ۵۰ کاراکتر"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
          />
          <Input
            label="تگ تیم"
            placeholder="۲ تا ۱۰ حرف لاتین (مثلاً NW)"
            dir="ltr"
            className="text-end"
            value={newTeamTag}
            onChange={(e) => setNewTeamTag(e.target.value)}
          />
          <Select
            label="بازی اصلی (اختیاری)"
            placeholder="همه بازی‌ها"
            value={newTeamGameId}
            onChange={(e) => setNewTeamGameId(e.target.value)}
            options={games.map((g) => ({ value: g.id, label: g.titleFa || g.title }))}
          />
          <Input
            label="توضیحات تیم (اختیاری)"
            placeholder="درباره تیم..."
            value={newTeamBio}
            onChange={(e) => setNewTeamBio(e.target.value)}
          />
          <Button fullWidth isLoading={isCreating} onClick={handleCreateTeam}>
            ایجاد تیم جدید
          </Button>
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

