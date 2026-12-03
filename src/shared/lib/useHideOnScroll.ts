'use client'

import { useEffect, useState } from 'react'

const travel = 8
const topZone = 60

export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y <= topZone) setHidden(false)
      else if (y - lastY > travel) setHidden(true)
      else if (lastY - y > travel) setHidden(false)
      else return
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return hidden
}
