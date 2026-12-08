'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import { QUERY_KEYS } from '@/constants';
import { useCitiesQuery, useProvincesQuery } from '@/hooks/queries/useAuthQueries';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import {
  useCreateVenueMutation,
  useCreateVenueResourceMutation,
  useGamesQuery,
  useMyVenuesQuery,
  useUpdateHappyHourMutation,
} from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import { toEnglishDigits } from '@/lib/utils';
import { venueService } from '@/services';
import { useAuthSessionStore } from '@/stores/auth-session';
import { deriveAvailableWorkspaces } from '@/stores/workspace';
import type { EquipmentTypeEnum, ResourceStatusEnum, VenueCategoryEnum } from '@/types';

export function useVenueOwnerOverviewPage() {
  const queryClient = useQueryClient();
  const { activeVenueId, switchVenue } = useWorkspace();
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const user = useAuthSessionStore((s) => s.user);
  const canManageVenues = Boolean(
    accessToken && user && deriveAvailableWorkspaces(user).includes('VENUE_OWNER'),
  );

  const myVenuesQuery = useMyVenuesQuery({ page: 0, size: 20 }, canManageVenues);
  const myVenues = useMemo(() => myVenuesQuery.data?.content ?? [], [myVenuesQuery.data]);

  const effectiveVenueId = useMemo(() => {
    if (activeVenueId && myVenues.some((v) => v.id === activeVenueId)) {
      return activeVenueId;
    }
    return myVenues[0]?.id ?? activeVenueId ?? '';
  }, [activeVenueId, myVenues]);

  const activeVenueSummary = useMemo(
    () => myVenues.find((v) => v.id === effectiveVenueId) ?? myVenues[0] ?? null,
    [effectiveVenueId, myVenues],
  );

  const resourcesQuery = useQuery({
    queryKey: ['venue-management', effectiveVenueId, 'resources'],
    queryFn: () => venueService.getManagementResources(effectiveVenueId),
    enabled: Boolean(effectiveVenueId),
  });

  const happyHourQuery = useQuery({
    queryKey: ['venue-management', effectiveVenueId, 'happy-hour'],
    queryFn: () => venueService.getManagementHappyHour(effectiveVenueId),
    enabled: Boolean(effectiveVenueId),
  });

  const attachmentsQuery = useQuery({
    queryKey: ['venue-management', effectiveVenueId, 'attachments'],
    queryFn: () => venueService.getManagementAttachments(effectiveVenueId),
    enabled: Boolean(effectiveVenueId),
  });

  const gamesQuery = useGamesQuery();
  const provincesQuery = useProvincesQuery();
  const [selectedProvinceId, setSelectedProvinceId] = useState('');
  const citiesQuery = useCitiesQuery(selectedProvinceId || undefined);

  // Create Venue Form
  const [isCreateVenueOpen, setIsCreateVenueOpen] = useState(false);
  const [venueName, setVenueName] = useState('');
  const [venueCategory, setVenueCategory] = useState<VenueCategoryEnum>('GAMING_LOUNGE');
  const [venueCityId, setVenueCityId] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [venuePhone, setVenuePhone] = useState('');

  // Create Resource Form
  const [resourceNumber, setResourceNumber] = useState('');
  const [resourceName, setResourceName] = useState('');
  const [equipmentType, setEquipmentType] = useState<EquipmentTypeEnum>('PS5');
  const [hourlyRateToman, setHourlyRateToman] = useState('180000');
  const [totalUnits, setTotalUnits] = useState('1');
  const [maxCapacity, setMaxCapacity] = useState('4');

  // Add Game to Resource
  const [gameResourceId, setGameResourceId] = useState('');
  const [selectedGameId, setSelectedGameId] = useState('');

  // Happy Hour Form
  const [hhEnabled, setHhEnabled] = useState(true);
  const [hhStartTime, setHhStartTime] = useState('10:00');
  const [hhEndTime, setHhEndTime] = useState('15:00');
  const [hhDiscountPercent, setHhDiscountPercent] = useState('20');

  // Edit Venue Info Form (V01)
  const [editVenueName, setEditVenueName] = useState('');
  const [editVenueDescription, setEditVenueDescription] = useState('');
  const [editVenueOpening, setEditVenueOpening] = useState('10:00');
  const [editVenueClosing, setEditVenueClosing] = useState('23:59');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const createVenueMutation = useCreateVenueMutation();
  const createResourceMutation = useCreateVenueResourceMutation(effectiveVenueId);
  const updateHappyHourMutation = useUpdateHappyHourMutation(effectiveVenueId);

  const deleteResourceMutation = useDomainMutation({
    mutationFn: (resourceId: string) => venueService.deleteResource(effectiveVenueId, resourceId),
    successMessage: 'ایستگاه حذف شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'resources'],
      });
    },
  });

  const toggleResourceStatusMutation = useDomainMutation({
    mutationFn: ({ resourceId, status }: { resourceId: string; status: ResourceStatusEnum }) =>
      venueService.updateResource(effectiveVenueId, resourceId, { status }),
    successMessage: 'وضعیت ایستگاه به‌روزرسانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'resources'],
      });
    },
  });

  const addResourceGameMutation = useDomainMutation({
    mutationFn: ({ resourceId, gameId }: { resourceId: string; gameId: string }) =>
      venueService.addResourceGame(effectiveVenueId, resourceId, { resourceId, gameId }),
    successMessage: 'بازی به ایستگاه متصل شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'resources'],
      });
    },
  });

  const removeResourceGameMutation = useDomainMutation({
    mutationFn: ({ resourceId, gameId }: { resourceId: string; gameId: string }) =>
      venueService.removeResourceGame(effectiveVenueId, resourceId, gameId),
    successMessage: 'بازی از ایستگاه جدا شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'resources'],
      });
    },
  });

  const updateVenueMutation = useDomainMutation({
    mutationFn: () =>
      venueService.updateVenue(effectiveVenueId, {
        name: editVenueName.trim() || undefined,
        description: editVenueDescription.trim() || undefined,
        openingTime: editVenueOpening.length === 5 ? `${editVenueOpening}:00` : editVenueOpening,
        closingTime: editVenueClosing.length === 5 ? `${editVenueClosing}:00` : editVenueClosing,
      }),
    successMessage: 'اطلاعات شعبه به‌روزرسانی شد.',
    onSuccess: () => {
      setEditVenueName('');
      setEditVenueDescription('');
      void queryClient.invalidateQueries({ queryKey: ['venue-management'] });
    },
  });

  const setPrimaryAttachmentMutation = useDomainMutation({
    mutationFn: (attachmentId: string) =>
      venueService.setPrimaryVenueAttachment(effectiveVenueId, attachmentId),
    successMessage: 'تصویر اصلی مجموعه تغییر یافت.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'attachments'],
      });
    },
  });

  const deleteAttachmentMutation = useDomainMutation({
    mutationFn: (attachmentId: string) =>
      venueService.deleteVenueAttachment(effectiveVenueId, attachmentId),
    successMessage: 'تصویر از گالری شعبه حذف شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['venue-management', effectiveVenueId, 'attachments'],
      });
    },
  });

  const handleUploadVenuePhoto = useCallback(
    async (file: File) => {
      if (!effectiveVenueId) return;
      setIsUploadingPhoto(true);
      try {
        await venueService.uploadVenueAttachment(effectiveVenueId, {
          file,
          attachmentType: 'VENUE_GALLERY',
          isPrimary: (attachmentsQuery.data ?? []).length === 0,
        });
        void queryClient.invalidateQueries({
          queryKey: ['venue-management', effectiveVenueId, 'attachments'],
        });
      } finally {
        setIsUploadingPhoto(false);
      }
    },
    [attachmentsQuery.data, effectiveVenueId, queryClient],
  );

  const hourlyRateIrrPreview = useMemo(() => {
    const val = Number(toEnglishDigits(hourlyRateToman));
    return Number.isFinite(val) && val > 0 ? Math.round(val * 10) : 0;
  }, [hourlyRateToman]);

  const handleCreateVenue = useCallback(async () => {
    if (!venueName.trim() || !venueCityId || !venueAddress.trim() || !venuePhone.trim()) return;
    const created = await createVenueMutation.mutateAsync({
      name: venueName.trim(),
      category: venueCategory,
      cityId: venueCityId,
      address: venueAddress.trim(),
      phoneNumbers: [toEnglishDigits(venuePhone.trim())],
    });
    switchVenue(created.id);
    setVenueName('');
    setVenueAddress('');
    setVenuePhone('');
    setIsCreateVenueOpen(false);
  }, [
    createVenueMutation,
    switchVenue,
    venueAddress,
    venueCategory,
    venueCityId,
    venueName,
    venuePhone,
  ]);

  const handleCreateResource = useCallback(async () => {
    if (!effectiveVenueId || !resourceNumber.trim() || !resourceName.trim()) return;
    const units = Math.max(1, Number(toEnglishDigits(totalUnits)) || 1);
    const maxCap = Math.max(1, Number(toEnglishDigits(maxCapacity)) || 2);
    await createResourceMutation.mutateAsync({
      resourceNumber: resourceNumber.trim(),
      name: resourceName.trim(),
      equipmentType,
      totalUnits: units,
      activeUnits: units,
      bookableUnits: units,
      minCapacity: 1,
      maxCapacity: maxCap,
      baseHourlyRateIrr: Math.max(10000, hourlyRateIrrPreview),
    });
    setResourceNumber('');
    setResourceName('');
    void queryClient.invalidateQueries({
      queryKey: ['venue-management', effectiveVenueId, 'resources'],
    });
  }, [
    createResourceMutation,
    effectiveVenueId,
    equipmentType,
    hourlyRateIrrPreview,
    maxCapacity,
    queryClient,
    resourceName,
    resourceNumber,
    totalUnits,
  ]);

  const handleAttachGame = useCallback(async () => {
    if (!effectiveVenueId || !gameResourceId || !selectedGameId) return;
    await addResourceGameMutation.mutateAsync({
      resourceId: gameResourceId,
      gameId: selectedGameId,
    });
    setSelectedGameId('');
  }, [addResourceGameMutation, effectiveVenueId, gameResourceId, selectedGameId]);

  const handleSaveHappyHour = useCallback(async () => {
    if (!effectiveVenueId) return;
    await updateHappyHourMutation.mutateAsync({
      isEnabled: hhEnabled,
      startTime: hhStartTime.length === 5 ? `${hhStartTime}:00` : hhStartTime,
      endTime: hhEndTime.length === 5 ? `${hhEndTime}:00` : hhEndTime,
      discountPercentage: Number(toEnglishDigits(hhDiscountPercent)) || 15,
    });
    void queryClient.invalidateQueries({
      queryKey: ['venue-management', effectiveVenueId, 'happy-hour'],
    });
  }, [
    effectiveVenueId,
    hhDiscountPercent,
    hhEnabled,
    hhEndTime,
    hhStartTime,
    queryClient,
    updateHappyHourMutation,
  ]);

  return {
    myVenues,
    effectiveVenueId,
    activeVenueSummary,
    switchVenue,
    resources: resourcesQuery.data ?? [],
    attachments: attachmentsQuery.data ?? [],
    happyHour: happyHourQuery.data ?? null,
    games: gamesQuery.data ?? [],
    provinces: provincesQuery.data ?? [],
    selectedProvinceId,
    setSelectedProvinceId,
    cities: citiesQuery.data ?? [],
    isLoading: myVenuesQuery.isLoading || resourcesQuery.isLoading,
    // Create Venue
    isCreateVenueOpen,
    setIsCreateVenueOpen,
    venueName,
    setVenueName,
    venueCategory,
    setVenueCategory,
    venueCityId,
    setVenueCityId,
    venueAddress,
    setVenueAddress,
    venuePhone,
    setVenuePhone,
    createVenuePending: createVenueMutation.isPending,
    handleCreateVenue,
    // Resource
    resourceNumber,
    setResourceNumber,
    resourceName,
    setResourceName,
    equipmentType,
    setEquipmentType,
    hourlyRateToman,
    setHourlyRateToman,
    hourlyRateIrrPreview,
    totalUnits,
    setTotalUnits,
    maxCapacity,
    setMaxCapacity,
    createResourcePending: createResourceMutation.isPending,
    handleCreateResource,
    handleDeleteResource: (id: string) => deleteResourceMutation.mutate(id),
    handleToggleResourceStatus: (resourceId: string, status: ResourceStatusEnum) =>
      toggleResourceStatusMutation.mutate({ resourceId, status }),
    // Game attach
    gameResourceId,
    setGameResourceId,
    selectedGameId,
    setSelectedGameId,
    attachGamePending: addResourceGameMutation.isPending,
    handleAttachGame,
    handleRemoveResourceGame: (resourceId: string, gameId: string) =>
      removeResourceGameMutation.mutate({ resourceId, gameId }),
    // Edit Venue & Gallery
    editVenueName,
    setEditVenueName,
    editVenueDescription,
    setEditVenueDescription,
    editVenueOpening,
    setEditVenueOpening,
    editVenueClosing,
    setEditVenueClosing,
    updateVenuePending: updateVenueMutation.isPending,
    handleUpdateVenue: () => updateVenueMutation.mutate(),
    isUploadingPhoto,
    handleUploadVenuePhoto,
    handleSetPrimaryPhoto: (attachmentId: string) =>
      setPrimaryAttachmentMutation.mutate(attachmentId),
    handleDeletePhoto: (attachmentId: string) => deleteAttachmentMutation.mutate(attachmentId),
    // Happy Hour
    hhEnabled,
    setHhEnabled,
    hhStartTime,
    setHhStartTime,
    hhEndTime,
    setHhEndTime,
    hhDiscountPercent,
    setHhDiscountPercent,
    happyHourPending: updateHappyHourMutation.isPending,
    handleSaveHappyHour,
    queryKeyAnchor: QUERY_KEYS.MY_VENUES(),
  };
}

