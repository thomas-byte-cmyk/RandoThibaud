import { useEffect, useRef } from 'react'
import { createGame } from './game/createGame'

export default function App() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current) return
    const game = createGame(ref.current)
    return () => game.destroy(true)
  }, [])
  return (
    <>
      <div id="game" ref={ref} />
      <div id="rotate">
        <div>
          <div className="phone" />
          Tourne ton téléphone
          <br />
          pour commencer l’aventure
        </div>
      </div>
    </>
  )
}
