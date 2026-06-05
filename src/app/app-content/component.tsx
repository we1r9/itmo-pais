import type React from 'react'
import { Hw1 } from '../../pages/hw-1/component'
import { Hw2 } from '../../pages/hw-2/component'
import { Hw3 } from '../../pages/hw-3/component'
import { Hw4 } from '../../pages/hw-4/component'
import { Hw5 } from '../../pages/hw-5/component'
import { Hw6 } from '../../pages/hw-6/component'
import { Hw7 } from '../../pages/hw-7/component'
import { Hw8 } from '../../pages/hw-8/component'

const pages: Record<number, React.JSX.Element> = {
  1: <Hw1 />,
  2: <Hw2 />,
  3: <Hw3 />,
  4: <Hw4 />,
  5: <Hw5 />,
  6: <Hw8 />,
  7: <Hw6 />,
  8: <Hw7 />,
}

export const AppContent = ({ activeHw }: { activeHw: number }) => {
  return <>{pages[activeHw] ?? null}</>
}
