import { useEffect, useState } from "react"

/**
 * Returns true while the given key is held down, false otherwise.
 *
 * The `key` argument matches `KeyboardEvent.key`, e.g.:
 *   - Arrows:  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"
 *   - Letters: "a", "b", ... (uppercase if Shift is held)
 *   - Space:   " "
 *   - Enter:   "Enter"
 */
export function useKeyPressed(key: string): boolean {
  const [isPressed, setIsPressed] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === key) setIsPressed(true)
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === key) setIsPressed(false)
    }

    const handleBlur = () => setIsPressed(false)

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    window.addEventListener("blur", handleBlur)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      window.removeEventListener("blur", handleBlur)
    }
  }, [key])

  return isPressed
}
