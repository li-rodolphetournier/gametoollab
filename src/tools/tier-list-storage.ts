export type Rank = string
export type TierRow = { id: Rank; label: string; color: string }
export type Entry = { id: string; label: string; rank: Rank; image?: string }
export type SavedList = { id: string; title: string; entries: Entry[]; updatedAt: number; rows?: TierRow[] }

const storeName = 'lists'

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('gametoollab-tier-lists', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function runTransaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await openDatabase()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(storeName, mode)
      const request = action(transaction.objectStore(storeName))
      transaction.oncomplete = () => resolve(request.result)
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    database.close()
  }
}

export async function readTierLists(): Promise<SavedList[]> {
  const lists: SavedList[] = await runTransaction('readonly', (store) => store.getAll())
  return lists.sort((left, right) => right.updatedAt - left.updatedAt)
}

export async function saveTierList(list: SavedList) {
  await runTransaction('readwrite', (store) => store.put(list))
}

export async function deleteTierList(id: string) {
  await runTransaction('readwrite', (store) => store.delete(id))
}
