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
  createReport,
  upvoteReport,
  updateReportStatus,
  updateSettings,
  fetchHealth,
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
  CommunityReport,
  ReportCreateRequest,
  SettingsUpdateRequest,
  HealthResponse,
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

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation<CommunityReport, Error, ReportCreateRequest>({
    mutationFn: createReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['community'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useUpvoteReport() {
  const queryClient = useQueryClient();
  return useMutation<CommunityReport, Error, string>({
    mutationFn: upvoteReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });
}

export function useUpdateReportStatus() {
  const queryClient = useQueryClient();
  return useMutation<CommunityReport, Error, { id: string; status: string }>({
    mutationFn: ({ id, status }) => updateReportStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['community'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation<UserSettings, Error, SettingsUpdateRequest>({
    mutationFn: updateSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(['settings'], data);
    },
  });
}

export function useHealth() {
  return useQuery<HealthResponse>({
    queryKey: ['health'],
    queryFn: fetchHealth,
    staleTime: 1000 * 30,
    retry: 1,
  });
}
