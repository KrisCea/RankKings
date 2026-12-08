import { isAxiosError } from "axios";
import { api } from "../../lib/axios";
import type { User, UserProfile, UserSummary } from "../../types/user";

export interface AdminAssignment {
  username: string;
  role: "admin";
  changed: boolean;
}

export interface AdminVerificationRequest {
  id: string;
  username: string;
  displayName: string;
  accountType: "individual" | "business";
  profileLink: string;
  explanation: string;
  requestedAt: string;
}

export interface NotificationPreferences {
  postsEnabled: boolean;
  reviewsEnabled: boolean;
}

export interface UserNotification {
  id: string;
  activityType: "post" | "review" | "moderation-deletion";
  actor: UserSummary;
  postId: string | null;
  itemId: string | null;
  itemTitle: string | null;
  moderationReason: string | null;
  createdAt: string;
  readAt: string | null;
}

export interface NotificationInbox {
  notifications: UserNotification[];
  unreadCount: number;
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data } = await api.get<User>("/users/me");
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
}

export async function getUserProfile(username: string): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>(`/users/${username}`);
  return data;
}

export async function toggleFollow(username: string): Promise<UserProfile> {
  const { data } = await api.post<UserProfile>(`/users/${username}/follow`);
  return data;
}

export async function toggleFavorite(username: string): Promise<UserProfile> {
  const { data } = await api.post<UserProfile>(`/users/${username}/favorite`);
  return data;
}

export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const { data } = await api.get<NotificationPreferences>("/users/me/notification-preferences");
  return data;
}

export async function updateNotificationPreferences(
  preferences: NotificationPreferences,
): Promise<NotificationPreferences> {
  const { data } = await api.put<NotificationPreferences>("/users/me/notification-preferences", preferences);
  return data;
}

export async function getNotifications(): Promise<NotificationInbox> {
  const { data } = await api.get<NotificationInbox>("/users/me/notifications");
  return data;
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  await api.post(`/users/me/notifications/${encodeURIComponent(notificationId)}/read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.post("/users/me/notifications/read-all");
}

export async function getShareContacts(): Promise<UserSummary[]> {
  const { data } = await api.get<UserSummary[]>("/users/me/share-contacts");
  return data;
}

export async function promoteUserToAdmin(email: string): Promise<AdminAssignment> {
  const { data } = await api.post<AdminAssignment>("/admin/users/promote", { email });
  return data;
}

export async function promoteUserToModerator(email: string): Promise<AdminAssignment> {
  const { data } = await api.post<AdminAssignment>("/admin/users/promote-moderator", { email });
  return data;
}

export async function requestAccountVerification(input: {
  profileLink: string;
  explanation: string;
}): Promise<User> {
  const { data } = await api.post<User>("/users/me/verification-request", input);
  return data;
}

export async function getPendingVerificationRequests(): Promise<AdminVerificationRequest[]> {
  const { data } = await api.get<AdminVerificationRequest[]>("/admin/users/verification-requests");
  return data;
}

export async function approveAccountVerification(userId: string): Promise<void> {
  await api.post(`/admin/users/${encodeURIComponent(userId)}/verification/approve`);
}

export async function rejectAccountVerification(userId: string, reason: string): Promise<void> {
  await api.post(`/admin/users/${encodeURIComponent(userId)}/verification/reject`, { reason });
}