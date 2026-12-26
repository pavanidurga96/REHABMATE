import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { BrandMark } from "../components/common/BrandMark";
import { StatusBanner } from "../components/common/StatusBanner";
import { getHomePathForUser, useAuth } from "../context/AuthContext";
import { ApiError } from "../services/apiClient";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validateForm() {
    const errors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password) {
      errors.password = "Please enter your password.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      navigate(getHomePathForUser(user), { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) setFieldErrors(err.errors);
      } else {
        setServerError("Unable to reach the server. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--rm-bg-hero)] text-[var(--rm-ink)]">
      <header className="border-b border-[var(--rm-border)]/70 bg-white/80 backdrop-blur-md">
        <div className="rm-container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="text-lg font-extrabold tracking-tight">REHABMATE</span>
          </Link>
          <Link
            to="/register"
            className="text-sm font-semibold text-[var(--rm-primary)] hover:underline"
          >
            Create an account
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-[2rem] border border-[var(--rm-border)] bg-white p-7 shadow-[var(--rm-shadow-soft)] sm:p-9">
          <div className="text-center">
            <span className="inline-flex rounded-full bg-[var(--rm-bg-mint-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--rm-primary)]">
              Secure Sign In
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)] sm:text-3xl">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-[var(--rm-ink-secondary)]">
              Sign in to access your REHABMATE patient or physiotherapist workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            {serverError && <StatusBanner variant="error" message={serverError} />}

            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-secondary)]"
              >
                Email Address
              </label>
              <div className="relative mt-2">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rm-ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] py-3 pl-10 pr-4 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-secondary)]"
              >
                Password
              </label>
              <div className="relative mt-2">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rm-ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] py-3 pl-10 pr-11 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--rm-ink-muted)] hover:text-[var(--rm-ink)]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--rm-primary)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--rm-primary-hover)] disabled:opacity-60"
            >
              <span>{submitting ? "Signing in..." : "Sign In"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--rm-ink-secondary)]">
            New to REHABMATE?{" "}
            <Link
              to="/register"
              className="font-semibold text-[var(--rm-primary)] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
