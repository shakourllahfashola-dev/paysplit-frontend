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

export type BeneficiaryStatus = "ACTIVE" | "INACTIVE";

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

export type TransferStatus =
  | "INITIATED"
  | "PENDING"
  | "RETRYING"
  | "SUCCESS"
  | "FAILED"
  | "REVERSED";

export interface UserProfileView {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  countryCode: string | null;
  currencyCode: string;
  timezone: string;
  role: UserRole;
  emailVerified: boolean;
  kycStatus: KycStatus;
  createdAt: string;
}

export interface RegisterResponse {
  userId: string;
  email: string;
  emailVerified: boolean;
  message: string;
}

export interface MessageResponse {
  message: string;
}

export interface KycSummaryView {
  id: string;
  regionCode: string;
  providerName: string;
  idType: KycIdType;
  idMasked: string;
  status: KycStatus;
  livenessPassed: boolean;
  failureReason: string | null;
  verifiedAt: string | null;
  createdAt: string;
}

export interface SalaryAccountSummary {
  id: string;
  providerName: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  currencyCode: string;
  status: SalaryAccountStatus;
  employerName: string | null;
  expectedSalaryMinor: number | null;
  expectedSalaryDay: number | null;
  nextExpectedPayday: string | null;
  disclaimer: string;
  provisionedAt: string | null;
}

export interface SalaryAccountViewResponse {
  provisioned: boolean;
  kycStatus: KycStatus;
  account: SalaryAccountSummary | null;
}

export interface OnboardingStatusResponse {
  profileCompleted: boolean;
  identitySubmitted: boolean;
  livenessPassed: boolean;
  kycApproved: boolean;
  salaryAccountProvisioned: boolean;
  salaryScheduleConfigured: boolean;
  nextStep: string;
  kycStatus: KycStatus;
  countryCode: string | null;
  currencyCode: string;
  phoneNumber: string | null;
  latestKyc: KycSummaryView | null;
  salaryAccount: SalaryAccountSummary | null;
}

export interface BankInfo {
  code: string;
  name: string;
  slug: string;
}

export interface ResolvedBankAccount {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface WalletSummaryView {
  id: string;
  name: string;
  category: WalletCategory;
  description: string | null;
  accentColor: string;
  targetAmountMinor: number | null;
  balanceMinor: number;
  currencyCode: string;
  progressPercent: number | null;
  createdAt: string;
}

export interface WalletDetailView extends WalletSummaryView {
  ledgerAccountId: string;
  totalAllocatedMinor: number;
  totalMovedBackMinor: number;
}

export interface WalletActivityItemView {
  transactionId: string;
  referenceCode: string;
  transactionType: string;
  direction: string;
  description: string;
  walletId: string;
  walletName: string;
  amountMinor: number;
  currencyCode: string;
  createdAt: string;
}

export interface WalletActivityPageResponse {
  items: WalletActivityItemView[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface MoveToSalaryResponse {
  transactionId: string;
  referenceCode: string;
  walletId: string;
  amountMinor: number;
  walletBalanceMinor: number;
  salaryBalanceMinor: number;
  createdAt: string;
}

export interface BeneficiaryView {
  id: string;
  name: string;
  bankCode: string;
  bankName: string;
  accountNumber: string | null;
  maskedAccountNumber: string;
  accountName: string;
  category: string;
  narration: string | null;
  status: BeneficiaryStatus;
  totalAllocatedMinor: number | null;
  createdAt: string;
}

export interface SplitRuleView {
  id: string;
  name: string;
  destinationType: DestinationType;
  destinationId: string;
  destinationName: string;
  destinationSubtitle: string;
  allocationType: AllocationType;
  fixedAmountMinor: number | null;
  percentageBps: number | null;
  priority: number;
  status: SplitRuleStatus;
  currencyCode: string;
  projectedAmountMinor: number;
  allocatedThisMonthMinor: number;
  createdAt: string;
}

export interface SplitRulesOverviewResponse {
  baselineSalaryMinor: number;
  totalSalaryBalanceMinor: number;
  splittableAvailableMinor: number;
  returnedWalletFundsExcludedMinor: number;
  projectedAllocatedMinor: number;
  projectedRemainderMinor: number;
  activePercentageBpsTotal: number;
  currencyCode: string;
  rules: SplitRuleView[];
  availableDestinations: Array<{
    destinationType: DestinationType;
    destinationId: string;
    name: string;
    subtitle: string;
    hasRule: boolean;
    existingRuleId: string | null;
  }>;
}

export interface RunNowPreviewItem {
  splitRuleId: string;
  ruleName: string;
  destinationType: DestinationType;
  destinationId: string;
  destinationName: string;
  allocationType: AllocationType;
  priority: number;
  requestedAmountMinor: number;
  projectedAmountMinor: number;
  willSkip: boolean;
  skipReason: string | null;
}

export interface RunNowPreviewResponse {
  targetSalaryDepositId: string | null;
  baseSalaryMinor: number;
  splittableAvailableMinor: number;
  totalSalaryBalanceMinor: number;
  returnedWalletFundsExcludedMinor: number;
  projectedAllocatedMinor: number;
  projectedRemainderMinor: number;
  currencyCode: string;
  canRunNow: boolean;
  blockedReason: string | null;
  items: RunNowPreviewItem[];
}

export interface SplitExecutionSummaryView {
  id: string;
  salaryDepositId: string;
  triggerType: "AUTOMATIC_PAYIN" | "MANUAL_RUN_NOW";
  baseSalaryMinor: number;
  availableBeforeMinor: number;
  totalAllocatedMinor: number;
  remainderMinor: number;
  currencyCode: string;
  status: SplitExecutionStatus;
  itemCount: number;
  startedAt: string;
  completedAt: string | null;
}

export interface SplitExecutionItemView {
  id: string;
  splitRuleId: string | null;
  ruleName: string;
  destinationType: DestinationType;
  destinationId: string;
  destinationName: string;
  destinationSubtitle: string;
  allocationType: AllocationType;
  allocationValue: number;
  priority: number;
  requestedAmountMinor: number;
  allocatedAmountMinor: number;
  availableAtEvaluationMinor: number;
  status: SplitItemStatus;
  skipOrFailureReason: string | null;
  transferStatus: TransferStatus | null;
  transferProviderReference: string | null;
}

export interface SplitExecutionDetailResponse extends SplitExecutionSummaryView {
  failureReason: string | null;
  items: SplitExecutionItemView[];
}

export interface SplitExecutionPageResponse {
  items: SplitExecutionSummaryView[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface TransactionSummaryView {
  id: string;
  referenceCode: string;
  transactionType: string;
  category: string;
  direction: string;
  description: string;
  destinationName: string | null;
  amountMinor: number;
  signedAmountMinor: number;
  currencyCode: string;
  status: string;
  providerReference: string | null;
  failureReason: string | null;
  createdAt: string;
}

export interface TransactionPageResponse {
  items: TransactionSummaryView[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  totalInflowMinor: number;
  totalOutflowMinor: number;
  netMinor: number;
}

export interface TransactionReceiptResponse extends TransactionSummaryView {
  metadata: Record<string, unknown>;
  ledgerEntries: Array<{
    accountId: string;
    accountType: string;
    direction: string;
    amountMinor: number;
  }>;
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

export interface NotificationsListResponse {
  unreadCount: number;
  items: NotificationItem[];
}

export interface NotificationPreference {
  emailSalaryReceived: boolean;
  emailSplitCompleted: boolean;
  emailTransferFailed: boolean;
  emailPaydayReminder: boolean;
  emailMonthlySummary: boolean;
  inAppEnabled: boolean;
  updatedAt?: string;
}

export interface DashboardSummaryResponse {
  kycStatus: KycStatus;
  salaryAccount: SalaryAccountSummary | null;
  salaryBalanceMinor: number;
  splittableAvailableMinor: number;
  returnedWalletFundsExcludedMinor: number;
  totalWalletBalanceMinor: number;
  pendingPayoutMinor: number;
  latestConfirmedSalaryMinor: number;
  projectedAllocatedMinor: number;
  projectedRemainderMinor: number;
  fundStatus: string;
  salaryExpectedButNotReceived: boolean;
  monthOverMonthChangePercent: number | null;
  currencyCode: string;
  monthlyCashFlow: MonthlyCashFlowPoint[];
  topWallets: WalletSummaryView[];
  recentTransactions: TransactionSummaryView[];
  unreadNotificationCount: number;
  recentNotifications: NotificationItem[];
}

export interface AdminCustomerSummaryView {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  countryCode: string | null;
  kycStatus: KycStatus;
  emailVerified: boolean;
  active: boolean;
  hasSalaryAccount: boolean;
  createdAt: string;
}

export interface AdminOverviewResponse {
  totalUsers: number;
  verifiedUsers: number;
  pendingVerificationUsers: number;
  suspendedUsers: number;
  totalSalaryPaidMinor: number;
  totalVolumeProcessedMinor: number;
  pendingTransfersCount: number;
  failedTransfersCount: number;
  failedWebhooksCount: number;
  recentUsers: AdminCustomerSummaryView[];
  recentSalaryPayments: Array<{
    id: string;
    userId: string;
    customerName: string;
    customerEmail: string;
    amountMinor: number;
    currencyCode: string;
    status: string;
    receivedAt: string;
  }>;
}

export interface AdminUsersPageResponse {
  items: AdminCustomerSummaryView[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminUserDetailResponse {
  user: AdminCustomerSummaryView;
  latestKyc: KycSummaryView | null;
  salaryAccount: SalaryAccountSummary | null;
  salaryBalanceMinor: number;
  wallets: WalletSummaryView[];
  beneficiaries: BeneficiaryView[];
  splitRules: SplitRuleView[];
  recentExecutions: SplitExecutionSummaryView[];
}

export interface AdminTestPayInView {
  id: string;
  adminUserId: string;
  targetUserId: string;
  targetCustomerName: string;
  targetCustomerEmail: string;
  salaryAccountId: string;
  salaryDepositId: string;
  splitExecutionId: string | null;
  providerReference: string;
  senderName: string;
  amountMinor: number;
  currencyCode: string;
  triggerAutoSplit: boolean;
  status: string;
  executionStatus: string | null;
  notes: string | null;
  createdAt: string;
}

export interface AdminTestPayInPageResponse {
  items: AdminTestPayInView[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminGlobalTransactionView {
  id: string;
  referenceCode: string;
  transactionType: string;
  description: string;
  amountMinor: number;
  currencyCode: string;
  customerId: string | null;
  customerEmail: string | null;
  customerName: string | null;
  status: string;
  createdAt: string;
}

export interface AdminTransactionsPageResponse {
  items: AdminGlobalTransactionView[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminAuditLogPageResponse {
  items: Array<{
    id?: string;
    ID?: string;
    actorUserId?: string | null;
    ActorID?: string | null;
    actorRole?: string;
    ActorRole?: string;
    action?: string;
    Action?: string;
    entityType?: string;
    EntityType?: string;
    entityId?: string;
    EntityID?: string;
    createdAt?: string;
    CreatedAt?: string;
  }>;
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminSystemStatusResponse {
  paystackConfigured: boolean;
  dojahConfigured: boolean;
  emailProvider: string;
  emailConfigured: boolean;
  defaultCurrency: string;
  defaultTimezone: string;
  totalWebhooksCount: number;
  failedWebhooksCount: number;
  pendingTransfersCount: number;
  failedTransfersCount: number;
}
