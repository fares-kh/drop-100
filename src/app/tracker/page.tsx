'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import PushupTracker from '@/components/PushupTracker'
import { supabase } from '@/utils/supabase-browser'

export default function TrackerPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.replace('/')
      }
      setIsLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace('/')
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return <PushupTracker />
}
