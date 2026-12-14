export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
    adminMe: ["admin", "me"] as const,
    profile: ["profile"] as const,
  },
  onboarding: {
    status: ["onboarding", "status"] as const,
    kycStatus: ["kyc", "status"] as const,
    salaryAccount: ["salary-account"] as const,
  },
  destinations: {
    banks: ["banks"] as const,
    wallets: ["wallets"] as const,
    allWalletActivity: (filters: Record<string, string | number | undefined>) =>
      ["wallets", "activity", filters] as const,
    walletDetail: (id: string) => ["wallets", id] as const,
    walletActivity: (id: string, filters?: Record<string, string | number | undefined>) =>
      ["wallets", id, "activity", filters ?? {}] as const,
    beneficiaries: ["beneficiaries"] as const,
    beneficiaryDetail: (id: string) => ["beneficiaries", id] as const,
    beneficiaryTransfers: (id: string) => ["beneficiaries", id, "transfers"] as const,
  },
  splits: {
    rulesOverview: ["split-rules"] as const,
    runNowPreview: (depositId?: string) => ["splits", "run-now-preview", depositId ?? "latest"] as const,
    history: (page: number, size: number) => ["splits", "history", page, size] as const,
    historyDetail: (id: string) => ["splits", "history", "detail", id] as const,
  },
  dashboard: {
    summary: (months: number) => ["dashboard", "summary", months] as const,
  },
  transactions: {
    list: (filters: Record<string, string | number | undefined>) =>
      ["transactions", "list", filters] as const,
    receipt: (id: string) => ["transactions", "receipt", id] as const,
  },
  notifications: {
    list: (limit: number) => ["notifications", limit] as const,
    preferences: ["notifications", "preferences"] as const,
  },
  admin: {
    overview: ["admin", "overview"] as const,
    users: (filters: Record<string, string | number | undefined>) =>
      ["admin", "users", filters] as const,
    userDetail: (id: string) => ["admin", "users", id] as const,
    payIns: (page: number, size: number) => ["admin", "pay-ins", page, size] as const,
    transactions: (filters: Record<string, string | number | undefined>) =>
      ["admin", "transactions", filters] as const,
    auditLogs: (filters: Record<string, string | number | undefined>) =>
      ["admin", "audit-logs", filters] as const,
    systemStatus: ["admin", "system-status"] as const,
  },
} as const;
