"use client";

import { infiniteQueryOptions, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { posPrinterApi, type CreatePosPrinterAccountPayload } from "@/services/pos-printer";

export const posPrinterAccountKeys = {
  all: ["pos-printer-accounts"] as const,
  list: (restaurantId: string) => ["pos-printer-accounts", "list", restaurantId] as const,
};

export const getPosPrinterAccountsQueryOptions = (restaurantId: string, enabled = true) =>
  infiniteQueryOptions({
    queryKey: posPrinterAccountKeys.list(restaurantId),
    queryFn: ({ pageParam, signal }) => posPrinterApi.list({
      restaurantId,
      cursor: pageParam,
      limit: 20,
      signal,
    }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.nextCursor ?? undefined : undefined,
    enabled: enabled && Boolean(restaurantId),
  });

export const usePosPrinterAccounts = (restaurantId: string, enabled = true) =>
  useInfiniteQuery(getPosPrinterAccountsQueryOptions(restaurantId, enabled));

export const useCreatePosPrinterAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePosPrinterAccountPayload) => posPrinterApi.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: posPrinterAccountKeys.all }),
  });
};

export const useUpdatePosPrinterStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => posPrinterApi.updateStatus(id, isActive),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: posPrinterAccountKeys.all }),
  });
};

export const useResetPosPrinterPassword = () => useMutation({
  mutationFn: ({ id, newPassword }: { id: string; newPassword: string }) => posPrinterApi.resetPassword(id, newPassword),
});
