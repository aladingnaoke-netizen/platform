import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  email: string
  username: string
  role: string
  emailVerified: boolean
}

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  setAccessToken: (token: string | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setAccessToken: (token) => set({ accessToken: token }),
      logout: () => set({ user: null, accessToken: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
    }
  )
)

interface CartItem {
  id: string
  listingId: string
  quantity: number
  listing: any
}

interface CartState {
  items: CartItem[]
  total: number
  addItem: (item: CartItem) => void
  removeItem: (itemId: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  clearCart: () => void
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  total: 0,
  addItem: (item) => {
    const existingItem = get().items.find((i) => i.listingId === item.listingId)
    if (existingItem) {
      set({
        items: get().items.map((i) =>
          i.listingId === item.listingId ? { ...i, quantity: i.quantity + item.quantity } : i
        ),
        total: get().items.reduce((sum, i) => {
          const newQuantity = i.listingId === item.listingId ? i.quantity + item.quantity : i.quantity
          return sum + newQuantity * i.listing.price
        }, 0),
      })
    } else {
      set({
        items: [...get().items, item],
        total: get().total + item.quantity * item.listing.price,
      })
    }
  },
  removeItem: (itemId) => {
    const item = get().items.find((i) => i.id === itemId)
    set({
      items: get().items.filter((i) => i.id !== itemId),
      total: get().total - (item ? item.quantity * item.listing.price : 0),
    })
  },
  updateQuantity: (itemId, quantity) => {
    const item = get().items.find((i) => i.id === itemId)
    if (item) {
      set({
        items: get().items.map((i) => (i.id === itemId ? { ...i, quantity } : i)),
        total: get().total + (quantity - item.quantity) * item.listing.price,
      })
    }
  },
  clearCart: () => set({ items: [], total: 0 }),
}))
