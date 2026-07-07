/**
 * Custom hook for Dashboard data
 * 
 * Fetches dashboard metrics from the backend API using React Query
 */

import { useQuery } from '@tanstack/react-query';
import { fetchDashboardMetrics } from '@/lib/api';
import type { DashboardMetrics } from '@/types/api';

export function useDashboardMetrics() {
  return useQuery<DashboardMetrics>({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardMetrics,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
