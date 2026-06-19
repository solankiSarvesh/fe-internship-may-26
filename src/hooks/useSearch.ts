import { useState, useEffect } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'
import { useDebounce } from './useDebounce'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('q') || ''
  })
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const debouncedQuery = useDebounce(query, 300)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const currentQ = params.get('q') || ''
    if (query !== currentQ) {
      if (query.trim()) {
        params.set('q', query)
      } else {
        params.delete('q')
      }
      const searchStr = params.toString()
      const newUrl = window.location.pathname + (searchStr ? `?${searchStr}` : '')
      window.history.replaceState(null, '', newUrl)
    }
  }, [query])

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search)
      setQuery(params.get('q') || '')
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    let active = true

    const performSearch = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const data = await searchItems(debouncedQuery)
        if (active) {
          setResults(data)
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || 'An error occurred during search')
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    performSearch()

    return () => {
      active = false
    }
  }, [debouncedQuery])

  return { query, setQuery, results, isLoading, error }
}

