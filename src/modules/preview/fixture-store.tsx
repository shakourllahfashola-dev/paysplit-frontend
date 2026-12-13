"use client";

import * as React from "react";
import type {
  AdminTestPayInRecord,
  AdminUserSummary,
  AuditLogEntry,
  BeneficiaryView,
  MonthlyCashFlowPoint,
  NotificationItem,
  NotificationPreference,
  SalaryAccountSummary,
  SplitExecutionSummaryView,
  SplitRuleView,
  TransactionSummaryView,
  UIStateMode,
  UserProfileView,
  WalletSummaryView,
} from "@/modules/contracts/types";

export const NIGERIAN_BANKS = [
  { code: "058", name: "Guaranty Trust Bank" },
  { code: "044", name: "Access Bank" },
  { code: "057", name: "Zenith Bank" },
  { code: "011", name: "First Bank of Nigeria" },
  { code: "033", name: "United Bank for Africa" },
  { code: "50211", name: "Kuda Microfinance Bank" },
] as const;

let clientIdCounter = 1000;
function nextEntityId(prefix: string): string {
  clientIdCounter += 1;
  return `${prefix}-${clientIdCounter}`;
}

const INITIAL_USER: UserProfileView = {
  id: "usr-0194-adaeze",
  email: "adaeze.okafor@acme.ng",
  firstName: "Adaeze",
  lastName: "Okafor",
  role: "CUSTOMER",
  emailVerified: true,
  countryCode: "NG",
  phoneNumber: "+2348091234567",
  kycStatus: "APPROVED",
  frozen: false,
  createdAt: "2026-09-10T09:15:00Z",
};

const INITIAL_SALARY_ACCOUNT: SalaryAccountSummary = {
  id: "sal-acc-001",
  status: "ACTIVE",
  bankName: "Wema Bank (PaySplit DVA)",
  accountNumber: "9940182736",
  accountName: "PAYSPLIT / ADAEZE OKAFOR",
  currencyCode: "NGN",
  expectedSalaryMinor: 85_000_000, // ₦850,000.00
  expectedPaydayDay: 25,
  employerName: "Interswitch Engineering Ltd",
  autoSplitEnabled: true,
  lastConfirmedSalaryAt: "2026-11-25T10:12:00Z",
};

const INITIAL_WALLETS: WalletSummaryView[] = [
  {
    id: "wal-rent-01",
    name: "Annual Rent Reserve",
    category: "RENT",
    targetAmountMinor: 250_000_000,
    balanceMinor: 112_500_000,
    currencyCode: "NGN",
    archived: false,
    createdAt: "2026-09-12T10:00:00Z",
  },
  {
    id: "wal-emergency-02",
    name: "Emergency Buffer",
    category: "EMERGENCY",
    targetAmountMinor: 150_000_000,
    balanceMinor: 68_000_000,
    currencyCode: "NGN",
    archived: false,
    createdAt: "2026-09-12T10:05:00Z",
  },
  {
    id: "wal-bills-03",
    name: "Power & Internet",
    category: "BILLS",
    targetAmountMinor: 35_000_000,
    balanceMinor: 17_000_000,
    currencyCode: "NGN",
    archived: false,
    createdAt: "2026-09-20T14:30:00Z",
  },
];

const INITIAL_BENEFICIARIES: BeneficiaryView[] = [
  {
    id: "ben-mom-01",
    alias: "Mum Monthly Allowance",
    bankCode: "058",
    bankName: "Guaranty Trust Bank",
    accountNumberMasked: "****6789",
    accountName: "NGOZI OKAFOR",
    relationshipTag: "Family",
    verified: true,
    createdAt: "2026-09-14T11:20:00Z",
  },
  {
    id: "ben-landlord-02",
    alias: "Lekki Facility Levy",
    bankCode: "044",
    bankName: "Access Bank",
    accountNumberMasked: "****4412",
    accountName: "CRESTVIEW ESTATE MGT",
    relationshipTag: "Housing",
    verified: true,
    createdAt: "2026-09-18T16:45:00Z",
  },
];

const INITIAL_RULES: SplitRuleView[] = [
  {
    id: "rule-01",
    name: "Rent Reserve",
    destinationType: "WALLET",
    destinationId: "wal-rent-01",
    destinationName: "Annual Rent Reserve",
    allocationType: "PERCENTAGE",
    percentageBps: 3000,
    fixedAmountMinor: null,
    priority: 1,
    status: "ACTIVE",
    estimatedAmountMinor: 25_500_000,
  },
  {
    id: "rule-02",
    name: "Mum Allowance",
    destinationType: "BENEFICIARY",
    destinationId: "ben-mom-01",
    destinationName: "Mum Monthly Allowance (****6789)",
    allocationType: "FIXED",
    percentageBps: null,
    fixedAmountMinor: 12_000_000,
    priority: 2,
    status: "ACTIVE",
    estimatedAmountMinor: 12_000_000,
  },
  {
    id: "rule-03",
    name: "Emergency Fund",
    destinationType: "WALLET",
    destinationId: "wal-emergency-02",
    destinationName: "Emergency Buffer",
    allocationType: "PERCENTAGE",
    percentageBps: 2000,
    fixedAmountMinor: null,
    priority: 3,
    status: "ACTIVE",
    estimatedAmountMinor: 17_000_000,
  },
  {
    id: "rule-04",
    name: "Estate Service Levy",
    destinationType: "BENEFICIARY",
    destinationId: "ben-landlord-02",
    destinationName: "Lekki Facility Levy (****4412)",
    allocationType: "FIXED",
    percentageBps: null,
    fixedAmountMinor: 5_000_000,
    priority: 4,
    status: "ACTIVE",
    estimatedAmountMinor: 5_000_000,
  },
];

const INITIAL_EXECUTIONS: SplitExecutionSummaryView[] = [
  {
    id: "exec-nov-25",
    triggerType: "AUTO_DEPOSIT",
    baseSalaryMinor: 85_000_000,
    totalAllocatedMinor: 59_500_000,
    remainderMinor: 25_500_000,
    status: "COMPLETED",
    createdAt: "2026-11-25T10:12:15Z",
    completedAt: "2026-11-25T10:12:42Z",
    items: [
      {
        id: "item-1",
        ruleNameSnapshot: "Rent Reserve",
        destinationType: "WALLET",
        destinationNameSnapshot: "Annual Rent Reserve",
        destinationSubtitleSnapshot: "Internal Wallet • RENT",
        allocationTypeSnapshot: "PERCENTAGE",
        allocationValueSnapshot: 3000,
        prioritySnapshot: 1,
        requestedAmountMinor: 25_500_000,
        allocatedAmountMinor: 25_500_000,
        status: "SUCCEEDED",
        skipOrFailureReason: null,
      },
      {
        id: "item-2",
        ruleNameSnapshot: "Mum Allowance",
        destinationType: "BENEFICIARY",
        destinationNameSnapshot: "Mum Monthly Allowance",
        destinationSubtitleSnapshot: "Guaranty Trust Bank • ****6789",
        allocationTypeSnapshot: "FIXED",
        allocationValueSnapshot: 12_000_000,
        prioritySnapshot: 2,
        requestedAmountMinor: 12_000_000,
        allocatedAmountMinor: 12_000_000,
        status: "SUCCEEDED",
        skipOrFailureReason: null,
      },
      {
        id: "item-3",
        ruleNameSnapshot: "Emergency Fund",
        destinationType: "WALLET",
        destinationNameSnapshot: "Emergency Buffer",
        destinationSubtitleSnapshot: "Internal Wallet • EMERGENCY",
        allocationTypeSnapshot: "PERCENTAGE",
        allocationValueSnapshot: 2000,
        prioritySnapshot: 3,
        requestedAmountMinor: 17_000_000,
        allocatedAmountMinor: 17_000_000,
        status: "SUCCEEDED",
        skipOrFailureReason: null,
      },
      {
        id: "item-4",
        ruleNameSnapshot: "Estate Service Levy",
        destinationType: "BENEFICIARY",
        destinationNameSnapshot: "Lekki Facility Levy",
        destinationSubtitleSnapshot: "Access Bank • ****4412",
        allocationTypeSnapshot: "FIXED",
        allocationValueSnapshot: 5_000_000,
        prioritySnapshot: 4,
        requestedAmountMinor: 5_000_000,
        allocatedAmountMinor: 5_000_000,
        status: "SUCCEEDED",
        skipOrFailureReason: null,
      },
    ],
  },
  {
    id: "exec-oct-25",
    triggerType: "AUTO_DEPOSIT",
    baseSalaryMinor: 78_000_000,
    totalAllocatedMinor: 56_000_000,
    remainderMinor: 22_000_000,
    status: "PARTIALLY_COMPLETED",
    createdAt: "2026-10-25T09:44:00Z",
    completedAt: "2026-10-25T09:45:10Z",
    items: [
      {
        id: "item-oct-1",
        ruleNameSnapshot: "Rent Reserve",
        destinationType: "WALLET",
        destinationNameSnapshot: "Annual Rent Reserve",
        destinationSubtitleSnapshot: "Internal Wallet • RENT",
        allocationTypeSnapshot: "PERCENTAGE",
        allocationValueSnapshot: 3000,
        prioritySnapshot: 1,
        requestedAmountMinor: 23_400_000,
        allocatedAmountMinor: 23_400_000,
        status: "SUCCEEDED",
        skipOrFailureReason: null,
      },
      {
        id: "item-oct-2",
        ruleNameSnapshot: "Estate Service Levy",
        destinationType: "BENEFICIARY",
        destinationNameSnapshot: "Lekki Facility Levy",
        destinationSubtitleSnapshot: "Access Bank • ****4412",
        allocationTypeSnapshot: "FIXED",
        allocationValueSnapshot: 5_000_000,
        prioritySnapshot: 4,
        requestedAmountMinor: 5_000_000,
        allocatedAmountMinor: 0,
        status: "FAILED",
        skipOrFailureReason: "Destination bank NIP gateway timeout",
      },
    ],
  },
];

const INITIAL_TRANSACTIONS: TransactionSummaryView[] = [
  {
    id: "tx-01",
    referenceCode: "TX-8A91F204C1",
    transactionType: "SALARY_DEPOSIT",
    category: "Salary Deposit",
    direction: "CREDIT",
    description: "Interswitch Engineering Monthly Payroll",
    destinationName: "Salary Account",
    amountMinor: 85_000_000,
    signedAmountMinor: 85_000_000,
    currencyCode: "NGN",
    status: "COMPLETED",
    providerReference: "PSK_DVA_9948102",
    failureReason: null,
    createdAt: "2026-11-25T10:12:00Z",
  },
  {
    id: "tx-02",
    referenceCode: "TX-4B20D881E9",
    transactionType: "SPLIT_ALLOCATION",
    category: "Wallet Allocation",
    direction: "DEBIT",
    description: "Priority #1 split to Annual Rent Reserve",
    destinationName: "Annual Rent Reserve",
    amountMinor: 25_500_000,
    signedAmountMinor: -25_500_000,
    currencyCode: "NGN",
    status: "COMPLETED",
    providerReference: null,
    failureReason: null,
    createdAt: "2026-11-25T10:12:15Z",
  },
  {
    id: "tx-03",
    referenceCode: "TX-7C19A330F2",
    transactionType: "BENEFICIARY_PAYOUT",
    category: "Beneficiary Transfer",
    direction: "DEBIT",
    description: "Priority #2 payout to Mum Monthly Allowance",
    destinationName: "Mum Monthly Allowance (****6789)",
    amountMinor: 12_000_000,
    signedAmountMinor: -12_000_000,
    currencyCode: "NGN",
    status: "COMPLETED",
    providerReference: "TRF_PSK_44910",
    failureReason: null,
    createdAt: "2026-11-25T10:12:30Z",
  },
  {
    id: "tx-04",
    referenceCode: "TX-2E54C109B8",
    transactionType: "BENEFICIARY_PAYOUT",
    category: "Beneficiary Transfer",
    direction: "DEBIT",
    description: "Priority #4 payout to Lekki Facility Levy",
    destinationName: "Lekki Facility Levy (****4412)",
    amountMinor: 5_000_000,
    signedAmountMinor: -5_000_000,
    currencyCode: "NGN",
    status: "FAILED",
    providerReference: "TRF_PSK_39112",
    failureReason: "Recipient bank gateway timeout — ready to retry",
    createdAt: "2026-10-25T09:45:05Z",
  },
];

const INITIAL_CASHFLOW: MonthlyCashFlowPoint[] = [
  { month: "Jun", walletAllocationsMinor: 34_000_000, beneficiaryPayoutsMinor: 15_000_000, salaryReceivedMinor: 75_000_000 },
  { month: "Jul", walletAllocationsMinor: 38_000_000, beneficiaryPayoutsMinor: 17_000_000, salaryReceivedMinor: 78_000_000 },
  { month: "Aug", walletAllocationsMinor: 38_000_000, beneficiaryPayoutsMinor: 17_000_000, salaryReceivedMinor: 78_000_000 },
  { month: "Sep", walletAllocationsMinor: 40_000_000, beneficiaryPayoutsMinor: 17_000_000, salaryReceivedMinor: 80_000_000 },
  { month: "Oct", walletAllocationsMinor: 39_000_000, beneficiaryPayoutsMinor: 17_000_000, salaryReceivedMinor: 78_000_000 },
  { month: "Nov", walletAllocationsMinor: 42_500_000, beneficiaryPayoutsMinor: 17_000_000, salaryReceivedMinor: 85_000_000 },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "November salary confirmed & split",
    body: "₦850,000.00 arrived in your Wema DVA and 4 rules allocated ₦595,000.00.",
    category: "SPLIT_COMPLETED",
    read: false,
    createdAt: "2026-11-25T10:12:45Z",
  },
  {
    id: "notif-2",
    title: "October estate levy requires retry",
    body: "Transfer to Lekki Facility Levy (****4412) timed out at recipient bank.",
    category: "TRANSFER_FAILED",
    read: false,
    createdAt: "2026-10-25T09:46:00Z",
  },
];

const INITIAL_PREFS: NotificationPreference = {
  emailSalaryReceived: true,
  emailSplitCompleted: true,
  emailTransferFailed: true,
  emailPaydayReminder: true,
  emailMonthlySummary: false,
  inAppEnabled: true,
};

const INITIAL_ADMIN_USERS: AdminUserSummary[] = [
  {
    id: "usr-0194-adaeze",
    fullName: "Adaeze Okafor",
    email: "adaeze.okafor@acme.ng",
    countryCode: "NG",
    kycStatus: "APPROVED",
    salaryAccountStatus: "ACTIVE",
    salaryBalanceMinor: 25_500_000,
    frozen: false,
    hasActiveDva: true,
    joinedAt: "2026-09-10T09:15:00Z",
  },
  {
    id: "usr-0205-tunde",
    fullName: "Tunde Balogun",
    email: "tunde.balogun@fintech.ng",
    countryCode: "NG",
    kycStatus: "PENDING_REVIEW",
    salaryAccountStatus: "PENDING",
    salaryBalanceMinor: 0,
    frozen: false,
    hasActiveDva: false,
    joinedAt: "2026-12-11T14:20:00Z",
  },
  {
    id: "usr-0211-amara",
    fullName: "Amara Nwosu",
    email: "amara.nwosu@globalcorp.io",
    countryCode: "GB",
    kycStatus: "ACTION_REQUIRED",
    salaryAccountStatus: "NOT_PROVISIONED",
    salaryBalanceMinor: 0,
    frozen: false,
    hasActiveDva: false,
    joinedAt: "2026-12-12T08:05:00Z",
  },
];

const INITIAL_PAYINS: AdminTestPayInRecord[] = [
  {
    id: "payin-001",
    userId: "usr-0194-adaeze",
    userName: "Adaeze Okafor",
    userEmail: "adaeze.okafor@acme.ng",
    amountMinor: 85_000_000,
    senderName: "Interswitch Engineering Payroll",
    triggerAutoSplit: true,
    status: "SUCCEEDED",
    createdAt: "2026-11-25T10:12:00Z",
  },
];

const INITIAL_AUDITS: AuditLogEntry[] = [
  {
    id: "aud-1",
    actor: "admin@paysplit.ng",
    action: "TEST_PAYIN_EXECUTED",
    target: "usr-0194-adaeze (₦850,000.00)",
    createdAt: "2026-11-25T10:12:00Z",
  },
  {
    id: "aud-2",
    actor: "adaeze.okafor@acme.ng",
    action: "SPLIT_EXECUTION_COMPLETED",
    target: "exec-nov-25",
    createdAt: "2026-11-25T10:12:42Z",
  },
];

export interface FixtureContextValue {
  uiMode: UIStateMode;
  setUiMode: (mode: UIStateMode) => void;
  user: UserProfileView;
  updateUser: (patch: Partial<UserProfileView>) => void;
  salaryAccount: SalaryAccountSummary;
  updateSalaryAccount: (patch: Partial<SalaryAccountSummary>) => void;
  salaryBalanceMinor: number;
  returnedExcludedMinor: number;
  wallets: WalletSummaryView[];
  addWallet: (wallet: WalletSummaryView) => void;
  updateWallet: (id: string, patch: Partial<WalletSummaryView>) => void;
  moveToSalary: (walletId: string, amountMinor: number, reason: string) => void;
  beneficiaries: BeneficiaryView[];
  addBeneficiary: (ben: BeneficiaryView) => void;
  removeBeneficiary: (id: string) => void;
  rules: SplitRuleView[];
  addRule: (rule: SplitRuleView) => void;
  updateRule: (id: string, patch: Partial<SplitRuleView>) => void;
  removeRule: (id: string) => void;
  executions: SplitExecutionSummaryView[];
  runManualSplitNow: () => SplitExecutionSummaryView;
  retryExecutionItem: (executionId: string, itemId: string) => void;
  transactions: TransactionSummaryView[];
  cashFlow: MonthlyCashFlowPoint[];
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  preferences: NotificationPreference;
  updatePreferences: (patch: Partial<NotificationPreference>) => void;
  adminUsers: AdminUserSummary[];
  decideUserKyc: (userId: string, decision: "APPROVED" | "REJECTED" | "ACTION_REQUIRED") => void;
  toggleUserFreeze: (userId: string) => void;
  testPayIns: AdminTestPayInRecord[];
  submitTestPayIn: (input: {
    userId: string;
    amountMinor: number;
    senderName: string;
    triggerAutoSplit: boolean;
  }) => void;
  auditLogs: AuditLogEntry[];
}

const FixtureContext = React.createContext<FixtureContextValue | null>(null);

export function FixtureStoreProvider({ children }: { children: React.ReactNode }) {
  const [uiMode, setUiMode] = React.useState<UIStateMode>("default");
  const [user, setUser] = React.useState<UserProfileView>(INITIAL_USER);
  const [salaryAccount, setSalaryAccount] = React.useState<SalaryAccountSummary>(INITIAL_SALARY_ACCOUNT);
  const [salaryBalanceMinor, setSalaryBalanceMinor] = React.useState<number>(25_500_000);
  const [returnedExcludedMinor, setReturnedExcludedMinor] = React.useState<number>(0);
  const [wallets, setWallets] = React.useState<WalletSummaryView[]>(INITIAL_WALLETS);
  const [beneficiaries, setBeneficiaries] = React.useState<BeneficiaryView[]>(INITIAL_BENEFICIARIES);
  const [rules, setRules] = React.useState<SplitRuleView[]>(INITIAL_RULES);
  const [executions, setExecutions] = React.useState<SplitExecutionSummaryView[]>(INITIAL_EXECUTIONS);
  const [transactions, setTransactions] = React.useState<TransactionSummaryView[]>(INITIAL_TRANSACTIONS);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [preferences, setPreferences] = React.useState<NotificationPreference>(INITIAL_PREFS);
  const [adminUsers, setAdminUsers] = React.useState<AdminUserSummary[]>(INITIAL_ADMIN_USERS);
  const [testPayIns, setTestPayIns] = React.useState<AdminTestPayInRecord[]>(INITIAL_PAYINS);
  const [auditLogs, setAuditLogs] = React.useState<AuditLogEntry[]>(INITIAL_AUDITS);

  const value = React.useMemo<FixtureContextValue>(
    () => ({
      uiMode,
      setUiMode,
      user,
      updateUser: (patch) => setUser((prev) => ({ ...prev, ...patch })),
      salaryAccount,
      updateSalaryAccount: (patch) => setSalaryAccount((prev) => ({ ...prev, ...patch })),
      salaryBalanceMinor,
      returnedExcludedMinor,
      wallets,
      addWallet: (w) =>
        setWallets((prev) => [{ ...w, id: w.id || nextEntityId("wal") }, ...prev]),
      updateWallet: (id, patch) =>
        setWallets((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w))),
      moveToSalary: (walletId, amountMinor, reason) => {
        const target = wallets.find((w) => w.id === walletId);
        if (!target || target.balanceMinor < amountMinor) return;
        setWallets((prev) =>
          prev.map((w) => (w.id === walletId ? { ...w, balanceMinor: w.balanceMinor - amountMinor } : w))
        );
        setSalaryBalanceMinor((prev) => prev + amountMinor);
        setReturnedExcludedMinor((prev) => prev + amountMinor);
        setTransactions((prev) => [
          {
            id: `tx-ret-${Date.now()}`,
            referenceCode: `TX-${Math.random().toString(16).slice(2, 12).toUpperCase()}`,
            transactionType: "WALLET_TO_SALARY",
            category: "Internal Return",
            direction: "CREDIT",
            description: `${target.name} → Salary Account (${reason})`,
            destinationName: "Salary Account",
            amountMinor,
            signedAmountMinor: amountMinor,
            currencyCode: "NGN",
            status: "COMPLETED",
            providerReference: null,
            failureReason: null,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      },
      beneficiaries,
      addBeneficiary: (ben) =>
        setBeneficiaries((prev) => [{ ...ben, id: ben.id || nextEntityId("ben") }, ...prev]),
      removeBeneficiary: (id) => setBeneficiaries((prev) => prev.filter((b) => b.id !== id)),
      rules,
      addRule: (rule) =>
        setRules((prev) =>
          [...prev, { ...rule, id: rule.id || nextEntityId("rule") }].sort(
            (a, b) => a.priority - b.priority
          )
        ),
      updateRule: (id, patch) =>
        setRules((prev) =>
          prev
            .map((r) => (r.id === id ? { ...r, ...patch } : r))
            .sort((a, b) => a.priority - b.priority)
        ),
      removeRule: (id) => setRules((prev) => prev.filter((r) => r.id !== id)),
      executions,
      runManualSplitNow: () => {
        const splittable = Math.max(0, salaryBalanceMinor - returnedExcludedMinor);
        let allocated = 0;
        const activeRules = rules.filter((r) => r.status === "ACTIVE").sort((a, b) => a.priority - b.priority);
        const items = activeRules.map((rule) => {
          const reqAmt =
            rule.allocationType === "PERCENTAGE" && rule.percentageBps
              ? Math.floor((splittable * rule.percentageBps) / 10_000)
              : rule.fixedAmountMinor ?? 0;
          const canFund = reqAmt > 0 && splittable - allocated >= reqAmt;
          if (canFund) {
            allocated += reqAmt;
          }
          return {
            id: `item-${rule.id}-${Date.now()}`,
            ruleNameSnapshot: rule.name,
            destinationType: rule.destinationType,
            destinationNameSnapshot: rule.destinationName,
            destinationSubtitleSnapshot:
              rule.destinationType === "WALLET" ? "Internal Wallet" : "External Beneficiary",
            allocationTypeSnapshot: rule.allocationType,
            allocationValueSnapshot:
              rule.allocationType === "PERCENTAGE"
                ? rule.percentageBps ?? 0
                : rule.fixedAmountMinor ?? 0,
            prioritySnapshot: rule.priority,
            requestedAmountMinor: reqAmt,
            allocatedAmountMinor: canFund ? reqAmt : 0,
            status: canFund ? ("SUCCEEDED" as const) : ("SKIPPED_INSUFFICIENT_FUNDS" as const),
            skipOrFailureReason: canFund ? null : "Skipped — Insufficient Funds",
          };
        });
        const newExec: SplitExecutionSummaryView = {
          id: `exec-manual-${Date.now()}`,
          triggerType: "MANUAL_RUN_NOW",
          baseSalaryMinor: splittable,
          totalAllocatedMinor: allocated,
          remainderMinor: Math.max(0, splittable - allocated),
          status: items.some((i) => i.status === "SKIPPED_INSUFFICIENT_FUNDS")
            ? "PARTIALLY_COMPLETED"
            : "COMPLETED",
          createdAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
          items,
        };
        setSalaryBalanceMinor((prev) => Math.max(0, prev - allocated));
        setExecutions((prev) => [newExec, ...prev]);
        return newExec;
      },
      retryExecutionItem: (executionId, itemId) => {
        setExecutions((prev) =>
          prev.map((exec) => {
            if (exec.id !== executionId) return exec;
            const nextItems = exec.items.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    allocatedAmountMinor: item.requestedAmountMinor,
                    status: "SUCCEEDED" as const,
                    skipOrFailureReason: null,
                  }
                : item
            );
            return {
              ...exec,
              status: "COMPLETED",
              items: nextItems,
            };
          })
        );
      },
      transactions,
      cashFlow: INITIAL_CASHFLOW,
      notifications,
      markNotificationRead: (id) =>
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))),
      markAllNotificationsRead: () =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
      preferences,
      updatePreferences: (patch) => setPreferences((prev) => ({ ...prev, ...patch })),
      adminUsers,
      decideUserKyc: (userId, decision) => {
        setAdminUsers((prev) =>
          prev.map((u) =>
            u.id === userId
              ? {
                  ...u,
                  kycStatus: decision,
                  salaryAccountStatus: decision === "APPROVED" ? "ACTIVE" : u.salaryAccountStatus,
                  hasActiveDva: decision === "APPROVED" ? true : u.hasActiveDva,
                }
              : u
          )
        );
        setAuditLogs((prev) => [
          {
            id: `aud-${Date.now()}`,
            actor: "admin@paysplit.ng",
            action: `KYC_${decision}`,
            target: userId,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      },
      toggleUserFreeze: (userId) => {
        setAdminUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, frozen: !u.frozen } : u))
        );
      },
      testPayIns,
      submitTestPayIn: ({ userId, amountMinor, senderName, triggerAutoSplit }) => {
        const targetUser = adminUsers.find((u) => u.id === userId);
        if (!targetUser) return;
        const record: AdminTestPayInRecord = {
          id: `payin-${Date.now()}`,
          userId,
          userName: targetUser.fullName,
          userEmail: targetUser.email,
          amountMinor,
          senderName,
          triggerAutoSplit,
          status: "SUCCEEDED",
          createdAt: new Date().toISOString(),
        };
        setTestPayIns((prev) => [record, ...prev]);
        setAdminUsers((prev) =>
          prev.map((u) =>
            u.id === userId ? { ...u, salaryBalanceMinor: u.salaryBalanceMinor + amountMinor } : u
          )
        );
        setAuditLogs((prev) => [
          {
            id: `aud-${Date.now()}`,
            actor: "admin@paysplit.ng",
            action: "TEST_PAYIN_EXECUTED",
            target: `${targetUser.email} (${amountMinor} minor)`,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      },
      auditLogs,
    }),
    [
      adminUsers,
      auditLogs,
      beneficiaries,
      executions,
      notifications,
      preferences,
      returnedExcludedMinor,
      rules,
      salaryAccount,
      salaryBalanceMinor,
      testPayIns,
      transactions,
      uiMode,
      user,
      wallets,
    ]
  );

  return <FixtureContext.Provider value={value}>{children}</FixtureContext.Provider>;
}

export function useFixtureStore(): FixtureContextValue {
  const ctx = React.useContext(FixtureContext);
  if (!ctx) {
    throw new Error("useFixtureStore must be used within FixtureStoreProvider");
  }
  return ctx;
}
