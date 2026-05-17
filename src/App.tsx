import { useEffect, useRef } from "react"
import { useKeysRef } from "./hooks/useKeysRef"

// Paddle speed in pixels per second.
const PADDLE_SPEED = 600
// Ball speed in pixels per second.
const BALL_SPEED = 600
// Half the ball's diameter (Tailwind h-10 = 2.5rem = 40px @ default root font size).
const BALL_RADIUS = 20
// Inner padding of the field (Tailwind p-2 = 0.5rem = 8px).
const FIELD_PADDING = 8
// Steepest angle (from the horizontal) the ball can leave a paddle at.
const MAX_BOUNCE_ANGLE = Math.PI / 3 // 60°
// Hits closer to the paddle's center than this fraction are treated as a pure
// mirror reflection (angle preserved); farther hits steer the ball.
const CENTER_HIT_TOLERANCE = 0.1

// Pick a random initial velocity at a moderate angle, alternating left/right.
function randomServe(): { vx: number; vy: number } {
  const angle = (Math.random() - 0.5) * (Math.PI / 3) // ±30°
  const dir = Math.random() < 0.5 ? -1 : 1
  return {
    vx: BALL_SPEED * Math.cos(angle) * dir,
    vy: BALL_SPEED * Math.sin(angle),
  }
}

function App() {
  const keys = useKeysRef()

  // Continuous paddle positions in pixels (offset from top of field). Kept in
  // refs so updating them does not trigger React re-renders.
  const posPaddleLeft = useRef(0)
  const posPaddleRight = useRef(0)

  // DOM refs for the paddle wrappers; we write `transform` directly each frame.
  const paddleLeftRef = useRef<HTMLDivElement>(null)
  const paddleRightRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLDivElement>(null)

  const posBall = useRef({ x: 0, y: 0 })
  const velBall = useRef(randomServe())

  // Whether the ball is currently animating. Kept as a ref since flipping it
  // doesn't need to trigger a re-render.
  const runningRef = useRef(false)

  const handleClick = () => {
    if (!runningRef.current) {
      // New serve: fresh velocity. Position is reset by the not-running branch.
      velBall.current = randomServe()
    }
    runningRef.current = !runningRef.current
  }

  useEffect(() => {
    let rafId = 0
    let last = performance.now()

    const tick = (now: number) => {
      // dt in seconds, clamped so a backgrounded tab cannot teleport the paddles.
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      const dirPaddleLeft = (keys.current["a"] ? 1 : 0) - (keys.current["q"] ? 1 : 0)
      const dirPaddleRight = (keys.current["l"] ? 1 : 0) - (keys.current["p"] ? 1 : 0)

      const updatePaddle = (
        wrapper: HTMLDivElement | null,
        pos: { current: number },
        dir: number,
      ) => {
        if (!wrapper) return
        const bar = wrapper.firstElementChild as HTMLElement | null
        const maxY = wrapper.clientHeight - (bar?.offsetHeight ?? 0)
        pos.current = Math.max(0, Math.min(maxY, pos.current + dir * PADDLE_SPEED * dt))
        wrapper.style.transform = `translateY(${pos.current}px)`
      }

      updatePaddle(paddleLeftRef.current, posPaddleLeft, dirPaddleLeft)
      updatePaddle(paddleRightRef.current, posPaddleRight, dirPaddleRight)

      if (ballRef.current) {
        const w = ballRef.current.clientWidth
        const h = ballRef.current.clientHeight

        if (!runningRef.current) {
          // Not started yet: park the ball in the center.
          posBall.current.x = w / 2
          posBall.current.y = h / 2
        } else {
          posBall.current.x += velBall.current.vx * dt
          posBall.current.y += velBall.current.vy * dt

          // Bounce off top / bottom walls.
          if (posBall.current.y < BALL_RADIUS) {
            posBall.current.y = BALL_RADIUS
            velBall.current.vy *= -1
          } else if (posBall.current.y > h - BALL_RADIUS) {
            posBall.current.y = h - BALL_RADIUS
            velBall.current.vy *= -1
          }

          // Bounce off the paddles. Each paddle's bar lives inside its wrapper;
          // its position in ball-wrapper coords is (FIELD_PADDING + posPaddle*).
          // A hit near the paddle's center mirrors the ball (angle preserved);
          // an off-center hit overrides the angle based on where it struck.
          const reflectFromPaddle = (
            bar: HTMLElement,
            paddleTop: number,
            outwardSign: 1 | -1, // +1 = ball now goes right, -1 = goes left
          ) => {
            const paddleCenter = paddleTop + bar.offsetHeight / 2
            const offset = (posBall.current.y - paddleCenter) / (bar.offsetHeight / 2)
            const clamped = Math.max(-1, Math.min(1, offset))
            if (Math.abs(clamped) < CENTER_HIT_TOLERANCE) {
              // Centered hit: pure reflection — preserve incoming angle.
              velBall.current.vx = -velBall.current.vx
            } else {
              const angle = clamped * MAX_BOUNCE_ANGLE
              velBall.current.vx = BALL_SPEED * Math.cos(angle) * outwardSign
              velBall.current.vy = BALL_SPEED * Math.sin(angle)
            }
          }

          const leftBar = paddleLeftRef.current?.firstElementChild as HTMLElement | null
          if (leftBar) {
            const innerEdge = FIELD_PADDING + leftBar.offsetWidth
            const top = FIELD_PADDING + posPaddleLeft.current
            const bottom = top + leftBar.offsetHeight
            if (
              velBall.current.vx < 0 &&
              posBall.current.x - BALL_RADIUS <= innerEdge &&
              posBall.current.y >= top - BALL_RADIUS &&
              posBall.current.y <= bottom + BALL_RADIUS
            ) {
              posBall.current.x = innerEdge + BALL_RADIUS
              reflectFromPaddle(leftBar, top, 1)
            }
          }

          const rightBar = paddleRightRef.current?.firstElementChild as HTMLElement | null
          if (rightBar) {
            const innerEdge = w - FIELD_PADDING - rightBar.offsetWidth
            const top = FIELD_PADDING + posPaddleRight.current
            const bottom = top + rightBar.offsetHeight
            if (
              velBall.current.vx > 0 &&
              posBall.current.x + BALL_RADIUS >= innerEdge &&
              posBall.current.y >= top - BALL_RADIUS &&
              posBall.current.y <= bottom + BALL_RADIUS
            ) {
              posBall.current.x = innerEdge - BALL_RADIUS
              reflectFromPaddle(rightBar, top, -1)
            }
          }

          // Paddle missed: stop the game. The not-running branch will re-center
          // the ball on the next frame.
          if (
            posBall.current.x < BALL_RADIUS ||
            posBall.current.x > w - BALL_RADIUS
          ) {
            runningRef.current = false
          }
        }

        ballRef.current.style.transform = `translate(${posBall.current.x}px, ${posBall.current.y}px)`
      }

      rafId = requestAnimationFrame(tick)
    } 

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])
  

  return (
    <div className="min-h-screen space-y-4 p-4">
      <h1 className="text-4xl font-bold text-gray-900">Hello, Lino</h1>
      <button className="cursor-pointer bg-black text-white hover:bg-blue-700 p-4 rounded-full" onClick={handleClick}>Start / Pause</button>
      <div className="relative border-2 aspect-2/1 bg-green-600 p-2 flex justify-between overflow-hidden">
        <div ref={paddleLeftRef} className="h-full">
          <div className="h-30 w-5 bg-black" />
        </div>
        <div ref={paddleRightRef} className="h-full">
          <div className="h-30 w-5 bg-black" />
        </div>
        <div ref={ballRef} className="absolute inset-0">
          <div className="h-10 w-10 bg-red-500 rounded-full -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    </div>
  )
}

export default App
