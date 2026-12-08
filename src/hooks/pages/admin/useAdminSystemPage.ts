'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { QUERY_KEYS, ROUTES } from '@/constants';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { resolveErrorMessage } from '@/lib/utils';
import { cmsService, configService, seoService, supportService } from '@/services';
import { useAuthSessionStore } from '@/stores/auth-session';
import { deriveAvailableWorkspaces } from '@/stores/workspace';
import type {
  AdPlacementEnum,
  ConfigCategoryEnum,
  LandingSectionTypeEnum,
  TicketStatusEnum,
} from '@/types';

export type AdminSystemTab = 'support' | 'ads' | 'cms' | 'configs_seo';

export function useAdminSystemPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const isAuthenticated = Boolean(
    accessToken && user && deriveAvailableWorkspaces(user).includes('ADMIN'),
  );

  const rawTab = searchParams.get('tab');
  const activeTab: AdminSystemTab =
    rawTab === 'ads' || rawTab === 'cms' || rawTab === 'configs_seo' ? rawTab : 'support';

  const setActiveTab = useCallback(
    (tab: AdminSystemTab) => {
      router.replace(`${pathname}?tab=${tab}`, { scroll: false });
    },
    [pathname, router],
  );

  // A09: Admin Support Ticketing + Confidential Internal Note
  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [assignAdminId, setAssignAdminId] = useState('');

  // A10: Campaigns & Banners
  const [sponsorName, setSponsorName] = useState('');
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [bannerPlacement, setBannerPlacement] = useState<AdPlacementEnum>('LANDING_HERO_TOP');
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerTargetUrl, setBannerTargetUrl] = useState('/');

  // A11: Headless Landing CMS
  const [sectionKey, setSectionKey] = useState('');
  const [sectionType, setSectionType] = useState<LandingSectionTypeEnum>('FEATURE_CARDS');
  const [sectionTitle, setSectionTitle] = useState('');
  const [sectionSubtitle, setSectionSubtitle] = useState('');

  // A12: Runtime Business Configs
  const [configCategoryFilter, setConfigCategoryFilter] = useState<ConfigCategoryEnum | 'ALL'>('ALL');
  const [editingConfigKey, setEditingConfigKey] = useState<string | null>(null);
  const [editingConfigValue, setEditingConfigValue] = useState('');

  const ticketsQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_TICKETS({ page: 0, size: 20 }),
    queryFn: () => supportService.getAdminTickets({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });

  const ticketDetailQuery = useQuery({
    queryKey: ['admin', 'support', 'tickets', selectedTicketId],
    queryFn: () => supportService.getAdminTicketById(selectedTicketId),
    enabled: isAuthenticated && Boolean(selectedTicketId),
  });

  const campaignsQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_CAMPAIGNS({ page: 0, size: 20 }),
    queryFn: () => cmsService.getAdminCampaigns({ page: 0, size: 20 }),
    enabled: isAuthenticated,
  });

  const bannersQuery = useQuery({
    queryKey: ['admin', 'cms', 'banners', selectedCampaignId],
    queryFn: () => cmsService.getCampaignBanners(selectedCampaignId),
    enabled: isAuthenticated && Boolean(selectedCampaignId),
  });

  const landingSectionsQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_LANDING_SECTIONS,
    queryFn: () => cmsService.getAdminLandingSections(),
    enabled: isAuthenticated,
  });

  const configsQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_CONFIGS(
      configCategoryFilter === 'ALL' ? undefined : configCategoryFilter,
    ),
    queryFn: () =>
      configService.getAdminConfigs(
        configCategoryFilter === 'ALL' ? undefined : configCategoryFilter,
      ),
    enabled: isAuthenticated,
  });

  const landingSeoQuery = useQuery({
    queryKey: ['admin', 'seo', 'landing'],
    queryFn: () => seoService.getLandingSeo(),
    enabled: isAuthenticated,
  });

  // Mutations
  const replyTicketMutation = useDomainMutation({
    mutationFn: () =>
      supportService.replyAdminTicket(selectedTicketId, {
        body: replyBody.trim(),
        internalNote: isInternalNote,
      }),
    successMessage: isInternalNote
      ? 'یادداشت محرمانه سازمانی در تیکت ثبت شد.'
      : 'پاسخ ادمین به کاربر ارسال شد.',
    onSuccess: () => {
      setReplyBody('');
      void queryClient.invalidateQueries({
        queryKey: ['admin', 'support', 'tickets', selectedTicketId],
      });
    },
  });

  const updateTicketStatusMutation = useDomainMutation({
    mutationFn: (status: TicketStatusEnum) =>
      supportService.updateAdminTicketStatus(selectedTicketId, { status }),
    successMessage: 'وضعیت تیکت تغییر یافت.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'support', 'tickets'] });
    },
  });

  const assignTicketMutation = useDomainMutation({
    mutationFn: () =>
      supportService.assignAdminTicket(selectedTicketId, {
        assignedAdminId: assignAdminId.trim(),
      }),
    successMessage: 'تیکت به کارشناس ادمین ارجاع داده شد.',
    onSuccess: () => {
      setAssignAdminId('');
      void queryClient.invalidateQueries({
        queryKey: ['admin', 'support', 'tickets', selectedTicketId],
      });
    },
  });

  const reorderSectionsMutation = useDomainMutation({
    mutationFn: (sectionIdsInOrder: string[]) =>
      cmsService.reorderAdminLandingSections({ sectionIdsInOrder }),
    successMessage: 'چیدمان سکشن‌های لندینگ به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN_LANDING_SECTIONS });
    },
  });

  const createCampaignMutation = useDomainMutation({
    mutationFn: () => {
      const now = Date.now();
      return cmsService.createAdminCampaign({
        sponsorName: sponsorName.trim(),
        startsAt: new Date(now).toISOString(),
        endsAt: new Date(now + 30 * 86400000).toISOString(),
      });
    },
    successMessage: 'کمپین تبلیغاتی جدید ایجاد شد.',
    onSuccess: (created) => {
      setSponsorName('');
      setSelectedCampaignId(created.id);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'campaigns'] });
    },
  });

  const createBannerMutation = useDomainMutation({
    mutationFn: () =>
      cmsService.createAdminBanner({
        campaignId: selectedCampaignId,
        placement: bannerPlacement,
        title: bannerTitle.trim() || undefined,
        targetUrl: bannerTargetUrl.trim() || undefined,
        isActive: true,
      }),
    successMessage: 'بنر تبلیغاتی در اسلات انتخابی منتشر شد.',
    onSuccess: () => {
      setBannerTitle('');
      void queryClient.invalidateQueries({
        queryKey: ['admin', 'cms', 'banners', selectedCampaignId],
      });
    },
  });

  const deleteBannerMutation = useDomainMutation({
    mutationFn: (bannerId: string) => cmsService.deleteAdminBanner(bannerId),
    successMessage: 'بنر حذف شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['admin', 'cms', 'banners', selectedCampaignId],
      });
    },
  });

  const createSectionMutation = useDomainMutation({
    mutationFn: () =>
      cmsService.createAdminLandingSection({
        sectionKey: sectionKey.trim().toLowerCase(),
        sectionType,
        title: sectionTitle.trim() || undefined,
        subtitle: sectionSubtitle.trim() || undefined,
        isActive: true,
      }),
    successMessage: 'سکشن لندینگ پیج در Headless CMS ایجاد شد.',
    onSuccess: () => {
      setSectionKey('');
      setSectionTitle('');
      setSectionSubtitle('');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN_LANDING_SECTIONS });
    },
  });

  const deleteSectionMutation = useDomainMutation({
    mutationFn: (id: string) => cmsService.deleteAdminLandingSection(id),
    successMessage: 'سکشن حذف شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN_LANDING_SECTIONS });
    },
  });

  const updateConfigMutation = useDomainMutation({
    mutationFn: () =>
      configService.updateAdminConfig(editingConfigKey!, {
        configValue: editingConfigValue.trim(),
      }),
    successMessage: 'متغیر بیزینس هم‌حریف به‌روزرسانی شد.',
    onSuccess: () => {
      setEditingConfigKey(null);
      setEditingConfigValue('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'configs'] });
    },
  });

  const firstError =
    ticketsQuery.error ??
    campaignsQuery.error ??
    landingSectionsQuery.error ??
    configsQuery.error ??
    null;

  return {
    activeTab,
    setActiveTab,
    activeNavHref:
      activeTab === 'configs_seo'
        ? `${ROUTES.ADMIN_HOME}/system?tab=cms`
        : `${ROUTES.ADMIN_HOME}/system?tab=${activeTab}`,
    hasLoadError: Boolean(firstError),
    loadErrorMessage: firstError ? resolveErrorMessage(firstError) : null,
    refetchAll: () => {
      void ticketsQuery.refetch();
      void campaignsQuery.refetch();
      void landingSectionsQuery.refetch();
      void configsQuery.refetch();
    },
    tickets: useMemo(() => ticketsQuery.data?.content ?? [], [ticketsQuery.data]),
    selectedTicketId,
    setSelectedTicketId,
    ticketDetail: ticketDetailQuery.data ?? null,
    replyBody,
    setReplyBody,
    isInternalNote,
    setIsInternalNote,
    assignAdminId,
    setAssignAdminId,
    handleAssignTicket: () => {
      if (selectedTicketId && assignAdminId.trim()) assignTicketMutation.mutate();
    },
    handleReplyTicket: () => replyTicketMutation.mutate(),
    handleUpdateTicketStatus: (status: TicketStatusEnum) =>
      updateTicketStatusMutation.mutate(status),
    campaigns: useMemo(() => campaignsQuery.data?.content ?? [], [campaignsQuery.data]),
    selectedCampaignId,
    setSelectedCampaignId,
    banners: bannersQuery.data ?? [],
    sponsorName,
    setSponsorName,
    bannerPlacement,
    setBannerPlacement,
    bannerTitle,
    setBannerTitle,
    bannerTargetUrl,
    setBannerTargetUrl,
    handleCreateCampaign: () => createCampaignMutation.mutate(),
    handleCreateBanner: () => createBannerMutation.mutate(),
    handleDeleteBanner: (id: string) => deleteBannerMutation.mutate(id),
    landingSections: landingSectionsQuery.data ?? [],
    sectionKey,
    setSectionKey,
    sectionType,
    setSectionType,
    sectionTitle,
    setSectionTitle,
    sectionSubtitle,
    setSectionSubtitle,
    handleCreateSection: () => createSectionMutation.mutate(),
    handleDeleteSection: (id: string) => deleteSectionMutation.mutate(id),
    handleMoveSectionUp: (index: number) => {
      const list = landingSectionsQuery.data ?? [];
      if (index <= 0 || index >= list.length) return;
      const reordered = [...list];
      const item = reordered[index];
      const prev = reordered[index - 1];
      if (!item || !prev) return;
      reordered[index - 1] = item;
      reordered[index] = prev;
      reorderSectionsMutation.mutate(reordered.map((s) => s.id));
    },
    configs: configsQuery.data ?? [],
    configCategoryFilter,
    setConfigCategoryFilter,
    editingConfigKey,
    setEditingConfigKey,
    editingConfigValue,
    setEditingConfigValue,
    handleSaveConfig: () => updateConfigMutation.mutate(),
    landingSeo: landingSeoQuery.data ?? null,
    isLoading:
      ticketsQuery.isLoading ||
      campaignsQuery.isLoading ||
      landingSectionsQuery.isLoading ||
      configsQuery.isLoading,
    actionPending:
      replyTicketMutation.isPending ||
      createCampaignMutation.isPending ||
      createBannerMutation.isPending ||
      createSectionMutation.isPending ||
      updateConfigMutation.isPending,
  };
}

