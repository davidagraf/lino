import { useEffect, useRef, useState } from "react"
import { useKeysRef } from "./hooks/useKeysRef"

// Paddle speed in position-units per second (range is 0..10).
const PADDLE_SPEED = 8
// Must match the bar's CSS height (Tailwind h-30 = 7.5rem).
const BAR_HEIGHT = "7.5rem"

function App() {
  const [clicked, setClicked] = useState(false)

  const keys = useKeysRef()

  // Continuous paddle positions (0..10). Kept in refs so updating them does not
  // trigger React re-renders.
  const posLeft = useRef(0)
  const posRight = useRef(0)

  // DOM refs for the paddle wrappers; we write `transform` directly each frame.
  const leftRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)

  const handleClick = () => {
    setClicked(!clicked)
  }

  useEffect(() => {
    let rafId = 0
    let last = performance.now()

    const tick = (now: number) => {
      // dt in seconds, clamped so a backgrounded tab cannot teleport the paddles.
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      const dirLeft = (keys.current["z"] ? 1 : 0) - (keys.current["a"] ? 1 : 0)
      const dirRight = (keys.current["l"] ? 1 : 0) - (keys.current["p"] ? 1 : 0)

      posLeft.current = Math.max(0, Math.min(10, posLeft.current + dirLeft * PADDLE_SPEED * dt))
      posRight.current = Math.max(0, Math.min(10, posRight.current + dirRight * PADDLE_SPEED * dt))

      if (leftRef.current) {
        leftRef.current.style.transform = `translateY(calc((100% - ${BAR_HEIGHT}) * ${posLeft.current / 10}))`
      }
      if (rightRef.current) {
        rightRef.current.style.transform = `translateY(calc((100% - ${BAR_HEIGHT}) * ${posRight.current / 10}))`
      }

      rafId = requestAnimationFrame(tick)
    } 

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])
  

  return (
    <div className="min-h-screen space-y-4 p-4">
      <h1 className="text-4xl font-bold text-gray-900">Hello, Lino</h1>
      <h2 className="text-2xl font-semibold text-black">{clicked ? 'geklickt' : 'nicht geklickt'}</h2>
      <button className="cursor-pointer bg-black text-white hover:bg-blue-700 p-4 rounded-full" onClick={handleClick}>Click me</button>
      <div className="border-2 aspect-2/1 bg-green-600 p-2 flex justify-between overflow-hidden">
        <div ref={leftRef} className="h-full">
          <div className="h-30 w-5 bg-black" />
        </div>
        <div ref={rightRef} className="h-full">
          <div className="h-30 w-5 bg-black" />
        </div>
      </div>
    </div>
  )
}

export default App
