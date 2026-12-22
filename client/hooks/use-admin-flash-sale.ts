import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createFlashSaleAction } from "@/actions/flash-sale.action";
import { unwrapActionResult } from "@/lib/action-result";

export function useCreateFlashSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      data: Parameters<typeof createFlashSaleAction>[0],
    ) => unwrapActionResult(await createFlashSaleAction(data)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["small-ecommerce", "products"],
      });
    },
  });
}
