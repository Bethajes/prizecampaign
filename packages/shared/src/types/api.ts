export type ApiResponse<T> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; details?: Record<string, string[]> };

export type PaginatedResponse<T> = {
  success: true;
  data: T[];
  pagination: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
};

export type UserRole = "USER" | "ADMIN";

export type VerificationStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED";

export type ParticipationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "DISQUALIFIED";

export type PaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED"
  | "REFUNDED"
  | "CANCELLED";

export interface UserPublic {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  universityId: string;
  studentId: string;
  createdAt: string;
}

export interface UserProfile extends UserPublic {
  university: { id: string; name: string; shortName?: string; city: string };
  verificationStatus: VerificationStatus | null;
}

export interface TokenPayload {
  sub: string;
  role: UserRole;
  iat: number;
  exp: number;
}
