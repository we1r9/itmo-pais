import React from 'react'
import styles from './styles.module.css'

type Props = {
  title: string
  children: React.ReactNode
}

export const HwPage = ({ title, children }: Props) => {
  return (
    <article className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.content}>
        {children}
      </div>
    </article>
  )
}
