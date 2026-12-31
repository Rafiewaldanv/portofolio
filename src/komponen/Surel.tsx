'use client'
import type { ReactNode } from 'react'

/** Di laptop membuka tulis pesan Gmail. Di HP membuka aplikasi email bawaannya. */
export function Surel({ email, className, children }: { email: string; className?: string; children: ReactNode }) {
  return (
    <a
      className={className}
      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`}
      target="_blank"
      rel="noopener"
      onClick={(e) => {
        if (!matchMedia('(pointer: coarse)').matches) return
        e.preventDefault()
        location.href = `mailto:${email}`
      }}
    >{children}</a>
  )
}
