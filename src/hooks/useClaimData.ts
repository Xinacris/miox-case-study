import { useQuery } from '@tanstack/react-query'
import { ClaimDataSchema } from '@/lib/schemas'
import type { ClaimData } from '@/types/claim'
import claimDataRaw from '@/data/claim-data.json'

async function fetchClaimData(): Promise<ClaimData> {
  // Simulate network latency
  await new Promise((r) => setTimeout(r, 600))
  return ClaimDataSchema.parse(claimDataRaw)
}

export function useClaimData() {
  return useQuery({
    queryKey: ['claim'],
    queryFn: fetchClaimData,
    staleTime: 5 * 60 * 1000,
  })
}
