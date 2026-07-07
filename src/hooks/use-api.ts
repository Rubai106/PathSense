/**
 * Custom React Query hooks for PathSense API
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchDashboardMetrics,
  fetchReports,
  fetchCommunityData,
  fetchSettings,
  fetchHistory,
  analyzeImage,
  planRoute,
  type AnalyzeImageParams,
} from '@/lib/api';
import type {
  DashboardMetrics,
  ReportsResponse,
  CommunityData,
  UserSettings,
  HistoryResponse,
  VisionAnalysisResponse,
  RoutePlanRequest,
  RoutePlanResponse,
} from '@/types/api';

// ============================================
// Dashboard Hooks
// ============================================
export function useDashboard() {
  return useQuery<DashboardMetrics>({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardMetrics,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ============================================
// Reports Hooks
// ============================================
export function useReports() {
  return useQuery<ReportsResponse>({
    queryKey: ['reports'],
    queryFn: fetchReports,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ============================================
// Community Hooks
// ============================================
export function useCommunity() {
  return useQuery<CommunityData>({
    queryKey: ['community'],
    queryFn: fetchCommunityData,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ============================================
// Settings Hooks
// ============================================
export function useSettings() {
  return useQuery<UserSettings>({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ============================================
// History Hooks
// ============================================
export function useHistory() {
  return useQuery<HistoryResponse>({
    queryKey: ['history'],
    queryFn: fetchHistory,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ============================================
// Analyze Image Mutation
// ============================================
export function useAnalyzeImage() {
  const queryClient = useQueryClient();
  return useMutation<VisionAnalysisResponse, Error, AnalyzeImageParams>({
    mutationFn: analyzeImage,
    onSuccess: () => {
      // Invalidate any queries that might need to reflect new data
      queryClient.invalidateQueries({ queryKey: ['history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function usePlanRoute() {
  return useMutation<RoutePlanResponse, Error, RoutePlanRequest>({
    mutationFn: planRoute,
  });
}
