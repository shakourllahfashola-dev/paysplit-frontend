export type UserRole = "CUSTOMER" | "ADMIN";

export type KycStatus =
  | "NOT_STARTED"
  | "PENDING_REVIEW"
  | "ACTION_REQUIRED"
  | "APPROVED"
  | "REJECTED";

export type KycIdType = "BVN" | "NIN" | "PASSPORT" | "NATIONAL_ID" | "DRIVERS_LICENSE";

export type SalaryAccountStatus = "NOT_PROVISIONED" | "PENDING" | "ACTIVE" | "FAILED";

export type WalletCategory = "RENT" | "SAVINGS" | "EMERGENCY" | "BILLS" | "TRAVEL" | "CUSTOM";

export type DestinationType = "WALLET" | "BENEFICIARY";

export type AllocationType = "PERCENTAGE" | "FIXED";

export type SplitRuleStatus = "ACTIVE" | "PAUSED";

export type SplitExecutionStatus =
  | "COMPLETED"
  | "PARTIALLY_COMPLETED"
  | "IN_PROGRESS"
  | "FAILED";

export type SplitItemStatus =
  | "SUCCEEDED"
  | "PENDING"
  | "SKIPPED_INSUFFICIENT_FUNDS"
  | "FAILED";

export interface UserProfileView {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  emailVerified: boolean;
  countryCode: string;
  phoneNumber: string | null;
  kycStatus: KycStatus;
  frozen: boolean;
  createdAt: string;
}

export interface SalaryAccountSummary {
  id: string;
  status: SalaryAccountStatus;
  bankName: string;
  accountNumber: string;
  accountName: string;
  currencyCode: string;
  expectedSalaryMinor: number | null;
  expectedPaydayDay: number | null;
  employerName: string | null;
  autoSplitEnabled: boolean;
  lastConfirmedSalaryAt: string | null;
}

export interface WalletSummaryView {
  id: string;
  name: string;
  category: WalletCategory;
  targetAmountMinor: number | null;
  balanceMinor: number;
  currencyCode: string;
  archived: boolean;
  createdAt: string;
}

export interface BeneficiaryView {
  id: string;
  alias: string;
  bankCode: string;
  bankName: string;
  accountNumberMasked: string;
  accountName: string;
  relationshipTag: string;
  verified: boolean;
  createdAt: string;
}

export interface SplitRuleView {
  id: string;
  name: string;
  destinationType: DestinationType;
  destinationId: string;
  destinationName: string;
  allocationType: AllocationType;
  percentageBps: number | null;
  fixedAmountMinor: number | null;
  priority: number;
  status: SplitRuleStatus;
  estimatedAmountMinor: number;
}

export interface SplitExecutionItemView {
  id: string;
  ruleNameSnapshot: string;
  destinationType: DestinationType;
  destinationNameSnapshot: string;
  destinationSubtitleSnapshot: string;
  allocationTypeSnapshot: AllocationType;
  allocationValueSnapshot: number;
  prioritySnapshot: number;
  requestedAmountMinor: number;
  allocatedAmountMinor: number;
  status: SplitItemStatus;
  skipOrFailureReason: string | null;
}

export interface SplitExecutionSummaryView {
  id: string;
  triggerType: "AUTO_DEPOSIT" | "MANUAL_RUN_NOW";
  baseSalaryMinor: number;
  totalAllocatedMinor: number;
  remainderMinor: number;
  status: SplitExecutionStatus;
  createdAt: string;
  completedAt: string | null;
  items: SplitExecutionItemView[];
}

export interface TransactionSummaryView {
  id: string;
  referenceCode: string;
  transactionType: string;
  category: string;
  direction: "CREDIT" | "DEBIT";
  description: string;
  destinationName: string | null;
  amountMinor: number;
  signedAmountMinor: number;
  currencyCode: string;
  status: "COMPLETED" | "PENDING" | "FAILED";
  providerReference: string | null;
  failureReason: string | null;
  createdAt: string;
}

export interface MonthlyCashFlowPoint {
  month: string;
  walletAllocationsMinor: number;
  beneficiaryPayoutsMinor: number;
  salaryReceivedMinor: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  category: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationPreference {
  emailSalaryReceived: boolean;
  emailSplitCompleted: boolean;
  emailTransferFailed: boolean;
  emailPaydayReminder: boolean;
  emailMonthlySummary: boolean;
  inAppEnabled: boolean;
}

export interface AdminUserSummary {
  id: string;
  fullName: string;
  email: string;
  countryCode: string;
  kycStatus: KycStatus;
  salaryAccountStatus: SalaryAccountStatus;
  salaryBalanceMinor: number;
  frozen: boolean;
  hasActiveDva: boolean;
  joinedAt: string;
}

export interface AdminTestPayInRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amountMinor: number;
  senderName: string;
  triggerAutoSplit: boolean;
  status: "SUCCEEDED" | "FAILED";
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
}

export type UIStateMode = "default" | "empty" | "loading" | "error";
