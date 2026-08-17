import { useLayoutEffect, useRef, useState } from 'react'

// 测量容器实际尺寸，返回让 designW x designH 设计稿等比缩放的系数
export function useScale(designW, designH, max = 1.5) {
  const ref = useRef(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const { width, height } = el.getBoundingClientRect()
      if (width > 0 && height > 0) {
        setScale(Math.min(width / designW, height / designH, max))
      }
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [designW, designH, max])

  return [ref, scale]
}
