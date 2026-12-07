import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth, useToast, useTheme } from '../../context'
import { ROUTES } from '../../constants'
import { GoogleLogin } from '@react-oauth/google'
import { getLandingUrl, resolveAuthRedirect } from '../../utils/subdomainNav'

const display = "font-['Outfit',sans-serif]"
const mono = "font-['JetBrains_Mono',monospace]"

function Logo() {
  return (
    <a href={getLandingUrl('/')} className="inline-flex items-center gap-2.5 no-underline">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--cyan)] to-[var(--green)] shadow-[0_0_16px_var(--cyan-mid)]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      </span>
      <span className={`${display} text-lg font-bold tracking-tight text-[var(--text)]`}>
        Monitor<span className="text-[var(--cyan)]">MyHost</span>
      </span>
    </a>
  )
}

function ThemeButton() {
  const { isDark, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-mid)] bg-[var(--surface)] text-[var(--muted-2)] transition hover:border-[var(--border-bright)] hover:text-[var(--cyan)]"
    >
      {isDark ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
      )}
    </button>
  )
}

function Field({ label, id, error, hint, right, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className={`${mono} text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--muted-2)]`}>
          {label}
        </label>
        {right}
      </div>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-[var(--red)]">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  )
}

const inputCls = (err) =>
  `w-full rounded-[10px] border bg-[var(--surface)] px-3.5 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--cyan)] focus:shadow-[0_0_0_3px_var(--cyan-dim)] ${
    err ? 'border-[var(--red)]' : 'border-[var(--border-mid)]'
  }`

function PasswordInput({ id, value, onChange, error, placeholder, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${inputCls(error)} pr-16`}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className={`${mono} absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-md border-none bg-transparent px-2 py-1 text-[11px] uppercase tracking-wider text-[var(--muted-2)] transition hover:text-[var(--cyan)]`}
      >
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

function LoginForm() {
  const { login, googleLogin } = useAuth()
  const { isDark } = useTheme()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = resolveAuthRedirect(location, ROUTES.HOME)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const googleClientId ="509013077515-94ku8d0b5ugdhf0c48lv7se278qp03od.apps.googleusercontent.com"

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!emailOk(email)) errs.email = 'Enter a valid email address.'
    if (password.length < 4) errs.password = 'Password is required.'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setLoading(true)
    try {
      await login({ email, password })
      toast.success('Welcome back!')
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(err?.error || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    const idToken = credentialResponse?.credential
    if (!idToken) {
      toast.error('Google sign-in did not return a valid credential.')
      return
    }

    setGoogleLoading(true)
    try {
      await googleLogin(idToken)
      toast.success('Welcome back!')
      navigate(from, { replace: true })
    } catch (err) {
      console.error('[GoogleLogin] Error:', err)
      toast.error(err?.error || err?.message || 'Google sign-in failed. Please try again.')
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleGoogleError = () => {
    toast.error('Google sign-in was closed or encountered an error.')
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label="Email" id="email" error={errors.email}>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className={inputCls(errors.email)}
        />
      </Field>
      <Field
        label="Password"
        id="password"
        error={errors.password}
        right={
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-xs text-[var(--cyan)] cursor-pointer hover:underline"
          >
            Forgot password?
          </Link>
        }
      >
        <PasswordInput
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </Field>

      <button
        type="submit"
        disabled={loading || googleLoading}
        className={`${display} flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border-none bg-gradient-to-br from-[var(--cyan)] to-[#0099ff] px-5 py-3 text-[15px] font-bold text-white shadow-[0_0_24px_var(--cyan-mid)] transition hover:-translate-y-px hover:shadow-[0_0_32px_var(--cyan-mid)] disabled:cursor-wait disabled:opacity-70`}
      >
        {loading && <span className="h-4 w-4 animate-[spin_0.7s_linear_infinite] rounded-full border-2 border-white/40 border-t-white" />}
        {loading ? 'Signing in…' : 'Sign in'}
      </button>

      {/* Divider */}
      <div className="relative my-1 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--border-mid)]" />
        </div>
        <span className={`${mono} relative bg-[var(--bg)] px-3 text-[11px] uppercase tracking-wider text-[var(--muted-2)]`}>
          or continue with
        </span>
      </div>

      {/* Google Login Button */}
      <div className="flex w-full flex-col items-center justify-center">
        {googleLoading ? (
          <div className="flex h-10 w-full items-center justify-center gap-2.5 rounded-[10px] border border-[var(--border-mid)] bg-[var(--surface)] text-sm text-[var(--muted-2)]">
            <span className="h-4 w-4 animate-[spin_0.7s_linear_infinite] rounded-full border-2 border-[var(--border)] border-t-[var(--cyan)]" />
            <span>Signing in with Google…</span>
          </div>
        ) : googleClientId ? (
          <div className="flex w-full justify-center [&>div]:w-full [&>div>iframe]:!mx-auto">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme={isDark ? 'filled_black' : 'outline'}
              size="large"
              shape="rectangular"
              text="continue_with"
              width="360"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => toast.error('Google Sign-In is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.')}
            className="flex h-10 w-full cursor-pointer items-center justify-center gap-3 rounded-[10px] border border-[var(--border-mid)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--border-bright)] hover:bg-[var(--surface-2)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" className="shrink-0">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>
        )}
      </div>
    </form>
  )
}

const probes = [
  { city: 'Frankfurt', ms: 38 },
  { city: 'N. Virginia', ms: 52 },
  { city: 'Singapore', ms: 71 },
  { city: 'São Paulo', ms: 94 },
  { city: 'Sydney', ms: 118 },
]

function ShowcasePanel() {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1600)
    return () => clearInterval(id)
  }, [])

  return (
    <aside className="grid-bg relative hidden overflow-hidden border-l border-[var(--border)] bg-[var(--bg-deep)] p-12 lg:flex lg:flex-col lg:justify-between">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[var(--glow-bg)] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-[var(--green-dim)] blur-3xl" />
      <div className="relative">
        <span className={`${mono} inline-flex items-center gap-2 rounded-full border border-[var(--border-bright)] bg-[var(--cyan-dim)] px-3 py-1 text-[11px] uppercase tracking-[0.1em] text-[var(--cyan)]`}>
          <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[var(--green)]" /> LOGIN
        </span>
        <h2 className={`${display} mt-6 max-w-md text-4xl font-extrabold leading-[1.08] tracking-tight text-[var(--text)]`}>
          Your sites, measured from everywhere.
        </h2>
      </div>
      <div className="relative my-10 rounded-2xl border border-[var(--border-mid)] bg-[var(--surface)] p-6 shadow-[var(--hero-shadow)]">
        <div className="mb-5 flex items-center justify-between">
          <span className={`${mono} text-xs uppercase tracking-[0.1em] text-[var(--muted-2)]`}>TTFB · example.com</span>
          <span className={`${mono} text-xs text-[var(--green)]`}>● healthy</span>
        </div>
        <div className="flex flex-col gap-4">
          {probes.map((p, i) => {
            const ms = p.ms + ((tick * (i + 3)) % 9) - 4
            return (
              <div key={p.city}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-[var(--text-2)]">{p.city}</span>
                  <span className={`${mono} text-[var(--text)]`}>{ms} ms</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bar-track)]">
                  <div className="h-full rounded-full bg-gradient-to-r from-[var(--cyan)] to-[var(--green)] transition-[width] duration-700" style={{ width: `${Math.min(100, (ms / 140) * 100)}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="relative grid grid-cols-3 gap-6 border-t border-[var(--border)] pt-6">
        {[['99.99%', 'uptime tracked'], ['5 K+', 'checks / month'], ['30s', 'check interval']].map(([v, l]) => (
          <div key={l}>
            <div className={`${mono} text-xl font-semibold text-[var(--cyan)]`}>{v}</div>
            <div className="mt-1 text-xs text-[var(--muted)]">{l}</div>
          </div>
        ))}
      </div>
    </aside>
  )
}

export default function Login() {
  const location = useLocation()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', localStorage.getItem('wp-theme') ?? 'dark')
  }, [])

  return (
    <div className="grid min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <main className="flex flex-col px-6 py-6 sm:px-12">
        <header className="flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <a href={getLandingUrl('/')} className="hidden text-sm text-[var(--muted-2)] no-underline transition hover:text-[var(--text)] sm:inline">← Back to site</a>
            <ThemeButton />
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <h1 className={`${display} text-2xl sm:text-[32px] font-extrabold leading-tight tracking-tight`}>
            Sign in to MonitorMyHost
          </h1>
          <p className="mb-8 mt-2 text-sm text-[var(--muted-2)]">
            Pick up where you left off: TTFB, uptime and vitals.
          </p>
          <LoginForm />
          <p className="mt-8 text-center text-sm text-[var(--muted-2)]">
            Don&apos;t have an account?{' '}
            <Link
              to={{ pathname: ROUTES.REGISTER, search: location.search }}
              state={location.state}
              className="font-semibold text-[var(--cyan)] no-underline hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
        <footer className={`${mono} text-center text-[11px] text-[var(--muted)]`}>© 2026 MonitorMyHost · SOC 2 Type II · GDPR ready</footer>
      </main>
      <ShowcasePanel />
    </div>
  )
}
