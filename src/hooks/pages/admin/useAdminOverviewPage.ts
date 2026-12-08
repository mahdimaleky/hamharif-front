'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { QUERY_KEYS, ROUTES } from '@/constants';
import {
  useCitiesQuery,
  useDistrictsQuery,
  useProvincesQuery,
} from '@/hooks/queries/useAuthQueries';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import { resolveErrorMessage, toEnglishDigits } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import { billingService, bookingService, guardianService, matchService, venueService } from '@/services';
import { useAuthSessionStore } from '@/stores/auth-session';
import { deriveAvailableWorkspaces } from '@/stores/workspace';
import type {
  RegistrationRequestStatusEnum,
  RegistrationTypeEnum,
  VenueCategoryEnum,
} from '@/types';

export type AdminOverviewTab = 'overview' | 'venues';

export function useAdminOverviewPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const isAuthenticated = Boolean(
    accessToken && user && deriveAvailableWorkspaces(user).includes('ADMIN'),
  );

  const activeTab: AdminOverviewTab =
    searchParams.get('tab') === 'venues' ? 'venues' : 'overview';

  const setActiveTab = useCallback(
    (tab: AdminOverviewTab) => {
      const target = tab === 'venues' ? `${pathname}?tab=venues` : pathname;
      router.replace(target, { scroll: false });
    },
    [pathname, router],
  );

  const [registrationTypeFilter, setRegistrationTypeFilter] = useState<
    RegistrationTypeEnum | 'ALL'
  >('ALL');
  const [registrationStatusFilter, setRegistrationStatusFilter] = useState<
    RegistrationRequestStatusEnum | 'ALL'
  >('ALL');
  const [registrationProvinceId, setRegistrationProvinceId] = useState('');
  const [registrationCityId, setRegistrationCityId] = useState('');
  const [registrationSearch, setRegistrationSearch] = useState('');
  const [registrationSort, setRegistrationSort] = useState('createdAt,desc');
  const [selectedRegistrationId, setSelectedRegistrationId] = useState<string | null>(null);
  const [rejectingRegId, setRejectingRegId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [venueSearch, setVenueSearch] = useState('');

  // Create Venue Directly by Admin Form State
  const [isCreateVenueOpen, setIsCreateVenueOpen] = useState(false);
  const [newVenueName, setNewVenueName] = useState('');
  const [newVenueCategory, setNewVenueCategory] = useState<VenueCategoryEnum>('GAMING_LOUNGE');
  const [newVenueProvinceId, setNewVenueProvinceId] = useState('');
  const [newVenueCityId, setNewVenueCityId] = useState('');
  const [newVenueDistrictId, setNewVenueDistrictId] = useState('');
  const [newVenuePhone, setNewVenuePhone] = useState('');
  const [newVenueAddress, setNewVenueAddress] = useState('');
  const [newVenueSlotMinutes, setNewVenueSlotMinutes] = useState('60');
  const [newVenueOpenTime, setNewVenueOpenTime] = useState('10:00');
  const [newVenueCloseTime, setNewVenueCloseTime] = useState('23:30');
  const [newVenueDescription, setNewVenueDescription] = useState('');
  const [newVenueAutoApprove, setNewVenueAutoApprove] = useState(true);
  const [newVenueFamilyApproved, setNewVenueFamilyApproved] = useState(false);

  // Venue Contract Quick Modal/Drawer State
  const [contractVenueId, setContractVenueId] = useState<string | null>(null);
  const [contractSheba, setContractSheba] = useState('');
  const [contractOwnerName, setContractOwnerName] = useState('');
  const [contractBankName, setContractBankName] = useState('');
  const [contractCommissionRate, setContractCommissionRate] = useState('10');

  const provincesQuery = useProvincesQuery();
  const citiesQuery = useCitiesQuery(newVenueProvinceId || undefined);
  const districtsQuery = useDistrictsQuery(newVenueCityId || undefined);
  const filterCitiesQuery = useCitiesQuery(registrationProvinceId || undefined);

  const registrationsQueryParams = useMemo(
    () => ({
      page: 0,
      size: 30,
      sort: registrationSort,
      requestType: registrationTypeFilter === 'ALL' ? undefined : registrationTypeFilter,
      status: registrationStatusFilter === 'ALL' ? undefined : registrationStatusFilter,
      cityId: registrationCityId || undefined,
      search: registrationSearch.trim() || undefined,
    }),
    [
      registrationCityId,
      registrationSearch,
      registrationSort,
      registrationStatusFilter,
      registrationTypeFilter,
    ],
  );

  const registrationsQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_PARTNER_REGISTRATIONS(registrationsQueryParams),
    queryFn: () => venueService.getAdminPartnerRegistrations(registrationsQueryParams),
    enabled: isAuthenticated,
  });

  const registrationDetailQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_PARTNER_REGISTRATION_DETAIL(selectedRegistrationId ?? ''),
    queryFn: () => venueService.getAdminPartnerRegistrationById(selectedRegistrationId!),
    enabled: Boolean(isAuthenticated && selectedRegistrationId),
  });

  const venuesQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_VENUES({
      page: 0,
      size: 30,
      search: venueSearch.trim() || undefined,
    }),
    queryFn: () =>
      venueService.getAdminVenues({
        page: 0,
        size: 30,
        search: venueSearch.trim() || undefined,
      }),
    enabled: isAuthenticated,
  });

  const pendingKycQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_GUARDIAN_KYC({ page: 0, size: 1 }),
    queryFn: () => guardianService.getAdminPendingKyc({ page: 0, size: 1 }),
    enabled: isAuthenticated,
  });

  const disputesQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_MATCH_DISPUTES({ page: 0, size: 1 }),
    queryFn: () => matchService.getAdminDisputes({ page: 0, size: 1 }),
    enabled: isAuthenticated,
  });

  const settlementsQuery = useQuery({
    queryKey: QUERY_KEYS.ADMIN_SETTLEMENTS({ page: 0, size: 1, status: 'PENDING' }),
    queryFn: () => billingService.getAdminSettlements({ page: 0, size: 1, status: 'PENDING' }),
    enabled: isAuthenticated,
  });

  const adminBookingsQuery = useQuery({
    queryKey: ['admin', 'bookings'],
    queryFn: () => bookingService.getAdminBookings({ page: 0, size: 10 }),
    enabled: isAuthenticated,
  });

  const createVenueMutation = useDomainMutation({
    mutationFn: async () => {
      const created = await venueService.createVenue({
        name: newVenueName.trim(),
        category: newVenueCategory,
        cityId: newVenueCityId,
        districtId: newVenueDistrictId || undefined,
        address: newVenueAddress.trim(),
        phoneNumbers: [toEnglishDigits(newVenuePhone.trim())],
        slotDurationMinutes: Number(toEnglishDigits(newVenueSlotMinutes)) || 60,
        openingTime: `${newVenueOpenTime}:00`,
        closingTime: `${newVenueCloseTime}:00`,
        description: newVenueDescription.trim() || undefined,
      });

      if (created?.id && newVenueAutoApprove) {
        try {
          await venueService.approveAdminVenue(created.id);
        } catch {
          // Venue created cleanly; ignore secondary step failure if already active
        }
      }
      if (created?.id && newVenueFamilyApproved) {
        try {
          await venueService.setFamilyCertification(created.id, { isFamilyApproved: true });
        } catch {
          // Ignore optional family cert failure
        }
      }
      return created;
    },
    successMessage: 'مجموعه جدید با موفقیت ثبت و در سامانه ایجاد شد.',
    onSuccess: () => {
      setNewVenueName('');
      setNewVenuePhone('');
      setNewVenueAddress('');
      setNewVenueDescription('');
      setIsCreateVenueOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'venues'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.VENUES() });
    },
  });

  const handleCreateVenue = useCallback(() => {
    if (newVenueName.trim().length < 2) {
      showToast('نام مجموعه را وارد کنید.', { variant: 'warning' });
      return;
    }
    if (!newVenueCityId) {
      showToast('استان و شهر مجموعه را انتخاب کنید.', { variant: 'warning' });
      return;
    }
    if (!newVenuePhone.trim()) {
      showToast('حداقل یک شماره تماس وارد کنید.', { variant: 'warning' });
      return;
    }
    if (newVenueAddress.trim().length < 5) {
      showToast('نشانی دقیق مجموعه را وارد کنید.', { variant: 'warning' });
      return;
    }
    createVenueMutation.mutate();
  }, [
    createVenueMutation,
    newVenueAddress,
    newVenueCityId,
    newVenueName,
    newVenuePhone,
    showToast,
  ]);

  const createContractMutation = useDomainMutation({
    mutationFn: () =>
      venueService.createVenueContract({
        venueId: contractVenueId!,
        shebaNumber: toEnglishDigits(contractSheba.trim()).toUpperCase(),
        accountOwnerName: contractOwnerName.trim(),
        bankName: contractBankName.trim() || undefined,
        commissionRate: Number(toEnglishDigits(contractCommissionRate)) || 10,
      }),
    successMessage: 'قرارداد تجاری مجموعه با موفقیت ثبت شد.',
    onSuccess: () => {
      setContractVenueId(null);
      setContractSheba('');
      setContractOwnerName('');
      setContractBankName('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'venues'] });
    },
  });

  const forceCancelBookingMutation = useDomainMutation({
    mutationFn: (bookingId: string) =>
      bookingService.forceCancelBooking(bookingId, 'لغو اضطراری توسط ادمین پلتفرم'),
    successMessage: 'رزرو با موفقیت به صورت اضطراری لغو و بازپرداخت ثبت شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] });
    },
  });

  const runJobMutation = useDomainMutation({
    mutationFn: async (job: 'HOLD_EXPIRY' | 'NO_SHOW' | 'SESSION_COMPLETE' | 'RELEASE_HOLDING') => {
      if (job === 'HOLD_EXPIRY') return bookingService.runHoldExpiryJob();
      if (job === 'NO_SHOW') return bookingService.runNoShowJob();
      if (job === 'SESSION_COMPLETE') return bookingService.runSessionCompletionJob();
      return billingService.runReleaseHoldingJob();
    },
    successMessage: 'عملیات سیستمی با موفقیت اجرا شد.',
  });

  const approveRegMutation = useDomainMutation({
    mutationFn: (id: string) => venueService.approveAdminPartnerRegistration(id),
    onSuccess: (approved) => {
      showToast(
        approved.requestType === 'STORE'
          ? 'درخواست فروشگاه تایید و فروشگاه جدید ایجاد شد.'
          : 'درخواست مجموعه تایید و سالن جدید ایجاد شد.',
        { variant: 'success' },
      );
      void queryClient.invalidateQueries({ queryKey: ['admin', 'partner-registrations'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'venues'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] });
      void queryClient.invalidateQueries({ queryKey: ['stores'] });
    },
  });

  const rejectRegMutation = useDomainMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      venueService.rejectAdminPartnerRegistration(id, { reason }),
    successMessage: 'درخواست همکاری رد شد.',
    onSuccess: () => {
      setRejectingRegId(null);
      setRejectReason('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'partner-registrations'] });
    },
  });

  const approveVenueMutation = useDomainMutation({
    mutationFn: (id: string) => venueService.approveAdminVenue(id),
    successMessage: 'مجموعه تایید و فعال شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'venues'] });
    },
  });

  const suspendVenueMutation = useDomainMutation({
    mutationFn: (id: string) =>
      venueService.suspendAdminVenue(id, 'تعلیق مدیریتی توسط ادمین'),
    successMessage: 'مجموعه معلق شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'venues'] });
    },
  });

  const familyCertMutation = useDomainMutation({
    mutationFn: ({ id, isFamilyApproved }: { id: string; isFamilyApproved: boolean }) =>
      venueService.setFamilyCertification(id, { isFamilyApproved }),
    successMessage: 'وضعیت تاییدیه خانواده مجموعه تغییر یافت.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'venues'] });
    },
  });

  const registrations = useMemo(
    () => registrationsQuery.data?.content ?? [],
    [registrationsQuery.data],
  );
  const venues = useMemo(() => venuesQuery.data?.content ?? [], [venuesQuery.data]);

  const handleRejectRegistration = useCallback(async () => {
    if (!rejectingRegId || !rejectReason.trim()) return;
    await rejectRegMutation.mutateAsync({
      id: rejectingRegId,
      reason: rejectReason.trim(),
    });
  }, [rejectReason, rejectRegMutation, rejectingRegId]);

  const firstQueryError =
    registrationsQuery.error ?? venuesQuery.error ?? adminBookingsQuery.error ?? null;

  const refetchAll = useCallback(() => {
    void registrationsQuery.refetch();
    void venuesQuery.refetch();
    void pendingKycQuery.refetch();
    void disputesQuery.refetch();
    void settlementsQuery.refetch();
    void adminBookingsQuery.refetch();
  }, [
    adminBookingsQuery,
    disputesQuery,
    pendingKycQuery,
    registrationsQuery,
    settlementsQuery,
    venuesQuery,
  ]);

  return {
    activeTab,
    setActiveTab,
    activeNavHref: activeTab === 'venues' ? `${ROUTES.ADMIN_HOME}?tab=venues` : ROUTES.ADMIN_HOME,
    registrations,
    registrationTypeFilter,
    setRegistrationTypeFilter,
    registrationStatusFilter,
    setRegistrationStatusFilter,
    registrationProvinceId,
    setRegistrationProvinceId: (id: string) => {
      setRegistrationProvinceId(id);
      setRegistrationCityId('');
    },
    registrationCityId,
    setRegistrationCityId,
    filterCities: filterCitiesQuery.data ?? [],
    registrationSearch,
    setRegistrationSearch,
    registrationSort,
    setRegistrationSort,
    selectedRegistrationId,
    setSelectedRegistrationId,
    selectedRegistrationDetail: registrationDetailQuery.data ?? null,
    isDetailLoading: registrationDetailQuery.isLoading,
    venues,
    adminBookings: adminBookingsQuery.data?.content ?? [],
    venueSearch,
    setVenueSearch,
    pendingRegistrationsCount: registrations.filter((r) => r.status === 'PENDING').length,
    pendingKycCount: pendingKycQuery.data?.totalElements ?? 0,
    openDisputesCount: disputesQuery.data?.totalElements ?? 0,
    pendingSettlementsCount: settlementsQuery.data?.totalElements ?? 0,
    isLoading:
      isAuthenticated && (registrationsQuery.isLoading || venuesQuery.isLoading),
    hasLoadError: Boolean(firstQueryError),
    loadErrorMessage: firstQueryError ? resolveErrorMessage(firstQueryError) : null,
    refetchAll,
    // Create Venue Form
    isCreateVenueOpen,
    setIsCreateVenueOpen,
    provinces: provincesQuery.data ?? [],
    cities: citiesQuery.data ?? [],
    districts: districtsQuery.data ?? [],
    newVenueProvinceId,
    setNewVenueProvinceId: (id: string) => {
      setNewVenueProvinceId(id);
      setNewVenueCityId('');
      setNewVenueDistrictId('');
    },
    newVenueCityId,
    setNewVenueCityId: (id: string) => {
      setNewVenueCityId(id);
      setNewVenueDistrictId('');
    },
    newVenueDistrictId,
    setNewVenueDistrictId,
    newVenueName,
    setNewVenueName,
    newVenueCategory,
    setNewVenueCategory,
    newVenuePhone,
    setNewVenuePhone,
    newVenueAddress,
    setNewVenueAddress,
    newVenueSlotMinutes,
    setNewVenueSlotMinutes,
    newVenueOpenTime,
    setNewVenueOpenTime,
    newVenueCloseTime,
    setNewVenueCloseTime,
    newVenueDescription,
    setNewVenueDescription,
    newVenueAutoApprove,
    setNewVenueAutoApprove,
    newVenueFamilyApproved,
    setNewVenueFamilyApproved,
    handleCreateVenue,
    // Contract Form
    contractVenueId,
    setContractVenueId,
    contractSheba,
    setContractSheba,
    contractOwnerName,
    setContractOwnerName,
    contractBankName,
    setContractBankName,
    contractCommissionRate,
    setContractCommissionRate,
    handleCreateContract: () => createContractMutation.mutate(),
    // Rejection & Actions
    rejectingRegId,
    setRejectingRegId,
    rejectReason,
    setRejectReason,
    actionPending:
      createVenueMutation.isPending ||
      createContractMutation.isPending ||
      approveRegMutation.isPending ||
      rejectRegMutation.isPending ||
      approveVenueMutation.isPending ||
      suspendVenueMutation.isPending ||
      familyCertMutation.isPending ||
      forceCancelBookingMutation.isPending ||
      runJobMutation.isPending,
    handleApproveRegistration: (id: string) => approveRegMutation.mutate(id),
    handleRejectRegistration,
    handleApproveVenue: (id: string) => approveVenueMutation.mutate(id),
    handleSuspendVenue: (id: string) => suspendVenueMutation.mutate(id),
    handleToggleFamilyCert: (id: string, nextVal: boolean) =>
      familyCertMutation.mutate({ id, isFamilyApproved: nextVal }),
    handleForceCancelBooking: (bookingId: string) => forceCancelBookingMutation.mutate(bookingId),
    handleRunMaintenanceJob: (
      job: 'HOLD_EXPIRY' | 'NO_SHOW' | 'SESSION_COMPLETE' | 'RELEASE_HOLDING',
    ) => runJobMutation.mutate(job),
  };
}

