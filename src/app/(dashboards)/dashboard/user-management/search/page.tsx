"use client";
import { PremiumSelect } from "@/components/ui/premium-select";
import { DatePickerInput } from "@/components/ui/date-picker-input";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
    ArrowLeft,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    CircleUserRound,
    Search,
    UserRoundPlus,
    X,
} from "lucide-react";

type UserRow = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string | null;
    isActive: boolean;
    createdAt: string;
    profilePhotoId: string | null;
    profile: {
        employeeCategory: string | null;
        customEmployeeCategory: string | null;
        managerDepartment: string | null;
    } | null;
    clientMembership: {
        portalRole: string;
        organization: { id: string; name: string };
    } | null;
};
type Organization = { id: string; name: string };

export default function SearchUsersPage() {
    const [query, setQuery] = useState("");
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");
    const [department, setDepartment] = useState("");
    const [organizationId, setOrganizationId] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [sort, setSort] = useState("createdAt-desc");
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [page, setPage] = useState(1);
    const [pageCount, setPageCount] = useState(0);
    const [total, setTotal] = useState(0);
    const [users, setUsers] = useState<UserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(
        async (nextPage: number) => {
            setLoading(true);
            setError("");
            const params = new URLSearchParams({
                page: String(nextPage),
                pageSize: "20",
            });
            if (query.trim()) params.set("q", query.trim());
            if (role) params.set("role", role);
            if (status) params.set("status", status);
            if (department.trim()) params.set("department", department.trim());
            if (organizationId) params.set("organizationId", organizationId);
            if (fromDate) params.set("fromDate", fromDate);
            if (toDate) params.set("toDate", toDate);
            const [sortKey, sortDirection] = sort.split("-");
            params.set("sort", sortKey);
            params.set("direction", sortDirection);
            try {
                const response = await fetch(
                    `/api/team/user-management?${params}`,
                    { cache: "no-store" },
                );
                const result = await response.json();
                if (!response.ok)
                    throw new Error(
                        result.error || "Unable to search accounts.",
                    );
                setUsers(result.users);
                setPageCount(result.pagination.pageCount);
                setTotal(result.pagination.total);
                setPage(nextPage);
            } catch (reason) {
                setError(
                    reason instanceof Error
                        ? reason.message
                        : "Unable to search accounts.",
                );
            } finally {
                setLoading(false);
            }
        },
        [
            query,
            role,
            status,
            department,
            organizationId,
            fromDate,
            toDate,
            sort,
        ],
    );

    useEffect(() => {
        fetch("/api/team/user-management?organizations=1", {
            cache: "no-store",
        })
            .then((response) =>
                response.ok ? response.json() : { organizations: [] },
            )
            .then((result) => setOrganizations(result.organizations));
    }, []);
    useEffect(() => {
        const timer = setTimeout(() => {
            void load(1);
        }, 250);
        return () => clearTimeout(timer);
    }, [
        query,
        role,
        status,
        department,
        organizationId,
        fromDate,
        toDate,
        sort,
        load,
    ]);

    function reset() {
        setQuery("");
        setRole("");
        setStatus("");
        setDepartment("");
        setOrganizationId("");
        setFromDate("");
        setToDate("");
        setSort("createdAt-desc");
        setPage(1);
    }
    const hasFilters = !!(
        query ||
        role ||
        status ||
        department ||
        organizationId ||
        fromDate ||
        toDate
    );

    return (
        <main className="um-page">
            <div className="um-page-head">
                <div>
                    <p className="um-eyebrow">TEAM DIRECTORY</p>
                    <h1>Search users</h1>
                    <p className="um-subtitle">
                        Find accounts by name, email, phone, or account ID, then
                        review and manage their profile.
                    </p>
                </div>
                <Link
                    className="um-button um-button-primary"
                    href="/dashboard/user-management/create"
                >
                    <UserRoundPlus size={16} /> Create user
                </Link>
            </div>
            <div className="um-search-panel">
                <div className="um-directory-search">
                    <Search size={18} />
                    <input
                        aria-label="Search users"
                        placeholder="Search name, email, phone or account ID"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                    {query && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => setQuery("")}
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
                <div className="um-filter-row">
                    <PremiumSelect
                        aria-label="Account type"
                        value={role}
                        onChange={(event) => {
                            setRole(event.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All account types</option>
                        {[
                            "Super Admin",
                            "Admin",
                            "Manager",
                            "Employee",
                            "Affiliate Marketer",
                            "Client",
                        ].map((item) => (
                            <option key={item}>{item}</option>
                        ))}
                    </PremiumSelect>
                    <PremiumSelect
                        aria-label="Account status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                    >
                        <option value="">All statuses</option>
                        <option value="active">Active</option>
                        <option value="disabled">Disabled</option>
                    </PremiumSelect>
                    <input
                        aria-label="Department or employee category"
                        placeholder="Department / employee category"
                        value={department}
                        onChange={(event) => setDepartment(event.target.value)}
                    />
                    <PremiumSelect
                        aria-label="Client organization"
                        value={organizationId}
                        onChange={(event) =>
                            setOrganizationId(event.target.value)
                        }
                    >
                        <option value="">All organizations</option>
                        {organizations.map((org) => (
                            <option value={org.id} key={org.id}>
                                {org.name}
                            </option>
                        ))}
                    </PremiumSelect>
                    <label className="um-date-filter">
                        Created after
                        <DatePickerInput
                            className="um-date-input"
                            aria-label="Created after"
                            value={fromDate}
                            onChange={(event) =>
                                setFromDate(event.target.value)
                            }
                        />
                    </label>
                    <label className="um-date-filter">
                        Created before
                        <DatePickerInput
                            className="um-date-input"
                            aria-label="Created before"
                            value={toDate}
                            onChange={(event) => setToDate(event.target.value)}
                        />
                    </label>
                    <PremiumSelect
                        aria-label="Sort accounts"
                        value={sort}
                        onChange={(event) => setSort(event.target.value)}
                    >
                        <option value="createdAt-desc">Newest first</option>
                        <option value="createdAt-asc">Oldest first</option>
                        <option value="name-asc">Name A to Z</option>
                        <option value="name-desc">Name Z to A</option>
                        <option value="email-asc">Email A to Z</option>
                        <option value="role-asc">Account type</option>
                    </PremiumSelect>
                    {hasFilters && (
                        <button
                            className="um-filter-reset"
                            type="button"
                            onClick={reset}
                        >
                            Reset filters
                        </button>
                    )}
                </div>
            </div>
            <section className="um-directory-panel">
                <header className="um-directory-header">
                    <div>
                        <h2>All accounts</h2>
                        <p>
                            {loading
                                ? "Searching directory…"
                                : `${total} ${total === 1 ? "account" : "accounts"} found`}
                        </p>
                    </div>
                    <div className="um-sort-label">
                        {sort === "createdAt-asc"
                            ? "Oldest first"
                            : sort.startsWith("name")
                              ? "Sorted by name"
                              : sort.startsWith("email")
                                ? "Sorted by email"
                                : sort.startsWith("role")
                                  ? "Sorted by account type"
                                  : "Newest first"}
                    </div>
                </header>
                {error ? (
                    <div className="um-error" role="alert">
                        {error}
                    </div>
                ) : null}
                <div className="um-table-wrap">
                    <table className="um-table">
                        <thead>
                            <tr>
                                <th>Account</th>
                                <th>Account type</th>
                                <th>Department / organization</th>
                                <th>Status</th>
                                <th>Created</th>
                                <th>
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading
                                ? Array.from({ length: 5 }, (_, index) => (
                                      <tr key={index}>
                                          <td colSpan={6}>
                                              <div className="um-table-skeleton" />
                                          </td>
                                      </tr>
                                  ))
                                : users.map((user) => (
                                      <tr key={user.id}>
                                          <td>
                                              <div className="um-table-account">
                                                  {user.profilePhotoId ? (
                                                      <img
                                                          className="um-avatar-image"
                                                          src={`/api/team/user-management/${user.id}/files/${user.profilePhotoId}`}
                                                          alt=""
                                                      />
                                                  ) : (
                                                      <span className="um-avatar">
                                                          <CircleUserRound
                                                              size={18}
                                                          />
                                                      </span>
                                                  )}
                                                  <span>
                                                      <b>{user.name}</b>
                                                      <small>
                                                          {user.email}
                                                      </small>
                                                  </span>
                                              </div>
                                          </td>
                                          <td>
                                              <span className="um-role-badge">
                                                  {user.role || "Unassigned"}
                                              </span>
                                          </td>
                                          <td>
                                              {user.clientMembership ? (
                                                  <span>
                                                      {
                                                          user.clientMembership
                                                              .organization.name
                                                      }
                                                      <small className="um-cell-subtitle">
                                                          {
                                                              user
                                                                  .clientMembership
                                                                  .portalRole
                                                          }
                                                      </small>
                                                  </span>
                                              ) : (
                                                  user.profile
                                                      ?.customEmployeeCategory ||
                                                  user.profile
                                                      ?.employeeCategory ||
                                                  user.profile
                                                      ?.managerDepartment || (
                                                      <span className="um-muted">
                                                          —
                                                      </span>
                                                  )
                                              )}
                                          </td>
                                          <td>
                                              <span
                                                  className={`um-status-badge ${user.isActive ? "is-active" : "is-disabled"}`}
                                              >
                                                  <i />
                                                  {user.isActive
                                                      ? "Active"
                                                      : "Disabled"}
                                              </span>
                                          </td>
                                          <td>
                                              {new Date(
                                                  user.createdAt,
                                              ).toLocaleDateString()}
                                          </td>
                                          <td>
                                              <Link
                                                  className="um-row-action"
                                                  href={`/dashboard/user-management/${user.id}`}
                                              >
                                                  Open <ArrowRight size={14} />
                                              </Link>
                                          </td>
                                      </tr>
                                  ))}
                            {!loading && !users.length && (
                                <tr>
                                    <td colSpan={6}>
                                        <div className="um-table-empty">
                                            <div className="um-empty-icon">
                                                <Search size={20} />
                                            </div>
                                            <b>
                                                {hasFilters
                                                    ? "No matching accounts"
                                                    : "No accounts yet"}
                                            </b>
                                            <p>
                                                {hasFilters
                                                    ? "Try changing the search or filters."
                                                    : "Create a user account to start building the directory."}
                                            </p>
                                            {hasFilters ? (
                                                <button
                                                    className="um-button um-button-quiet"
                                                    onClick={reset}
                                                >
                                                    Clear filters
                                                </button>
                                            ) : (
                                                <Link
                                                    className="um-button um-button-primary"
                                                    href="/dashboard/user-management/create"
                                                >
                                                    Create user
                                                </Link>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <footer className="um-pagination">
                    <span>
                        Page {pageCount ? page : 0} of {pageCount}
                    </span>
                    <div>
                        <button
                            disabled={page <= 1 || loading}
                            className="um-page-button"
                            onClick={() => void load(page - 1)}
                            aria-label="Previous page"
                        >
                            <ChevronLeft size={17} />
                        </button>
                        <button
                            disabled={page >= pageCount || loading}
                            className="um-page-button"
                            onClick={() => void load(page + 1)}
                            aria-label="Next page"
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>
                </footer>
            </section>
            <Link className="um-text-link" href="/dashboard/user-management">
                <ArrowLeft size={15} /> Back to overview
            </Link>
        </main>
    );
}
