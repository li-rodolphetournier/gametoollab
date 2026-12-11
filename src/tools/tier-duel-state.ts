export type DuelState = {
  ordered: string[]
  pending: string[]
  low: number
  high: number
  votes: number
}

/** Use the set, not the current board order: moving a card between tiers does not reset a duel. */
export function duelSignature(ids: readonly string[]): string {
  return JSON.stringify([...ids].sort())
}

export function startDuel(ids: readonly string[]): DuelState {
  return { ordered: ids.slice(0, 1), pending: ids.slice(1), low: 0, high: Math.min(1, ids.length), votes: 0 }
}

export function duelPair(state: DuelState) {
  if (!state.pending.length) return undefined
  return {
    left: state.ordered[Math.floor((state.low + state.high) / 2)],
    right: state.pending[0],
  }
}

/** Insert each new card into the sorted result using binary search over prior choices. */
export function voteInDuel(state: DuelState, winner: string): DuelState {
  const pair = duelPair(state)
  if (!pair || (winner !== pair.left && winner !== pair.right)) return state
  const middle = Math.floor((state.low + state.high) / 2)
  const low = winner === pair.left ? middle + 1 : state.low
  const high = winner === pair.right ? middle : state.high
  const votes = state.votes + 1
  if (low < high) return { ...state, low, high, votes }

  const ordered = [...state.ordered.slice(0, low), pair.right, ...state.ordered.slice(low)]
  const pending = state.pending.slice(1)
  return { ordered, pending, low: 0, high: ordered.length, votes }
}

export function readDuelState(serialized: string | null, ids: readonly string[]): DuelState | undefined {
  if (!serialized || ids.length < 2) return
  try {
    const value = JSON.parse(serialized) as Partial<DuelState> | null
    if (!value || !Array.isArray(value.ordered) || !Array.isArray(value.pending)) return
    const { ordered, pending, low, high, votes } = value
    const all = [...ordered, ...pending]
    if (!ordered.length || all.length !== ids.length || new Set(all).size !== all.length ||
        all.some((id) => !ids.includes(id)) ||
        typeof low !== 'number' || typeof high !== 'number' || typeof votes !== 'number' ||
        !Number.isInteger(low) || !Number.isInteger(high) || !Number.isInteger(votes) || votes < 0 ||
        low < 0 || high > ordered.length ||
        (pending.length ? low >= high : low !== 0 || high !== ordered.length)) return
    return { ordered, pending, low, high, votes }
  } catch {
    return undefined
  }
}
