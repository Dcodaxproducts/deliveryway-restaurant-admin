import { describe, expect, it } from "vitest";

import { editBranchSchema } from "@/components/pages/branches/forms/EditBranchForm/edit-branch.schema";

const validEditBranchPayload = {
  name: "Berlin Mitte",
  branchAdmin: {
    email: "filiale@beispielrestaurant.de",
    firstName: "Max",
    lastName: "Mustermann",
    phone: "+493012345678",
    password: "",
  },
};

describe("edit branch schema", () => {
  it("accepts valid branch admin email", () => {
    const result = editBranchSchema.safeParse(validEditBranchPayload);

    expect(result.success).toBe(true);
  });

  it("accepts German comma decimals for delivery radius and fees", () => {
    const result = editBranchSchema.safeParse({
      ...validEditBranchPayload,
      settings: {
        deliveryConfig: {
          mode: "RADIUS",
          radiusKm: "1,5",
          minOrderAmount: "0",
          deliveryFee: "3,50",
          isFreeDelivery: false,
          freeDeliveryThreshold: "0",
          zones: [],
          zoneBands: [],
          postalCodeRules: [],
        },
      },
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid branch admin email", () => {
    const result = editBranchSchema.safeParse({
      ...validEditBranchPayload,
      branchAdmin: {
        ...validEditBranchPayload.branchAdmin,
        email: "not-an-email",
      },
    });

    expect(result.success).toBe(false);
  });

  it("does not require password while editing", () => {
    const result = editBranchSchema.safeParse({
      ...validEditBranchPayload,
      branchAdmin: {
        ...validEditBranchPayload.branchAdmin,
        password: undefined,
      },
    });

    expect(result.success).toBe(true);
  });

  it("allows an empty password while editing", () => {
    const result = editBranchSchema.safeParse({
      ...validEditBranchPayload,
      branchAdmin: {
        ...validEditBranchPayload.branchAdmin,
        password: "",
      },
    });

    expect(result.success).toBe(true);
  });

  it("accepts backend nulls for optional edit strings", () => {
    const result = editBranchSchema.safeParse({
      ...validEditBranchPayload,
      description: null,
      restaurantId: null,
      street: null,
      shopNumber: null,
      area: null,
      postalCode: null,
      city: null,
      state: null,
      country: null,
      logoUrl: null,
      coverImage: null,
      address: {
        street: null,
        shopNumber: null,
        area: null,
        postalCode: null,
        city: null,
        state: null,
        country: null,
      },
      branchAdmin: {
        email: null,
        firstName: null,
        lastName: null,
        phone: null,
        password: null,
      },
    });

    expect(result.success).toBe(true);
  });

  it("rejects a short password when a new password is entered", () => {
    const result = editBranchSchema.safeParse({
      ...validEditBranchPayload,
      branchAdmin: {
        ...validEditBranchPayload.branchAdmin,
        password: "short",
      },
    });

    expect(result.success).toBe(false);
  });
});
