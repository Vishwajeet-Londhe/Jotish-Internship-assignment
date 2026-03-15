import { useState, useCallback, useMemo, useRef, useEffect } from 'react'

interface UseVirtualScrollOptions {
  totalItems: number
  itemHeight: number
  containerHeight: number
  overscan?: number
}

interface VirtualScrollResult {
  visibleItems: { index: number; offsetTop: number }[]
  totalHeight: number
  scrollTop: number
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void
  containerRef: React.RefObject<HTMLDivElement | null>
}

/**
 * Custom virtualization hook.
 *
 * Virtualization Math:
 * - totalHeight = totalItems * itemHeight (full scrollable content height)
 * - startIndex = Math.floor(scrollTop / itemHeight) - overscan
 * - endIndex = Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
 * - Each visible item gets offsetTop = index * itemHeight for absolute positioning
 *
 * Only items within [startIndex, endIndex] are rendered in the DOM.
 * The overscan buffer renders extra rows above/below the viewport
 * to prevent blank flashes during fast scrolling.
 */
export function useVirtualScroll({
  totalItems,
  itemHeight,
  containerHeight,
  overscan = 5,
}: UseVirtualScrollOptions): VirtualScrollResult {
  const [scrollTop, setScrollTop] = useState(0)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef<number>(0)

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget
    // Use requestAnimationFrame to throttle scroll updates
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
    }
    rafRef.current = requestAnimationFrame(() => {
      setScrollTop(target.scrollTop)
    })
  }, [])

  // Cleanup rAF on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const totalHeight = totalItems * itemHeight

  const visibleItems = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
    const endIndex = Math.min(
      totalItems - 1,
      Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
    )

    const items: { index: number; offsetTop: number }[] = []
    for (let i = startIndex; i <= endIndex; i++) {
      items.push({
        index: i,
        offsetTop: i * itemHeight,
      })
    }
    return items
  }, [scrollTop, totalItems, itemHeight, containerHeight, overscan])

  return {
    visibleItems,
    totalHeight,
    scrollTop,
    onScroll,
    containerRef,
  }
}
