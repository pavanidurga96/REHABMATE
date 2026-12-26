import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Stethoscope,
  User,
} from "lucide-react";
import { BrandMark } from "../components/common/BrandMark";
import { StatusBanner } from "../components/common/StatusBanner";
import { getHomePathForUser, useAuth } from "../context/AuthContext";
import { ApiError } from "../services/apiClient";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("patient");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Minimal optional role-specific fields
  const [ageGroup, setAgeGroup] = useState("");
  const [rehabFocus, setRehabFocus] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [licenseReference, setLicenseReference] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validateForm() {
    const errors = {};
    if (fullName.trim().length < 2) {
      errors.fullName = "Full name must be at least 2 characters.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (password.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    if (!validateForm()) return;

    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      role,
      ...(role === "patient"
        ? {
            ageGroup: ageGroup.trim(),
            rehabFocus: rehabFocus.trim(),
          }
        : {
            specialization: specialization.trim(),
            clinicName: clinicName.trim(),
            licenseReference: licenseReference.trim(),
          }),
    };

    setSubmitting(true);
    try {
      const user = await register(payload);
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
            to="/login"
            className="text-sm font-semibold text-[var(--rm-primary)] hover:underline"
          >
            Already have an account? Sign In
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl rounded-[2rem] border border-[var(--rm-border)] bg-white p-7 shadow-[var(--rm-shadow-soft)] sm:p-9">
          <div className="text-center">
            <span className="inline-flex rounded-full bg-[var(--rm-bg-mint-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--rm-primary)]">
              Create Your Account
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)] sm:text-3xl">
              Join REHABMATE
            </h1>
            <p className="mt-2 text-sm text-[var(--rm-ink-secondary)]">
              Select your role to set up a patient or physiotherapist account.
            </p>
          </div>

          {/* Role Picker */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-1.5">
            <button
              type="button"
              onClick={() => {
                setRole("patient");
                setFieldErrors({});
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                role === "patient"
                  ? "bg-[var(--rm-primary)] text-white shadow-xs"
                  : "text-[var(--rm-ink-secondary)] hover:text-[var(--rm-ink)]"
              }`}
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Patient</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("physiotherapist");
                setFieldErrors({});
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                role === "physiotherapist"
                  ? "bg-[var(--rm-primary)] text-white shadow-xs"
                  : "text-[var(--rm-ink-secondary)] hover:text-[var(--rm-ink)]"
              }`}
            >
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
              <span>Physiotherapist</span>
            </button>
          </div>

          {role === "physiotherapist" && (
            <div className="mt-4">
              <StatusBanner
                variant="info"
                title="Verification Required for Physiotherapists"
                message="New physiotherapist accounts start in pending status and cannot access clinical dashboards until verified by an administrator."
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {serverError && <StatusBanner variant="error" message={serverError} />}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-secondary)]"
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={role === "patient" ? "e.g. Asha Verma" : "e.g. Dr. Kabir Rao"}
                  className="mt-1.5 w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] px-4 py-3 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-secondary)]"
                >
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] px-4 py-3 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-secondary)]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] px-4 py-3 pr-11 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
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
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-secondary)]"
                >
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] px-4 py-3 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {role === "patient" ? (
              <div className="grid gap-4 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-rehab-focus"
                    className="block text-xs font-semibold text-[var(--rm-ink-secondary)]"
                  >
                    Rehabilitation Focus (Optional)
                  </label>
                  <input
                    id="reg-rehab-focus"
                    type="text"
                    value={rehabFocus}
                    onChange={(e) => setRehabFocus(e.target.value)}
                    placeholder="e.g. Knee mobility"
                    className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-age-group"
                    className="block text-xs font-semibold text-[var(--rm-ink-secondary)]"
                  >
                    Age Group (Optional)
                  </label>
                  <select
                    id="reg-age-group"
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="18-30">18 – 30</option>
                    <option value="31-50">31 – 50</option>
                    <option value="51-65">51 – 65</option>
                    <option value="65+">65+</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-specialization"
                      className="block text-xs font-semibold text-[var(--rm-ink-secondary)]"
                    >
                      Specialization (Optional)
                    </label>
                    <input
                      id="reg-specialization"
                      type="text"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      placeholder="e.g. Orthopedic Physiotherapy"
                      className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-clinic"
                      className="block text-xs font-semibold text-[var(--rm-ink-secondary)]"
                    >
                      Clinic / Practice Name (Optional)
                    </label>
                    <input
                      id="reg-clinic"
                      type="text"
                      value={clinicName}
                      onChange={(e) => setClinicName(e.target.value)}
                      placeholder="e.g. Greenleaf Rehab"
                      className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="reg-license"
                    className="block text-xs font-semibold text-[var(--rm-ink-secondary)]"
                  >
                    Registration / License Reference (Optional)
                  </label>
                  <input
                    id="reg-license"
                    type="text"
                    value={licenseReference}
                    onChange={(e) => setLicenseReference(e.target.value)}
                    placeholder="Submitted for administrative review only"
                    className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--rm-primary)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--rm-primary-hover)] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? "Creating account..."
                  : role === "patient"
                  ? "Create Patient Account"
                  : "Submit Physiotherapist Registration"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--rm-ink-secondary)]">
            Already registered?{" "}
            <Link
              to="/login"
              className="font-semibold text-[var(--rm-primary)] hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
