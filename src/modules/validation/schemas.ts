import { z } from "zod";

const NIGERIA_PHONE_REGEX = /^(\+234|0)[789][01]\d{8}$/;
const INTL_PHONE_REGEX = /^\+[1-9]\d{6,14}$/;
const NUBAN_REGEX = /^\d{10}$/;
const BVN_OR_NIN_REGEX = /^\d{11}$/;

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Include at least one uppercase letter")
  .regex(/[a-z]/, "Include at least one lowercase letter")
  .regex(/\d/, "Include at least one number");

export const loginSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, "First name is required"),
    lastName: z.string().trim().min(2, "Last name is required"),
    email: z.email("Enter a valid work or personal email").trim().toLowerCase(),
    countryCode: z.enum(["NG", "GB", "US", "CA", "GH"]),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your password"),
    acceptTerms: z.literal(true, {
      error: "Please accept the PaySplit Terms and Privacy Policy",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const verifyOtpSchema = z.object({
  email: z.email("Valid email required"),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export const forgotPasswordSchema = z.object({
  email: z.email("Enter your registered email address").trim().toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    email: z.email("Valid email required").trim().toLowerCase(),
    otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit reset code"),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const onboardingProfileSchema = z
  .object({
    firstName: z.string().trim().min(2, "First name is required"),
    lastName: z.string().trim().min(2, "Last name is required"),
    countryCode: z.enum(["NG", "GB", "US", "CA", "GH"]),
    phoneNumber: z.string().trim().min(7, "Phone number is required"),
    dateOfBirth: z.string().trim().min(8, "Date of birth is required"),
    residentialAddress: z.string().trim().min(6, "Residential address is required"),
  })
  .superRefine((data, ctx) => {
    if (data.countryCode === "NG") {
      if (!NIGERIA_PHONE_REGEX.test(data.phoneNumber.replace(/\s+/g, ""))) {
        ctx.addIssue({
          code: "custom",
          path: ["phoneNumber"],
          message: "Enter a valid Nigerian number (e.g. +2348012345678 or 08012345678)",
        });
      }
    } else if (!INTL_PHONE_REGEX.test(data.phoneNumber.replace(/\s+/g, ""))) {
      ctx.addIssue({
        code: "custom",
        path: ["phoneNumber"],
        message: "Include international country code (e.g. +447700900123)",
      });
    }
  });

export const kycIdentitySchema = z
  .object({
    countryCode: z.enum(["NG", "GB", "US", "CA", "GH"]),
    idType: z.enum(["BVN", "NIN", "PASSPORT", "NATIONAL_ID", "DRIVERS_LICENSE"]),
    idNumber: z.string().trim().min(6, "Identity number is required"),
  })
  .superRefine((data, ctx) => {
    if (data.countryCode === "NG" && (data.idType === "BVN" || data.idType === "NIN")) {
      if (!BVN_OR_NIN_REGEX.test(data.idNumber)) {
        ctx.addIssue({
          code: "custom",
          path: ["idNumber"],
          message: `${data.idType} must be exactly 11 digits`,
        });
      }
    }
  });

export const salarySetupSchema = z.object({
  expectedSalaryMajor: z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid amount (e.g. 850000)")
    .refine((v) => Number(v) >= 1000, "Minimum expected salary is ₦1,000"),
  expectedPaydayDay: z.coerce
    .number()
    .int()
    .min(1, "Payday must be between 1 and 31")
    .max(31, "Payday must be between 1 and 31"),
  employerName: z.string().trim().min(2, "Employer name is required"),
  autoSplitEnabled: z.boolean(),
});

export const walletFormSchema = z.object({
  name: z.string().trim().min(2, "Wallet name is required").max(40, "Max 40 characters"),
  category: z.enum(["RENT", "SAVINGS", "EMERGENCY", "BILLS", "TRAVEL", "CUSTOM"]),
  targetAmountMajor: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^\d+(?:\.\d{1,2})?$/.test(val),
      "Enter a valid numeric goal amount"
    ),
});

export const moveToSalarySchema = z.object({
  amountMajor: z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid amount")
    .refine((val) => Number(val) > 0, "Amount must be greater than zero"),
  reason: z.string().trim().min(3, "Provide a short transfer note").max(120),
});

export const beneficiaryFormSchema = z.object({
  alias: z.string().trim().min(2, "Beneficiary nickname is required").max(40),
  bankCode: z.string().trim().min(3, "Select a bank"),
  accountNumber: z.string().trim().regex(NUBAN_REGEX, "Account number must be 10 digits"),
  relationshipTag: z.string().trim().min(2, "Relationship tag is required").max(30),
});

export const splitRuleFormSchema = z
  .object({
    name: z.string().trim().min(2, "Rule name is required").max(40),
    destinationType: z.enum(["WALLET", "BENEFICIARY"]),
    destinationId: z.string().trim().min(1, "Select a destination"),
    allocationType: z.enum(["PERCENTAGE", "FIXED"]),
    allocationValue: z
      .string()
      .trim()
      .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid positive number"),
    priority: z.number().int().min(1).max(10),
  })
  .superRefine((data, ctx) => {
    const num = Number(data.allocationValue);
    if (data.allocationType === "PERCENTAGE") {
      if (num <= 0 || num > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["allocationValue"],
          message: "Percentage must be between 0.01% and 100%",
        });
      }
    } else if (num < 100) {
      ctx.addIssue({
        code: "custom",
        path: ["allocationValue"],
        message: "Fixed split must be at least ₦100",
      });
    }
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const adminTestPayInSchema = z.object({
  userId: z.string().trim().min(1, "Select a verified customer"),
  amountMajor: z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid Naira amount")
    .refine((v) => Number(v) >= 500, "Minimum test pay-in is ₦500"),
  senderName: z.string().trim().min(2, "Sender name is required").max(80),
  triggerAutoSplit: z.boolean(),
  notes: z.string().trim().max(200).optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type OnboardingProfileValues = z.infer<typeof onboardingProfileSchema>;
export type KycIdentityValues = z.infer<typeof kycIdentitySchema>;
export type SalarySetupValues = z.infer<typeof salarySetupSchema>;
export type WalletFormValues = z.infer<typeof walletFormSchema>;
export type MoveToSalaryValues = z.infer<typeof moveToSalarySchema>;
export type BeneficiaryFormValues = z.infer<typeof beneficiaryFormSchema>;
export type SplitRuleFormValues = z.infer<typeof splitRuleFormSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
export type AdminTestPayInValues = z.infer<typeof adminTestPayInSchema>;
