import React, { useEffect, useState } from 'react'
import {
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  ScanFace,
  ShieldCheck,
  User,
} from 'lucide-react'

export const AUTH_STORAGE_KEY = 'dwc_auth_user_v1'
export const BIOMETRIC_CRED_KEY = 'dwc_biometric_cred_v1'

export interface StoredAuth {
  username: string
  passwordHash: string
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(password)
    const digest = await crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  return btoa(unescape(encodeURIComponent(password)))
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const padding = '='.repeat((4 - (base64Url.length % 4)) % 4)
  const base64 = (base64Url + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  const output = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i)
  }
  return output
}

export function loadStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as StoredAuth) : null
  } catch {
    return null
  }
}

interface AuthGateProps {
  canPromptBiometrics: boolean
  onUnlock: () => void
}

export default function AuthGate({
  canPromptBiometrics,
  onUnlock,
}: AuthGateProps) {
  const [storedAuth, setStoredAuth] = useState<StoredAuth | null>(() =>
    loadStoredAuth()
  )
  const [username, setUsername] = useState(() => loadStoredAuth()?.username ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [enableBiometricOnSetup, setEnableBiometricOnSetup] = useState(true)
  const [biometricSupported, setBiometricSupported] = useState(false)
  const [biometricCredId, setBiometricCredId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(BIOMETRIC_CRED_KEY)
    } catch {
      return null
    }
  })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [autoPrompted, setAutoPrompted] = useState(false)
  const [dismissedBiometricPrompt, setDismissedBiometricPrompt] =
    useState(false)

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.PublicKeyCredential &&
      typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable ===
        'function'
    ) {
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then((available) => setBiometricSupported(available))
        .catch(() => setBiometricSupported(false))
    }
  }, [])

  const registerBiometricCredential = async (accountName: string) => {
    if (!biometricSupported || !navigator.credentials?.create) return false
    const challenge = new Uint8Array(32)
    crypto.getRandomValues(challenge)
    const userId = new TextEncoder().encode(accountName.slice(0, 32) || 'user')

    const cred = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'Doctor Weight Calculator' },
        user: {
          id: userId,
          name: accountName,
          displayName: accountName,
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60000,
      },
    })) as PublicKeyCredential | null

    if (cred?.rawId) {
      const id = bufferToBase64Url(cred.rawId)
      localStorage.setItem(BIOMETRIC_CRED_KEY, id)
      setBiometricCredId(id)
      return true
    }
    return false
  }

  const verifyWithBiometrics = async (silentOnAuto = false) => {
    setError(null)
    if (!biometricSupported || !navigator.credentials?.get) {
      if (!silentOnAuto) {
        setError('Face ID / Fingerprint is not available on this browser.')
      }
      return
    }
    if (!biometricCredId) {
      setBusy(true)
      try {
        const accountName =
          storedAuth?.username || username.trim() || 'DoctorWeightUser'
        const ok = await registerBiometricCredential(accountName)
        if (ok && storedAuth) {
          onUnlock()
        }
      } catch {
        if (!silentOnAuto) {
          setError('Biometric permission was cancelled. Use username & password.')
        }
      } finally {
        setBusy(false)
      }
      return
    }

    setBusy(true)
    try {
      const challenge = new Uint8Array(32)
      crypto.getRandomValues(challenge)
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [
            {
              type: 'public-key',
              id: base64UrlToUint8Array(biometricCredId).buffer as ArrayBuffer,
            },
          ],
          userVerification: 'required',
          timeout: 60000,
        },
      })
      if (assertion) {
        onUnlock()
      }
    } catch {
      if (!silentOnAuto) {
        setError('Face ID / Fingerprint check failed or cancelled. Please use password.')
      }
    } finally {
      setBusy(false)
    }
  }

  // Ask permission for Face ID / Fingerprint automatically on entry when enabled
  useEffect(() => {
    if (
      canPromptBiometrics &&
      storedAuth &&
      biometricSupported &&
      biometricCredId &&
      !autoPrompted
    ) {
      setAutoPrompted(true)
      verifyWithBiometrics(true)
    }
  }, [canPromptBiometrics, storedAuth, biometricSupported, biometricCredId, autoPrompted])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const trimmedUser = username.trim()
    if (!trimmedUser || !password) {
      setError('Please enter both username and password.')
      return
    }

    setBusy(true)
    try {
      const hash = await hashPassword(password)
      if (!storedAuth) {
        const payload: StoredAuth = {
          username: trimmedUser,
          passwordHash: hash,
        }
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload))
        setStoredAuth(payload)
        if (enableBiometricOnSetup && biometricSupported) {
          try {
            await registerBiometricCredential(trimmedUser)
          } catch {
            // Allow continuing even if user declines biometric permission
          }
        }
        onUnlock()
        return
      }

      if (
        trimmedUser.toLowerCase() !== storedAuth.username.toLowerCase() ||
        hash !== storedAuth.passwordHash
      ) {
        setError('Invalid username or password.')
        return
      }

      onUnlock()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-gradient-to-b from-[#05356c] via-[#0a5ba6] to-[#dcebfb] p-4">
      <div className="w-full max-w-[380px] rounded-3xl border border-white/80 bg-white/95 p-5 shadow-[0_24px_60px_rgba(5,53,108,0.35)] backdrop-blur">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#074282] to-[#0f6bc0] text-white shadow-md">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-3 text-lg font-extrabold text-[#0c2749]">
            DOCTOR WEIGHT Calculator
          </h1>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {storedAuth
              ? 'Sign in or use Face ID / Fingerprint to unlock'
              : 'Create your Username & Password to secure the app'}
          </p>
        </div>

        {biometricSupported && !biometricCredId && !dismissedBiometricPrompt && (
          <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/90 p-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0c3c72]">
              <ScanFace className="h-4 w-4 text-[#0a5ba6]" />
              <Fingerprint className="h-4 w-4 text-[#0a5ba6]" />
              <span>Allow Face ID / Fingerprint?</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600">
              Grant biometric permission to unlock Doctor Weight Calculator quickly on this device.
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => verifyWithBiometrics(false)}
                className="flex-1 rounded-xl bg-[#0a5ba6] py-1.5 text-xs font-extrabold text-white transition hover:bg-[#074282] disabled:opacity-60"
              >
                Allow
              </button>
              <button
                type="button"
                onClick={() => setDismissedBiometricPrompt(true)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Later
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="auth-username"
              className="mb-1 block text-[11px] font-bold text-[#0e294b]"
            >
              Username
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#8aa4c2] bg-white px-3 py-2 focus-within:border-[#0a5ba6]">
              <User className="h-4 w-4 shrink-0 text-[#0c4a8a]" />
              <input
                id="auth-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full bg-transparent text-sm font-bold text-[#0c2340] outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1 block text-[11px] font-bold text-[#0e294b]"
            >
              Password
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#8aa4c2] bg-white px-3 py-2 focus-within:border-[#0a5ba6]">
              <Lock className="h-4 w-4 shrink-0 text-[#0c4a8a]" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={storedAuth ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-transparent text-sm font-bold text-[#0c2340] outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((s) => !s)}
                className="text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {!storedAuth && biometricSupported && (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/80 px-3 py-2 text-xs font-bold text-[#0c3c72]">
              <input
                type="checkbox"
                checked={enableBiometricOnSetup}
                onChange={(e) => setEnableBiometricOnSetup(e.target.checked)}
                className="h-4 w-4 accent-[#0a5ba6]"
              />
              <Fingerprint className="h-4 w-4 text-[#0a5ba6]" />
              <span>Enable Face ID / Fingerprint unlock</span>
            </label>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-gradient-to-r from-[#074282] to-[#0f6bc0] py-2.5 text-sm font-extrabold text-white shadow-md transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
          >
            {storedAuth ? 'Unlock App' : 'Save & Continue'}
          </button>
        </form>

        {storedAuth && biometricSupported && (
          <button
            type="button"
            disabled={busy}
            onClick={() => verifyWithBiometrics(false)}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 py-2.5 text-xs font-extrabold text-[#0a5ba6] transition hover:bg-sky-100 active:scale-[0.99] disabled:opacity-60"
          >
            <ScanFace className="h-4 w-4" />
            <Fingerprint className="h-4 w-4" />
            <span>
              {biometricCredId
                ? 'Unlock with Face ID / Fingerprint'
                : 'Enable Face ID / Fingerprint'}
            </span>
          </button>
        )}
      </div>
    </div>
  )
}
