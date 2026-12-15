"use client";


import { getLocalizedMessage } from "@/lib/localized-message";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  invalidateRestaurantPayoutRequestPages,
  restaurantPaymentManagementKeys,
} from "@/lib/restaurant-payment-management-cache";
import {
  createRestaurantPayoutRequest,
  getRestaurantPayoutRequests,
  getRestaurantPayoutProviderRequests,
  getRestaurantPaymentManagement,
  getRestaurantWallet,
  updateRestaurantPaymentMethods,
  type CreateRestaurantPayoutRequestPayload,
  type UpdateRestaurantPaymentMethodsPayload,
} from "@/services/restaurant-payment-management";

export { restaurantPaymentManagementKeys } from "@/lib/restaurant-payment-management-cache";

export const useRestaurantPaymentManagement = (
  restaurantId?: string | null,
  enabled = true,
) =>
  useQuery({
    queryKey: restaurantPaymentManagementKeys.detail(restaurantId),
    queryFn: () => getRestaurantPaymentManagement(restaurantId as string),
    enabled: Boolean(restaurantId) && enabled,
  });

export const useUpdateRestaurantCustomerPaymentMethods = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      restaurantId,
      payload,
    }: {
      restaurantId: string;
      payload: UpdateRestaurantPaymentMethodsPayload;
    }) => updateRestaurantPaymentMethods(restaurantId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: restaurantPaymentManagementKeys.detail(
          variables.restaurantId,
        ),
      });
      toast.success(getLocalizedMessage("message272"));
    },
    onError: (
      error: Error & { response?: { data?: { message?: string } } },
    ) => {
      toast.error(
        error.response?.data?.message ?? getLocalizedMessage("notification140"),
      );
    },
  });
};

export const useRestaurantWallet = (restaurantId?: string | null) =>
  useQuery({
    queryKey: restaurantPaymentManagementKeys.wallet(restaurantId),
    queryFn: () => getRestaurantWallet(restaurantId as string),
    enabled: Boolean(restaurantId),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });

export const useRestaurantPayoutRequests = (
  restaurantId?: string | null,
  page = 1,
  limit = 8,
) =>
  useQuery({
    queryKey: restaurantPaymentManagementKeys.payoutRequests(
      restaurantId,
      page,
      limit,
    ),
    queryFn: () =>
      getRestaurantPayoutRequests(restaurantId as string, page, limit),
    enabled: Boolean(restaurantId),
    placeholderData: (previousData) => previousData,
  });

export const useCreateRestaurantPayoutRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      restaurantId,
      payload,
    }: {
      restaurantId: string;
      payload: CreateRestaurantPayoutRequestPayload;
    }) => createRestaurantPayoutRequest(restaurantId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: restaurantPaymentManagementKeys.wallet(
          variables.restaurantId,
        ),
      });
      invalidateRestaurantPayoutRequestPages(
        queryClient,
        variables.restaurantId,
      );
      toast.success(getLocalizedMessage("message278"));
    },
    onError: (
      error: Error & { response?: { data?: { message?: string } } },
    ) => {
      toast.error(
        error.response?.data?.message ?? getLocalizedMessage("notification134"),
      );
    },
  });
};

export const useRestaurantPayoutProviderRequests = (
  restaurantId?: string | null,
) =>
  useQuery({
    queryKey:
      restaurantPaymentManagementKeys.payoutProviderRequests(restaurantId),
    queryFn: () => getRestaurantPayoutProviderRequests(restaurantId as string),
    enabled: Boolean(restaurantId),
  });
