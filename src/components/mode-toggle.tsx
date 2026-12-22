'use client'

import { Moon, Sun } from 'lucide-react'
import { useEffect, useSyncExternalStore } from 'react'

const themeEvent = 'theme-change'

function subscribe(onStoreChange: () => void) {
  window.addEventListener(themeEvent, onStoreChange)
  window.addEventListener('storage', onStoreChange)
  return () => {
    window.removeEventListener(themeEvent, onStoreChange)
    window.removeEventListener('storage', onStoreChange)
  }
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function getServerThemeSnapshot() {
  return 'dark'
}

export default function ModeToggle() {
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getServerThemeSnapshot)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const shouldUseDark = savedTheme ? savedTheme === 'dark' : true
    document.documentElement.classList.toggle('dark', shouldUseDark)
    window.dispatchEvent(new Event(themeEvent))
  }, [])

  const isDark = theme === 'dark'

  function toggleTheme() {
    const nextTheme = isDark ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', nextTheme === 'dark')
    localStorage.setItem('theme', nextTheme)
    window.dispatchEvent(new Event(themeEvent))
  }

  return (
    <button
      type='button'
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      onClick={toggleTheme}
      className='flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800'
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
