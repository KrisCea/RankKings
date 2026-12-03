import { api } from "../../lib/axios";
import type { RankableItem } from "../../types/rankableItem";

export async function getItems(query?: string): Promise<RankableItem[]> {
  const { data } = await api.get<RankableItem[]>("/items", {
    params: query ? { query } : undefined,
  });
  return data;
}

export interface OwnershipClaimInput {
  ownershipType: "creator" | "representative";
  contactEmail: string;
  officialLink?: string;
  explanation: string;
}

export interface OwnershipClaim {
  id: string;
  itemId: string;
  itemTitle: string;
  itemCategory: string;
  claimantId: string;
  ownershipType: "creator" | "representative";
  contactEmail: string;
  officialLink?: string;
  explanation: string;
  status: "pending" | "approved" | "rejected" | "superseded";
  requestedAt: string;
  reviewReason?: string;
}

export async function submitOwnershipClaim(
  itemId: string,
  input: OwnershipClaimInput
): Promise<OwnershipClaim> {
  const { data } = await api.post<OwnershipClaim>(
    `/items/${encodeURIComponent(itemId)}/ownership-claims`,
    input
  );
  return data;
}

export async function getMyOwnershipClaims(): Promise<OwnershipClaim[]> {
  const { data } = await api.get<OwnershipClaim[]>("/users/me/ownership-claims");
  return data;
}

export async function getPendingOwnershipClaims(): Promise<OwnershipClaim[]> {
  const { data } = await api.get<OwnershipClaim[]>("/admin/ownership-claims");
  return data;
}

export async function decideOwnershipClaim(
  claimId: string,
  action: "approve" | "reject",
  reason?: string
): Promise<OwnershipClaim> {
  const path = `/admin/ownership-claims/${encodeURIComponent(claimId)}/${action}`;
  const { data } = action === "approve"
    ? await api.post<OwnershipClaim>(path)
    : await api.post<OwnershipClaim>(path, { reason });
  return data;
}

export async function getItemById(itemId: string): Promise<RankableItem> {
  const { data } = await api.get<RankableItem>(`/items/${itemId}`);
  return data;
}

export async function getItemChildren(itemId: string): Promise<RankableItem[]> {
  const { data } = await api.get<RankableItem[]>(`/items/${itemId}/children`);
  return data;
}

export async function setItemSaved(itemId: string, saved: boolean): Promise<RankableItem> {
  const { data } = saved
    ? await api.put<RankableItem>(`/items/${itemId}/save`)
    : await api.delete<RankableItem>(`/items/${itemId}/save`);
  return data;
}