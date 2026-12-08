'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useActiveResourceSessionQuery,
  useExtendSessionMutation,
  useOperatorFloorGridQuery,
  useOperatorScheduleGridQuery,
  useTerminateSessionEarlyMutation,
  useUpdateResourceStatusMutation,
} from '@/hooks/queries/useVenueBookingQueries';
import { useWorkspace } from '@/hooks/shared/useWorkspace';
import type { ResourceStatusEnum } from '@/types';

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useOperatorLiveHallPage() {
  const { activeVenueId, activeVenue, managedVenues } = useWorkspace();
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIsoDate);
  const [selectedResourceId, setSelectedResourceId] = useState<string>('');
  const [terminateReason, setTerminateReason] = useState('');

  const floorGridQuery = useOperatorFloorGridQuery(activeVenueId || undefined);
  const scheduleGridQuery = useOperatorScheduleGridQuery(
    activeVenueId || undefined,
    selectedDate,
  );
  const activeSessionQuery = useActiveResourceSessionQuery(selectedResourceId || undefined);

  const updateStatusMutation = useUpdateResourceStatusMutation(activeVenueId || '');
  const extendSessionMutation = useExtendSessionMutation();
  const terminateSessionMutation = useTerminateSessionEarlyMutation();

  const floorGrid = floorGridQuery.data ?? null;
  const scheduleGrid = scheduleGridQuery.data ?? null;
  const resources = useMemo(() => floorGrid?.resources ?? [], [floorGrid]);

  const handleUpdateResourceStatus = useCallback(
    async (resourceId: string, status: ResourceStatusEnum) => {
      if (!activeVenueId) return;
      await updateStatusMutation.mutateAsync({ resourceId, status });
    },
    [activeVenueId, updateStatusMutation],
  );

  const handleExtendActiveSession = useCallback(
    async (minutes: number) => {
      const sessionId = activeSessionQuery.data?.id;
      if (!sessionId) return;
      await extendSessionMutation.mutateAsync({
        sessionId,
        payload: { additionalMinutes: minutes },
      });
      await activeSessionQuery.refetch();
    },
    [activeSessionQuery, extendSessionMutation],
  );

  const handleTerminateActiveSession = useCallback(async () => {
    const sessionId = activeSessionQuery.data?.id;
    if (!sessionId) return;
    await terminateSessionMutation.mutateAsync({
      sessionId,
      reason: terminateReason.trim() || 'پایان سانس توسط اپراتور باجه',
    });
    setTerminateReason('');
    setSelectedResourceId('');
  }, [activeSessionQuery, terminateReason, terminateSessionMutation]);

  return {
    activeVenueId,
    activeVenue,
    managedVenues,
    selectedDate,
    setSelectedDate,
    floorGrid,
    scheduleGrid,
    resources,
    selectedResourceId,
    setSelectedResourceId,
    activeSession: activeSessionQuery.data ?? null,
    activeSessionLoading: activeSessionQuery.isLoading,
    terminateReason,
    setTerminateReason,
    isLoading: floorGridQuery.isLoading || scheduleGridQuery.isLoading,
    statusPending: updateStatusMutation.isPending,
    extendPending: extendSessionMutation.isPending,
    terminatePending: terminateSessionMutation.isPending,
    handleUpdateResourceStatus,
    handleExtendActiveSession,
    handleTerminateActiveSession,
  };
}

