// hooks/use-branches.ts
'use client'

import { useState, useEffect } from 'react'

type Branch = {
  id: string
  code: string
  name: string
  type: string
  isActive: boolean
}

export function useBranches() {
  const [branches, setBranches] = useState<Branch[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchBranches() {
      try {
        const response = await fetch('/api/branches')
        if (!response.ok) {
          throw new Error('Failed to fetch branches')
        }
        const data = await response.json()
        setBranches(data.branches)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load branches')
      } finally {
        setIsLoading(false)
      }
    }

    fetchBranches()
  }, [])

  return { data: branches, isLoading, error }
}