import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  LayoutDashboard,
  Search,
  Users,
  X,
} from "lucide-react";
import { EmptyStateCard } from "../components/common/EmptyStateCard";
import { StatusBanner } from "../components/common/StatusBanner";
import { DashboardShell } from "../components/layout/DashboardShell";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/apiClient";

export function ExerciseLibraryPage() {
  const { user } = useAuth();
  const homePath = user?.role === "physiotherapist" ? "/physio" : "/patient";
  const roleLabel =
    user?.role === "physiotherapist"
      ? "Physiotherapist Workspace"
      : "Patient Workspace";

  const navItems = [
    { label: "Dashboard", to: homePath, icon: LayoutDashboard },
    ...(user?.role === "physiotherapist"
      ? [{ label: "Patient Caseload", to: "/physio#caseload", icon: Users }]
      : []),
    { label: "Exercise Library", to: "/exercises", icon: BookOpen },
  ];

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [bodyRegion, setBodyRegion] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(1);

  const [exercises, setExercises] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [filterOptions, setFilterOptions] = useState({
    bodyRegions: [],
    categories: [],
    difficulties: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadExercises() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (appliedSearch) params.set("search", appliedSearch);
        if (bodyRegion) params.set("bodyRegion", bodyRegion);
        if (category) params.set("category", category);
        if (difficulty) params.set("difficulty", difficulty);
        params.set("page", String(page));
        params.set("limit", "9");

        const data = await apiRequest(`/api/exercises?${params.toString()}`, {
          method: "GET",
        });

        if (active) {
          setExercises(data.exercises || []);
          setPagination(
            data.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 }
          );
          if (data.filterOptions) {
            setFilterOptions(data.filterOptions);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load exercise library.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadExercises();
    return () => {
      active = false;
    };
  }, [appliedSearch, bodyRegion, category, difficulty, page]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  }

  function clearFilters() {
    setSearchInput("");
    setAppliedSearch("");
    setBodyRegion("");
    setCategory("");
    setDifficulty("");
    setPage(1);
  }

  const hasFilters = Boolean(appliedSearch || bodyRegion || category || difficulty);

  return (
    <DashboardShell roleLabel={roleLabel} navItems={navItems}>
      <div className="space-y-6">
        {/* Header */}
        <section className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-[var(--rm-bg-mint-card)] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--rm-primary)] shadow-xs">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reference Catalogue</span>
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)] sm:text-3xl">
                Exercise Library
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
                Browse general physiotherapy reference exercises by body region,
                category, and difficulty. Follow the specific exercise plan
                prescribed by your physiotherapist.
              </p>
            </div>
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[var(--rm-primary)] shadow-xs">
              {pagination.total} exercises available
            </span>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-5 shadow-[var(--rm-shadow-soft)]">
          <form onSubmit={handleSearchSubmit} className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rm-ink-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search exercises by name..."
                aria-label="Search exercises by name"
                className="w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] py-2.5 pl-10 pr-4 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={bodyRegion}
                onChange={(e) => {
                  setBodyRegion(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by body region"
                className="w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] px-3 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
              >
                <option value="">All Regions</option>
                {filterOptions.bodyRegions.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by category"
                className="w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] px-3 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
              >
                <option value="">All Categories</option>
                {filterOptions.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by difficulty"
                className="w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] px-3 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
              >
                <option value="">All Levels</option>
                {filterOptions.difficulties.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 md:col-span-1">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-2xl bg-[var(--rm-primary)] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[var(--rm-primary-hover)]"
              >
                Go
              </button>
            </div>
          </form>

          {hasFilters && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--rm-border)] pt-3 text-xs">
              <span className="text-[var(--rm-ink-secondary)]">
                Showing filtered results ({pagination.total} matching)
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] px-3 py-1 font-semibold text-[var(--rm-ink)] hover:bg-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            </div>
          )}
        </section>

        {error && <StatusBanner variant="error" message={error} />}

        {/* Exercise Cards */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-56 animate-pulse rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6"
              />
            ))}
          </div>
        ) : exercises.length === 0 ? (
          <EmptyStateCard
            icon={Dumbbell}
            title="No matching exercises found"
            description="Try adjusting your search keywords or clearing active filters to view the full exercise reference library."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {exercises.map((exercise) => (
              <article
                key={exercise.id}
                className="flex flex-col justify-between rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)] transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--rm-bg-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--rm-primary)]">
                      {exercise.bodyRegion}
                    </span>
                    <span className="rounded-full bg-[var(--rm-bg-sand-card)] px-3 py-1 text-xs font-semibold text-[var(--rm-ink-secondary)]">
                      {exercise.difficulty}
                    </span>
                  </div>

                  <h2 className="mt-4 text-lg font-bold tracking-tight text-[var(--rm-ink)]">
                    {exercise.name}
                  </h2>

                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
                    {exercise.description}
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-[var(--rm-border)] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--rm-ink-secondary)]">
                    <span>
                      <strong className="text-[var(--rm-ink)]">Category:</strong>{" "}
                      {exercise.category}
                    </span>
                    <span>
                      <strong className="text-[var(--rm-ink)]">Equipment:</strong>{" "}
                      {exercise.equipment}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        exercise.monitoringSupported
                          ? "bg-[var(--rm-status-ready-bg)] text-[var(--rm-status-ready-text)]"
                          : "bg-[var(--rm-bg-page)] text-[var(--rm-ink-muted)]"
                      }`}
                    >
                      <Camera className="h-3 w-3" aria-hidden="true" />
                      {exercise.monitoringSupported
                        ? "CV Prototype Planned"
                        : "Reference Only"}
                    </span>

                    <Link
                      to={`/exercises/${exercise.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--rm-primary)] hover:underline"
                    >
                      <span>Details</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between rounded-2xl border border-[var(--rm-border)] bg-white px-5 py-3.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rm-border-strong)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-page)] disabled:opacity-45"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <span className="text-xs font-semibold text-[var(--rm-ink-secondary)]">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rm-border-strong)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-page)] disabled:opacity-45"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
