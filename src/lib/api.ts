/**
 * API Service Functions
 * 
 * React Query-compatible service functions for all backend endpoints
 */

import { apiClient } from './api-client';
import type {
  DashboardMetrics,
  VisionAnalysisResponse,
  ReportsResponse,
  CommunityData,
  UserSettings,
  HistoryResponse,
  HealthResponse,
  VersionResponse,
  RoutePlanRequest,
  RoutePlanResponse,
  CommunityReport,
  ReportCreateRequest,
  SettingsUpdateRequest,
} from '@/types/api';

// ============================================
// Dashboard API
// ============================================

export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  return apiClient.get<DashboardMetrics>('/dashboard');
}

// ============================================
// Vision Analysis API
// ============================================

export interface AnalyzeImageParams {
  image: File;
  mobility_type?: string;
  focus_areas?: string;
}

export async function analyzeImage(params: AnalyzeImageParams): Promise<VisionAnalysisResponse> {
  const formData = new FormData();
  formData.append('image', params.image);
  formData.append('mobility_type', params.mobility_type || 'wheelchair');
  
  if (params.focus_areas) {
    formData.append('focus_areas', params.focus_areas);
  }

  return apiClient.upload<VisionAnalysisResponse>('/analyze', formData);
}

// ============================================
// Reports API
// ============================================

export async function fetchReports(): Promise<ReportsResponse> {
  return apiClient.get<ReportsResponse>('/reports');
}

export async function createReport(request: ReportCreateRequest): Promise<CommunityReport> {
  return apiClient.post<CommunityReport>('/report', request);
}

export async function upvoteReport(id: string): Promise<CommunityReport> {
  return apiClient.post<CommunityReport>(`/reports/${encodeURIComponent(id)}/upvote`);
}

export async function updateReportStatus(id: string, status: string): Promise<CommunityReport> {
  return apiClient.patch<CommunityReport>(`/reports/${encodeURIComponent(id)}/status`, { status });
}

// ============================================
// Community API
// ============================================

export async function fetchCommunityData(): Promise<CommunityData> {
  return apiClient.get<CommunityData>('/community');
}

// ============================================
// Settings API
// ============================================

export async function fetchSettings(): Promise<UserSettings> {
  return apiClient.get<UserSettings>('/settings');
}

export async function updateSettings(request: SettingsUpdateRequest): Promise<UserSettings> {
  return apiClient.put<UserSettings>('/settings', request);
}

// ============================================
// History API
// ============================================

export async function fetchHistory(): Promise<HistoryResponse> {
  return apiClient.get<HistoryResponse>('/history');
}

// ============================================
// Health/Status API
// ============================================

export async function fetchHealth(): Promise<HealthResponse> {
  return apiClient.get<HealthResponse>('/health');
}

export async function fetchVersion(): Promise<VersionResponse> {
  return apiClient.get<VersionResponse>('/version');
}

// ============================================
// Route Planner API
// ============================================

export async function planRoute(request: RoutePlanRequest): Promise<RoutePlanResponse> {
  return apiClient.post<RoutePlanResponse>('/route/plan', request);
}
