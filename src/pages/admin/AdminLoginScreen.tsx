import { useState } from 'react'
import { ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { useAuth } from '../../lib/use-auth'

export function AdminLoginScreen() {
  const { signIn } = useAuth()
  const [phone, setPhone] = useState('+251')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await signIn(phone, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="admin-page-band rounded-2xl p-6 sm:p-8 lg:p-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <ShieldCheck size={22} />
          </div>
          <p className="mt-6 text-caption">VerifyPay platform</p>
          <h1 className="mt-2 text-display sm:text-[3.5rem]">Admin operations, refined.</h1>
          <p className="mt-4 max-w-lg text-subtitle">
            Premium controls for tenants, subscriptions, fraud review, registry intelligence, and platform users.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {['Fast access', 'Clear hierarchy', 'Production-ready'].map((item) => (
              <div key={item} className="rounded-xl border border-border/70 bg-surface/74 p-4 shadow-sm backdrop-blur-xl">
                <Sparkles size={16} className="text-primary" />
                <p className="mt-3 text-sm font-semibold text-foreground">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <form onSubmit={submit} className="admin-content-surface w-full rounded-2xl p-6 sm:p-8 lg:p-10">
          <div className="mb-8">
            <p className="text-caption">Sign in</p>
            <h2 className="mt-1 text-h2">Platform access</h2>
            <p className="mt-2 text-subtitle">Use your admin phone number and password to continue.</p>
          </div>
          <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="admin-phone">Phone</label>
            <Input id="admin-phone" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="username" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="admin-password">Password</label>
            <Input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
        </div>
          {error && <p className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
          <Button className="mt-6 w-full" disabled={loading} size="lg">{loading ? 'Signing in' : 'Sign in'}</Button>
        </form>
      </div>
    </main>
  )
}
