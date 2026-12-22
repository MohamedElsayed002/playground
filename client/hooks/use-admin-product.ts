import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createAdminProductAction } from "@/actions/admin-product.action";

export function useCreateAdminProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminProductAction,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["small-ecommerce", "products"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["small-ecommerce", "admin-dashboard", "stats"],
        }),
      ]);
    },
  });
}
