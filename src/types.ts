export type UserRole = 'SUPER_ADMIN' | 'ANALYST' | 'RESEARCHER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  avatarUrl?: string;
  isVerified?: boolean;
  createdAt: string;
}

export type MissionStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface Mission {
  id: string;
  userId: string;
  userName?: string;
  missionName: string;
  locationName: string;
  latitude: number;
  longitude: number;
  description: string;
  startDate: string;
  endDate: string;
  status: MissionStatus;
  vesselName?: string;
  sonarEquipment?: string;
  imageCount?: number;
  detectionCount?: number;
  highRiskCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type UploadStatus = 'UPLOADING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface SonarImage {
  id: string;
  missionId: string;
  fileName: string;
  fileUrl: string;
  thumbnailUrl?: string;
  fileSize: number;
  imageWidth: number;
  imageHeight: number;
  latitude: number;
  longitude: number;
  depth: number;
  frequencyKhz?: number;
  captureTime: string;
  uploadStatus: UploadStatus;
  uploadedBy: string;
  detections?: Detection[];
  createdAt: string;
}

export type ObjectClass = 'Plastic' | 'Net' | 'Wreck' | 'Pipe' | 'Rock' | 'Unknown';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface BoundingBox {
  x: number; // percentage 0-100 or pixel
  y: number;
  width: number;
  height: number;
}

export interface Detection {
  id: string;
  imageId: string;
  imageFileName?: string;
  missionId?: string;
  missionName?: string;
  objectClass: ObjectClass;
  confidenceScore: number; // 0 to 100
  riskLevel: RiskLevel;
  bbox: BoundingBox;
  objectAreaM2?: number;
  objectDepthM?: number;
  anomalyScore?: number; // 0 to 100
  classificationNotes?: string;
  latitude: number;
  longitude: number;
  createdAt: string;
  aiModel?: string;
}

export interface AIProcessingJob {
  id: string;
  imageId: string;
  modelName: string;
  modelVersion: string;
  processingStatus: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  processingTimeMs: number;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export type ReportType = 'PDF' | 'CSV' | 'EXCEL';

export interface Report {
  id: string;
  missionId: string;
  missionName: string;
  reportName: string;
  reportType: ReportType;
  fileUrl?: string;
  generatedBy: string;
  generatedAt: string;
  summary: {
    totalImages: number;
    totalDetections: number;
    highRiskCount: number;
    criticalRiskCount: number;
    dominantClass: string;
    avgConfidence: number;
  };
}

export type NotificationType = 'INFO' | 'WARNING' | 'ALERT' | 'CRITICAL';

export interface SystemNotification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  link?: string;
  metadata?: Record<string, any>;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entityType: string;
  entityId: string;
  timestamp: string;
  details?: string;
}

export interface AIModelConfig {
  activeModel: 'YOLOv11-Marine-S' | 'YOLOv11-Marine-X' | 'Gemini-3.7-Vision-Sonar';
  confidenceThreshold: number; // 0.1 to 1.0
  iouThreshold: number;
  enableGeminiReasoning: boolean;
  noiseReductionStrength: 'LOW' | 'MEDIUM' | 'HIGH';
  claheContrastEnhance: boolean;
}

export interface LiveTelemetry {
  vesselName: string;
  auvId: string;
  latitude: number;
  longitude: number;
  depthM: number;
  speedKnots: number;
  waterTempC: number;
  salinityPsu: number;
  sonarPingHz: number;
  batteryPct: number;
  status: 'ONLINE' | 'SCANNING' | 'TRANSMITTING' | 'CALIBRATING';
}
