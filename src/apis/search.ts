import type { AutocompleteResponse } from './type/autocomplete'
import { API_BASE } from './request'

export function searchAutocomplete2(query: string) {
  return request<AutocompleteResponse>('/autocomplete/ql', { q: query })
}

export async function searchAutocomplete(query: string, signal?: AbortSignal): Promise<AutocompleteResponse> {
  const params = new URLSearchParams({ q: query })
  const res = await fetch(`${API_BASE}/autocomplete/ql?${params}`, { signal })
  if (!res.ok)
    throw new Error(`Autocomplete failed (${res.status})`)
  const data = await res.json()
  return Array.isArray(data) ? data : []
}
