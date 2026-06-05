import styles from './styles.module.css'

type Props = {
  activeHw: number
  setActiveHw: (hw: number) => void
}

const HWS = [1, 2, 3, 4, 5, 6, 7, 8]

const LABELS: Record<number, string> = {
  1: 'day 2',
  2: 'day 3',
  3: 'day 4',
  4: 'day 5-6',
  5: 'day 7',
  6: 'day 8',
  7: 'day 9',
  8: 'day 10',
}

export const HwTabs = ({ activeHw, setActiveHw }: Props) => {
  return (
    <div className={styles.tabContainer}>
      <div
        className={styles.indicator}
        style={{ left: `calc(${(activeHw - 1) * 100}px + 2px)` }}
      />
      {HWS.map(n => (
        <label
          key={n}
          className={styles.tabLabel}
          onClick={() => setActiveHw(n)}
          style={{ opacity: activeHw === n ? 1 : 0.8 }}
        >
          {LABELS[n]}
        </label>
      ))}
    </div>
  )
}
