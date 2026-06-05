import { useState } from 'react'
import { Layout } from './app/layout/component'
import { AppContent } from './app/app-content/component'

const STORAGE_KEY = 'activeHw'

const getSavedHw = (): number => {
  const saved = localStorage.getItem(STORAGE_KEY)
  const parsed = saved ? parseInt(saved, 10) : NaN
  return parsed >= 1 && parsed <= 8 ? parsed : 1
}

function App() {
  const [activeHw, setActiveHw] = useState<number>(getSavedHw)

  const handleSetActiveHw = (hw: number) => {
    localStorage.setItem(STORAGE_KEY, String(hw))
    setActiveHw(hw)
  }

  return (
    <Layout activeHw={activeHw} setActiveHw={handleSetActiveHw}>
      <AppContent activeHw={activeHw} />
    </Layout>
  )
}

export default App
