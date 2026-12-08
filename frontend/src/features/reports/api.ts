import { api } from "../../lib/axios";

export type ReportTargetType = "post" | "comment" | "account";
export type ReportCategory =
  | "spam"
  | "harassment"
  | "hate"
  | "impersonation"
  | "copyright"
  | "inappropriate"
  | "other";
export type ReportStatus = "pending" | "reviewed" | "dismissed";
export type ReportDecision = Extract<ReportStatus, "reviewed" | "dismissed">;

export const REPORT_CATEGORIES: { value: ReportCategory; label: string }[] = [
  { value: "spam", label: "Spam o estafa" },
  { value: "harassment", label: "Acoso o intimidación" },
  { value: "hate", label: "Discurso de odio o discriminación" },
  { value: "impersonation", label: "Suplantación de identidad" },
  { value: "copyright", label: "Derechos de autor" },
  { value: "inappropriate", label: "Contenido inapropiado" },
  { value: "other", label: "Otro motivo" },
];

export interface ReportQueueItem {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  targetPostId: string | null;
  targetLabel: string;
  targetUsername: string | null;
  targetAuthorUsername: string | null;
  category: ReportCategory;
  details: string | null;
  status: ReportStatus;
  submittedAt: string;
  reporterUsername: string;
  reviewedAt: string | null;
  reviewerUsername: string | null;
  resolutionNote: string | null;
}

export interface ReportQueuePage {
  items: ReportQueueItem[];
  page: {
    number: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export async function createReport(
  targetType: ReportTargetType,
  targetId: string,
  input: { category: ReportCategory; details: string }
): Promise<void> {
  const targetPath: Record<ReportTargetType, string> = {
    post: "posts",
    comment: "comments",
    account: "accounts",
  };
  await api.post(`/reports/${targetPath[targetType]}/${encodeURIComponent(targetId)}`, input);
}

export async function getReportQueue(status: ReportStatus, page: number): Promise<ReportQueuePage> {
  const { data } = await api.get<ReportQueuePage>("/admin/reports", { params: { status, page } });
  return data;
}

export async function reviewReport(
  reportId: string,
  decision: ReportDecision,
  note: string
): Promise<ReportQueueItem> {
  const { data } = await api.post<ReportQueueItem>(
    `/admin/reports/${encodeURIComponent(reportId)}/review`,
    { decision, note }
  );
  return data;
}
