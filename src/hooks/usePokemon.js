import { useState, useEffect, useCallback } from 'react'
import { fetchRandomPokemon, fetchAllNames } from '../utils/pokeapi'

export function usePokemon(gen = 'all') {
  const [pokemon, setPokemon] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const p = await fetchRandomPokemon(gen)
      setPokemon(p)
    } catch (e) {
      setError('Failed to load Pokémon. Try again!')
    } finally {
      setLoading(false)
    }
  }, [gen])

  useEffect(() => { load() }, [load])

  return { pokemon, loading, error, reload: load }
}

export function useAllNames() {
  const [names, setNames] = useState([])
  useEffect(() => {
    fetchAllNames().then(setNames).catch(() => {})
  }, [])
  return names
}
