import { describe, expect, it } from "vitest";
import {
  adminTestPayInSchema,
  beneficiaryFormSchema,
  kycIdentitySchema,
  onboardingProfileSchema,
  registerSchema,
  splitRuleFormSchema,
} from "@/modules/validation/schemas";

describe("PaySplit Zod v4 validation schemas", () => {
  it("enforces strong password rules and terms acceptance on registration", () => {
    const bad = registerSchema.safeParse({
      firstName: "A",
      lastName: "Okafor",
      email: "bad-email",
      countryCode: "NG",
      password: "weak",
      confirmPassword: "other",
      acceptTerms: false,
    });
    expect(bad.success).toBe(false);

    const good = registerSchema.safeParse({
      firstName: "Adaeze",
      lastName: "Okafor",
      email: "Adaeze@Company.NG",
      countryCode: "NG",
      password: "Password123",
      confirmPassword: "Password123",
      acceptTerms: true,
    });
    expect(good.success).toBe(true);
    if (good.success) {
      expect(good.data.email).toBe("adaeze@company.ng");
    }
  });

  it("validates Nigeria vs international phone & 11-digit BVN/NIN rules", () => {
    expect(
      onboardingProfileSchema.safeParse({
        firstName: "Adaeze",
        lastName: "Okafor",
        countryCode: "NG",
        phoneNumber: "12345",
        dateOfBirth: "1995-04-18",
        residentialAddress: "14 Admiralty Way, Lekki",
      }).success
    ).toBe(false);

    expect(
      kycIdentitySchema.safeParse({
        countryCode: "NG",
        idType: "BVN",
        idNumber: "12345",
      }).success
    ).toBe(false);

    expect(
      kycIdentitySchema.safeParse({
        countryCode: "NG",
        idType: "BVN",
        idNumber: "22345678901",
      }).success
    ).toBe(true);

    expect(
      kycIdentitySchema.safeParse({
        countryCode: "GB",
        idType: "PASSPORT",
        idNumber: "UK9901827",
      }).success
    ).toBe(true);
  });

  it("validates 10-digit NUBAN beneficiary account and split rule boundaries", () => {
    expect(
      beneficiaryFormSchema.safeParse({
        alias: "Mum",
        bankCode: "058",
        accountNumber: "1234",
        relationshipTag: "Family",
      }).success
    ).toBe(false);

    expect(
      splitRuleFormSchema.safeParse({
        name: "Rent",
        destinationType: "WALLET",
        destinationId: "wal-1",
        allocationType: "PERCENTAGE",
        allocationValue: "105",
        priority: 1,
      }).success
    ).toBe(false);

    expect(
      adminTestPayInSchema.safeParse({
        userId: "usr-1",
        amountMajor: "850000",
        senderName: "Employer Payroll",
        triggerAutoSplit: true,
      }).success
    ).toBe(true);
  });
});
