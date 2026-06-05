import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { HwTabs } from '../../shared/ui/hw-tabs/component'
import avatarImg from '../../assets/avatar.png'
import styles from './styles.module.css'

type Props = {
  activeHw: number
  setActiveHw: (hw: number) => void
  children: React.ReactNode
}

export const Layout = ({ activeHw, setActiveHw, children }: Props) => {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <HwTabs activeHw={activeHw} setActiveHw={setActiveHw} />
        <a href="https://github.com/we1r9/itmo-pais" target="_blank" rel="noreferrer">
          <img src={avatarImg} className={styles.avatar} alt="avatar" />
        </a>
      </header>

      <main className={styles.main}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeHw}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className={styles.footer}>
        Проваторов Андрей • Проектирование и Архитектура Информационных Систем • 2026
      </footer>
    </div>
  )
}
