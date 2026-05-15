import { useEffect, useState } from "react"
import { useKeyPressed } from "./hooks/useKeyPressed"

function App() {
  const [clicked, setClicked] = useState(false)
  const [positionLeft, setPositionLeft] = useState(0)
  const [positionRight, setPositionRight] = useState(0)

  const isUpPressedLeft = useKeyPressed("a")
  const isDownPressedLeft = useKeyPressed("z")
  const isUpPressedRight = useKeyPressed("p")
  const isDownPressedRight = useKeyPressed("l")

  const handleClick = () => {
    setClicked(!clicked)
  }

  useEffect(() => {
    if (isUpPressedLeft && positionLeft > 0) {
      setPositionLeft(positionLeft - 1)
    }
  }, [isUpPressedLeft])

  useEffect(() => {
    if (isDownPressedLeft && positionLeft < 10) {
      setPositionLeft(positionLeft + 1)
    }
  }, [isDownPressedLeft])
  
  useEffect(() => {
    if (isUpPressedRight && positionRight > 0) {
      setPositionRight(positionRight - 1)
    }
  }, [isUpPressedRight])

  useEffect(() => {
    if (isDownPressedRight && positionRight < 10) {
      setPositionRight(positionRight + 1)
    }
  }, [isDownPressedRight])
  

  return (
    <div className="min-h-screen space-y-4 p-4">
      <h1 className="text-4xl font-bold text-gray-900">Hello, Lino</h1>
      <h2 className="text-2xl font-semibold text-black">{clicked ? 'geklickt' : 'nicht geklickt'}</h2>
      <button className="cursor-pointer bg-black text-white hover:bg-blue-700 p-4 rounded-full" onClick={handleClick}>Click me</button>
      <div className="border-2 aspect-2/1 bg-green-600 p-2 flex justify-between overflow-hidden">
        <div className="h-full" style={{transform: `translateY(${positionLeft * 10}%)`}}>
          <div className="h-30 w-5 bg-black -translate-y-1/2" />
        </div>
        <div className="h-full" style={{transform: `translateY(${positionRight * 10}%)`}}>
          <div className="h-30 w-5 bg-black" />
        </div>
      </div>
    </div>
  )
}

export default App
