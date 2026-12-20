// Public build flags only. Resend credentials belong in Worker secrets.
export const newsletterEnabled = process.env.NEXT_PUBLIC_NEWSLETTER_ENABLED === '1'
export const submissionsEnabled = process.env.NEXT_PUBLIC_SUBMISSIONS_ENABLED === '1'

export function visibleLink({ href }: { href: string }) {
  if (href === '/newsletter') return newsletterEnabled
  if (href === '/submit') return submissionsEnabled
  return true
}
