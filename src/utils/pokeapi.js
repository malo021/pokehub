const BASE = 'https://pokeapi.co/api/v2'

export const GEN_RANGES = {
  'all':  [1, 898],
  'gen1': [1, 151],
  'gen2': [152, 251],
  'gen3': [252, 386],
  'gen4': [387, 493],
  'gen5': [494, 649],
  'gen6': [650, 898],
}

export const GEN_LABELS = {
  'all':  'All Gens',
  'gen1': 'Gen I',
  'gen2': 'Gen II',
  'gen3': 'Gen III',
  'gen4': 'Gen IV',
  'gen5': 'Gen V',
  'gen6': 'Gen VI+',
}

export function randInt(a, b) {
  return Math.floor(Math.random() * (b - a + 1)) + a
}

export async function fetchPokemon(id) {
  const res = await fetch(`${BASE}/pokemon/${id}`)
  return res.json()
}

export async function fetchAllNames() {
  const res = await fetch(`${BASE}/pokemon?limit=898`)
  const data = await res.json()
  return data.results.map(p => p.name)
}

export async function fetchRandomPokemon(gen = 'all') {
  const [lo, hi] = GEN_RANGES[gen]
  const id = randInt(lo, hi)
  return fetchPokemon(id)
}

export function getSprite(pokemon) {
  return (
    pokemon.sprites?.other?.['official-artwork']?.front_default ||
    pokemon.sprites?.front_default ||
    ''
  )
}

export function getBST(pokemon) {
  return pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0)
}

export function formatName(name) {
  return name
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export const TYPE_COLORS = {
  normal:   '#A8A090',
  fire:     '#F08030',
  water:    '#6890F0',
  electric: '#F8D030',
  grass:    '#78C850',
  ice:      '#98D8D8',
  fighting: '#C03028',
  poison:   '#A040A0',
  ground:   '#E0C068',
  flying:   '#A890F0',
  psychic:  '#F85888',
  bug:      '#A8B820',
  rock:     '#B8A038',
  ghost:    '#705898',
  dragon:   '#7038F8',
  dark:     '#705848',
  steel:    '#B8B8D0',
  fairy:    '#EE99AC',
}

export const TYPE_CHART = {
  normal:   { weakTo:['fighting'], immuneTo:['ghost'], resistantTo:[] },
  fire:     { weakTo:['water','ground','rock'], immuneTo:[], resistantTo:['fire','grass','ice','bug','steel','fairy'] },
  water:    { weakTo:['electric','grass'], immuneTo:[], resistantTo:['fire','water','ice','steel'] },
  electric: { weakTo:['ground'], immuneTo:[], resistantTo:['electric','flying','steel'] },
  grass:    { weakTo:['fire','ice','poison','flying','bug'], immuneTo:[], resistantTo:['water','electric','grass','ground'] },
  ice:      { weakTo:['fire','fighting','rock','steel'], immuneTo:[], resistantTo:['ice'] },
  fighting: { weakTo:['flying','psychic','fairy'], immuneTo:[], resistantTo:['bug','rock','dark'] },
  poison:   { weakTo:['ground','psychic'], immuneTo:[], resistantTo:['grass','fighting','poison','bug','fairy'] },
  ground:   { weakTo:['water','grass','ice'], immuneTo:['electric'], resistantTo:['poison','rock'] },
  flying:   { weakTo:['electric','ice','rock'], immuneTo:['ground'], resistantTo:['grass','fighting','bug'] },
  psychic:  { weakTo:['bug','ghost','dark'], immuneTo:[], resistantTo:['fighting','psychic'] },
  bug:      { weakTo:['fire','flying','rock'], immuneTo:[], resistantTo:['grass','fighting','ground'] },
  rock:     { weakTo:['water','grass','fighting','ground','steel'], immuneTo:[], resistantTo:['normal','fire','poison','flying'] },
  ghost:    { weakTo:['ghost','dark'], immuneTo:['normal','fighting'], resistantTo:['poison','bug'] },
  dragon:   { weakTo:['ice','dragon','fairy'], immuneTo:[], resistantTo:['fire','water','electric','grass'] },
  dark:     { weakTo:['fighting','bug','fairy'], immuneTo:['psychic'], resistantTo:['ghost','dark'] },
  steel:    { weakTo:['fire','fighting','ground'], immuneTo:['poison'], resistantTo:['normal','grass','ice','flying','psychic','bug','rock','dragon','steel','fairy'] },
  fairy:    { weakTo:['poison','steel'], immuneTo:['dragon'], resistantTo:['fighting','bug','dark'] },
}

export const ALL_TYPES = Object.keys(TYPE_CHART)

// Cache so we don't re-fetch the same species repeatedly
const evolutionCache = new Map()

export async function isFullyEvolved(pokemon) {
  try {
    const speciesRes = await fetch(`${BASE}/pokemon-species/${pokemon.id}`)
    const species = await speciesRes.json()
    const chainUrl = species.evolution_chain.url

    let chain
    if (evolutionCache.has(chainUrl)) {
      chain = evolutionCache.get(chainUrl)
    } else {
      const chainRes = await fetch(chainUrl)
      chain = await chainRes.json()
      evolutionCache.set(chainUrl, chain)
    }

    // Collect all fully-evolved species (those with no further evolutions)
    const fullyEvolved = []
    function walk(node) {
      if (node.evolves_to.length === 0) {
        fullyEvolved.push(node.species.name)
      } else {
        node.evolves_to.forEach(walk)
      }
    }
    walk(chain.chain)

    return fullyEvolved.includes(pokemon.name)
  } catch {
    return true // if check fails, just allow it
  }
}

export async function fetchRandomFullyEvolved(gen = 'all') {
  const [lo, hi] = GEN_RANGES[gen]
  let attempts = 0
  while (attempts < 20) {
    const id = randInt(lo, hi)
    const p = await fetchPokemon(id)
    const evolved = await isFullyEvolved(p)
    if (evolved) return p
    attempts++
  }
  // fallback: return whatever we got last
  return fetchPokemon(randInt(lo, hi))
}
