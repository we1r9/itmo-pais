import { createContext, useContext, useState } from 'react'

type AppContextType = {
  activeHw: number
  setActiveHw: (hw: number) => void
}

const AppContext = createContext<AppContextType | null>(null)

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [activeHw, setActiveHw] = useState(1)

  return (
    <AppContext.Provider value={{ activeHw, setActiveHw }}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within AppProvider')
  return ctx
}
