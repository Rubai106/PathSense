/**
 * API Response Types
 * 
 * TypeScript types matching the backend API schemas
 */

// ============================================
// Vision Analysis Types
// ============================================

export interface DetectedObject {
  type: string;
  confidence: number;
  location?: { x: number; y: number; width?: number; height?: number };
  description?: string;
}

export interface Hazard {
  type: string;
  severity: 'low' | 'medium' | 'high';
  confidence: number;
  location?: { x: number; y: number };
  description: string;
}

export interface PositiveFeature {
  type: string;
  confidence: number;
  location?: { x: number; y: number };
  description: string;
}

export interface AccessibilityAnalysisResult {
  accessibility_score: number;
  confidence: number;
  scene_summary: string;
  detected_objects: DetectedObject[];
  hazards: Hazard[];
  positive_features: PositiveFeature[];
  reasoning: string[];
  recommendation: string;
  alternative_route?: string;
  estimated_difficulty: 'Low' | 'Medium' | 'High';
}

export interface VisionAnalysisResponse {
  success: boolean;
  result?: AccessibilityAnalysisResult;
  error?: string;
  processing_time_ms?: number;
}

// ============================================
// Dashboard Types
// ============================================

export interface DashboardMetrics {
  total_routes: number;
  total_reports: number;
  pending_reports: number;
  average_accessibility_score: number;
  recent_activity: Array<{
    id: string;
    type: string;
    description: string;
    timestamp: string;
  }>;
  hazard_distribution: Record<string, number>;
  weekly_stats: Record<string, number>;
}

// ============================================
// Reports Types
// ============================================

export interface CommunityReport {
  id: string;
  user_id: string;
  location: { lat: number; lng: number };
  hazard_type: string;
  description: string;
  severity: string;
  images: string[];
  status: string;
  upvotes: number;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReportsResponse {
  reports: CommunityReport[];
  total: number;
  page: number;
  page_size: number;
}

// ============================================
// Community Types
// ============================================

export interface CommunityData {
  total_members: number;
  active_reports: number;
  verified_reports: number;
  top_contributors: Array<{
    user_id: string;
    username: string;
    reports_count: number;
  }>;
  recent_activity: Array<{
    type: string;
    description: string;
    timestamp: string;
  }>;
}

// ============================================
// Settings Types
// ============================================

export interface UserSettings {
  id: string;
  user_id: string;
  mobility_type: string;
  preferred_radius: number;
  avoid_hazards: boolean;
  notification_enabled: boolean;
  language: string;
  theme: string;
  custom_preferences: Record<string, unknown>;
}

// ============================================
// History Types
// ============================================

export interface HistoryItem {
  id: string;
  user_id: string;
  action_type: string;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface HistoryResponse {
  history: HistoryItem[];
  total: number;
  page: number;
  page_size: number;
}

// ============================================
// Health/Status Types
// ============================================

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
}

export interface VersionResponse {
  name: string;
  version: string;
  environment: string;
  debug: boolean;
}

// ============================================
// Error Types
// ============================================

export interface ApiError {
  error: {
    type: string;
    message: string;
    details?: unknown;
  };
}

// Route Planner Types
export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
}

export interface RouteHazard {
  id: string;
  type: string;
  location: [number, number];
  severity: string;
  description: string;
}

export interface RouteFeature {
  id: string;
  type: string;
  location: [number, number];
  description: string;
}

export interface PlannedRoute {
  id: string;
  name: string;
  geometry: [number, number][];
  distance: number;
  duration: number;
  accessibility_score: number;
  hazards: RouteHazard[];
  positive_features: RouteFeature[];
  steps: RouteStep[];
}

export interface RoutePlanRequest {
  origin: [number, number];
  destination: [number, number];
  mobility_type?: string;
  avoid_hazards?: boolean;
}

export interface RoutePlanResponse {
  routes: PlannedRoute[];
}

export interface ReportCreateRequest {
  location: { lat: number; lng: number };
  hazard_type: string;
  description: string;
  severity: string;
  images?: string[];
}

export interface SettingsUpdateRequest {
  mobility_type?: string;
  preferred_radius?: number;
  avoid_hazards?: boolean;
  notification_enabled?: boolean;
  language?: string;
  theme?: string;
  custom_preferences?: Record<string, unknown>;
}
