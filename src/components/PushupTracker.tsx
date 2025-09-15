'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactConfetti from 'react-confetti'
import { supabase } from '@/utils/supabase-browser'
import { usePushupStore } from '@/store/pushups'

export default function PushupTracker() {
  const [showConfetti, setShowConfetti] = useState(false)
  const [windowSize, setWindowSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  })

  const { count, isLoading, incrementBy, loadTodayEntry } = usePushupStore()

  useEffect(() => {
    loadTodayEntry()
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [loadTodayEntry])

  useEffect(() => {
    if (count >= 100 && !showConfetti) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 5000)
    }
  }, [count])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      {showConfetti && (
        <ReactConfetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={500}
        />
      )}

      <motion.button
        className="absolute top-4 right-4 px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
        onClick={handleLogout}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Logout
      </motion.button>

      <div className="w-full max-w-md flex flex-col items-center space-y-8">
        <motion.div
          className="w-8 bg-gray-200 rounded-full overflow-hidden h-96 relative"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div
            className="absolute bottom-0 w-full bg-indigo-600 rounded-full"
            initial={{ height: '0%' }}
            animate={{ height: `${Math.min(count, 100)}%` }}
            transition={{ type: 'spring', damping: 20 }}
          />
        </motion.div>

        <motion.div
          className="text-4xl font-bold text-gray-900"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {count}
        </motion.div>

        <div className="grid grid-cols-2 gap-4 w-full">
          <div className="space-y-4">
            <motion.button
              className="w-full py-3 px-4 bg-indigo-600 text-white rounded-lg text-lg font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              onClick={() => incrementBy(1)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              +1
            </motion.button>
            <motion.button
              className="w-full py-3 px-4 bg-indigo-600 text-white rounded-lg text-lg font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              onClick={() => incrementBy(10)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              +10
            </motion.button>
          </div>
          <div className="space-y-4">
            <motion.button
              className="w-full py-3 px-4 bg-red-600 text-white rounded-lg text-lg font-semibold hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              onClick={() => incrementBy(-1)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              -1
            </motion.button>
            <motion.button
              className="w-full py-3 px-4 bg-red-600 text-white rounded-lg text-lg font-semibold hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              onClick={() => incrementBy(-10)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              -10
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}
