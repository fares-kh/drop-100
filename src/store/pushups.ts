import { create } from 'zustand'
import { supabase, type PushupEntry } from '@/utils/supabase'

interface PushupStore {
  count: number
  isLoading: boolean
  entry: PushupEntry | null
  setCount: (count: number) => void
  incrementBy: (amount: number) => Promise<void>
  loadTodayEntry: () => Promise<void>
}

export const usePushupStore = create<PushupStore>((set, get) => ({
  count: 0,
  isLoading: true,
  entry: null,
  setCount: (count) => set({ count }),
  incrementBy: async (amount) => {
    const newCount = Math.max(0, get().count + amount)
    set({ count: newCount })
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const entry = get().entry
    if (entry) {
      await supabase
        .from('pushups')
        .update({ count: newCount })
        .eq('id', entry.id)
    } else {
      const { data } = await supabase
        .from('pushups')
        .insert([
          {
            user_id: user.id,
            date: new Date().toISOString().split('T')[0],
            count: newCount,
          },
        ])
        .select()
      if (data && data[0]) {
        set({ entry: data[0] })
      }
    }
  },
  loadTodayEntry: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      set({ isLoading: false })
      return
    }

    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('pushups')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .single()

    if (data) {
      set({ count: data.count, entry: data })
    }
    set({ isLoading: false })
  },
}))
