import { useEffect, useRef } from "react"

/**
 * Returns a ref whose `.current` is a map of currently-held keys.
 *
 * The map's keys match `KeyboardEvent.key`, e.g.:
 *   - Arrows:  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"
 *   - Letters: "a", "b", ... (uppercase if Shift is held)
 *   - Space:   " "
 *   - Enter:   "Enter"
 *
 * Unlike a state-based hook, reading this never triggers React re-renders,
 * which makes it ideal for consumption inside a requestAnimationFrame loop.
 */
export function useKeysRef() {
  const keys = useRef<Record<string, boolean>>({})

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.key.toLocaleLowerCase()] = true
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLocaleLowerCase()] = false
    }

    const handleBlur = () => {
      keys.current = {}
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    window.addEventListener("blur", handleBlur)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      window.removeEventListener("blur", handleBlur)
    }
  }, [])

  return keys
}
