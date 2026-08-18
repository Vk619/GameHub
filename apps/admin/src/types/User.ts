import "./Users.css";

import {
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  ShieldCheck,
  UserRoundCog,
  UserRoundX,
  UsersRound,
  X,
} from "lucide-react";

import {
  useMemo,
  useState,
} from "react";

import {
  useUserContext,
} from "../../context/UserContext";

import type {
  AdminUser,
  UserRole,
} from "../../types/User";

type UserStatusFilter =
  | "All"
  | "Active"
  | "Inactive";

interface UserFormState {
  name: string;
  username: string;
  role: UserRole;
}

const EMPTY_FORM:
  UserFormState = {
    name: "",
    username: "",
    role: "Staff",
  };

function formatDateTime(
  value: string,
) {
  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(date);
}

function Users() {
  const {
    users,
    currentUser,
    addUser,
    updateUser,
    activateUser,
    deactivateUser,
  } =
    useUserContext();

  const [
    search,
    setSearch,
  ] =
    useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] =
    useState<UserStatusFilter>(
      "All",
    );

  const [
    dialogOpen,
    setDialogOpen,
  ] =
    useState(false);

  const [
    editingUser,
    setEditingUser,
  ] =
    useState<AdminUser | null>(
      null,
    );

  const [
    form,
    setForm,
  ] =
    useState<UserFormState>(
      EMPTY_FORM,
    );

  const [
    notice,
    setNotice,
  ] =
    useState("");

  const [
    error,
    setError,
  ] =
    useState("");

  const visibleUsers =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      return [...users]
        .filter(
          (user) => {
            const matchesSearch =
              !query ||
              user.name
                .toLowerCase()
                .includes(
                  query,
                ) ||
              user.username
                .toLowerCase()
                .includes(
                  query,
                ) ||
              user.role
                .toLowerCase()
                .includes(
                  query,
                );

            const matchesStatus =
              statusFilter ===
                "All" ||
              (statusFilter ===
                "Active" &&
                user.active) ||
              (statusFilter ===
                "Inactive" &&
                !user.active);

            return (
              matchesSearch &&
              matchesStatus
            );
          },
        )
        .sort(
          (a, b) => {
            if (
              a.role ===
                "Owner" &&
              b.role !==
                "Owner"
            ) {
              return -1;
            }

            if (
              b.role ===
                "Owner" &&
              a.role !==
                "Owner"
            ) {
              return 1;
            }

            return a.name.localeCompare(
              b.name,
            );
          },
        );
    }, [
      users,
      search,
      statusFilter,
    ]);

  const summary =
    useMemo(() => {
      return {
        total:
          users.length,
        active:
          users.filter(
            (user) =>
              user.active,
          ).length,
        managers:
          users.filter(
            (user) =>
              user.role ===
                "Manager" &&
              user.active,
          ).length,
        staff:
          users.filter(
            (user) =>
              user.role ===
                "Staff" &&
              user.active,
          ).length,
      };
    }, [users]);

  function openCreate() {
    setEditingUser(
      null,
    );
    setForm(
      EMPTY_FORM,
    );
    setError("");
    setDialogOpen(
      true,
    );
  }

  function openEdit(
    user: AdminUser,
  ) {
    setEditingUser(
      user,
    );
    setForm({
      name:
        user.name,
      username:
        user.username,
      role:
        user.role,
    });
    setError("");
    setDialogOpen(
      true,
    );
  }

  function closeDialog() {
    setDialogOpen(
      false,
    );
    setEditingUser(
      null,
    );
    setForm(
      EMPTY_FORM,
    );
    setError("");
  }

  function saveUser() {
    if (
      editingUser
    ) {
      const result =
        updateUser(
          editingUser.id,
          {
            name:
              form.name,
            username:
              form.username,
            role:
              form.role,
          },
        );

      if (
        !result.success
      ) {
        setError(
          result.message ??
            "Unable to update user.",
        );
        return;
      }

      setNotice(
        "User updated.",
      );
      closeDialog();
      return;
    }

    const result =
      addUser({
        name:
          form.name,
        username:
          form.username,
        role:
          form.role,
      });

    if (
      !result.success
    ) {
      setError(
        result.message ??
          "Unable to create user.",
      );
      return;
    }

    setNotice(
      "User created.",
    );
    closeDialog();
  }

  function toggleUser(
    user: AdminUser,
  ) {
    const result =
      user.active
        ? deactivateUser(
            user.id,
          )
        : activateUser(
            user.id,
          );

    if (
      !result.success
    ) {
      setNotice(
        result.message ??
          "Unable to update user status.",
      );
      return;
    }

    setNotice(
      user.active
        ? "User deactivated."
        : "User activated.",
    );
  }

  if (
    currentUser.role !==
      "Owner"
  ) {
    return (
      <main className="users-page">
        <section className="users-access-denied">
          <ShieldCheck
            size={44}
          />

          <h1>
            Owner access required
          </h1>

          <p>
            Only an Owner can manage
            staff accounts and roles.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="users-page">
      <header className="users-page-header">
        <div>
          <span className="users-eyebrow">
            Staff administration
          </span>

          <h1>
            Users &amp; Roles
          </h1>

          <p>
            Create staff accounts,
            assign roles, and control
            whether an account can be
            used.
          </p>
        </div>

        <button
          type="button"
          className="users-primary-button"
          onClick={
            openCreate
          }
        >
          <Plus
            size={18}
          />
          Add User
        </button>
      </header>

      {notice && (
        <div className="users-notice">
          <span>
            {notice}
          </span>

          <button
            type="button"
            onClick={() =>
              setNotice("")
            }
          >
            <X
              size={16}
            />
          </button>
        </div>
      )}

      <section className="users-summary-grid">
        <article className="users-summary-card">
          <UsersRound
            size={22}
          />
          <div>
            <span>
              Total Accounts
            </span>
            <strong>
              {summary.total}
            </strong>
          </div>
        </article>

        <article className="users-summary-card">
          <CheckCircle2
            size={22}
          />
          <div>
            <span>
              Active
            </span>
            <strong>
              {summary.active}
            </strong>
          </div>
        </article>

        <article className="users-summary-card">
          <UserRoundCog
            size={22}
          />
          <div>
            <span>
              Managers
            </span>
            <strong>
              {summary.managers}
            </strong>
          </div>
        </article>

        <article className="users-summary-card">
          <ShieldCheck
            size={22}
          />
          <div>
            <span>
              Staff
            </span>
            <strong>
              {summary.staff}
            </strong>
          </div>
        </article>
      </section>

      <section className="users-panel">
        <div className="users-filters">
          <label className="users-search">
            <Search
              size={17}
            />

            <input
              type="search"
              placeholder="Search name, username or role..."
              value={
                search
              }
              onChange={(
                event,
              ) =>
                setSearch(
                  event.target
                    .value,
                )
              }
            />
          </label>

          <select
            value={
              statusFilter
            }
            onChange={(
              event,
            ) =>
              setStatusFilter(
                event.target
                  .value as
                  UserStatusFilter,
              )
            }
          >
            <option value="All">
              All statuses
            </option>
            <option value="Active">
              Active
            </option>
            <option value="Inactive">
              Inactive
            </option>
          </select>
        </div>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>
                  User
                </th>
                <th>
                  Username
                </th>
                <th>
                  Role
                </th>
                <th>
                  Status
                </th>
                <th>
                  Created
                </th>
                <th>
                  Updated
                </th>
                <th>
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleUsers.map(
                (user) => (
                  <tr
                    key={
                      user.id
                    }
                  >
                    <td>
                      <div className="users-name-cell">
                        <strong>
                          {
                            user.name
                          }
                        </strong>

                        {user.id ===
                          currentUser.id && (
                          <span>
                            Current user
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      @
                      {
                        user.username
                      }
                    </td>

                    <td>
                      <span
                        className={`users-role-badge ${user.role.toLowerCase()}`}
                      >
                        {
                          user.role
                        }
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          user.active
                            ? "users-status active"
                            : "users-status inactive"
                        }
                      >
                        {user.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {formatDateTime(
                        user.createdAt,
                      )}
                    </td>

                    <td>
                      {formatDateTime(
                        user.updatedAt,
                      )}
                    </td>

                    <td>
                      <div className="users-row-actions">
                        <button
                          type="button"
                          onClick={() =>
                            openEdit(
                              user,
                            )
                          }
                          title="Edit user"
                        >
                          <Edit3
                            size={15}
                          />
                        </button>

                        <button
                          type="button"
                          className={
                            user.active
                              ? "danger"
                              : "success"
                          }
                          onClick={() =>
                            toggleUser(
                              user,
                            )
                          }
                          title={
                            user.active
                              ? "Deactivate user"
                              : "Activate user"
                          }
                        >
                          {user.active ? (
                            <UserRoundX
                              size={15}
                            />
                          ) : (
                            <CheckCircle2
                              size={15}
                            />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>

      {dialogOpen && (
        <div
          className="users-dialog-backdrop"
          role="presentation"
          onMouseDown={(
            event,
          ) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeDialog();
            }
          }}
        >
          <section
            className="users-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={
              editingUser
                ? "Edit user"
                : "Create user"
            }
          >
            <div className="users-dialog-header">
              <div>
                <span>
                  {
                    editingUser
                      ? "Update account"
                      : "New account"
                  }
                </span>

                <h2>
                  {
                    editingUser
                      ? "Edit User"
                      : "Add User"
                  }
                </h2>
              </div>

              <button
                type="button"
                className="users-dialog-close"
                onClick={
                  closeDialog
                }
              >
                <X
                  size={18}
                />
              </button>
            </div>

            <div className="users-dialog-fields">
              <label>
                <span>
                  Full name
                </span>

                <input
                  value={
                    form.name
                  }
                  onChange={(
                    event,
                  ) =>
                    setForm(
                      (current) => ({
                        ...current,
                        name:
                          event.target
                            .value,
                      }),
                    )
                  }
                  placeholder="Rahul Kumar"
                  autoFocus
                />
              </label>

              <label>
                <span>
                  Username
                </span>

                <input
                  value={
                    form.username
                  }
                  onChange={(
                    event,
                  ) =>
                    setForm(
                      (current) => ({
                        ...current,
                        username:
                          event.target
                            .value,
                      }),
                    )
                  }
                  placeholder="rahul"
                />
              </label>

              <label>
                <span>
                  Role
                </span>

                <select
                  value={
                    form.role
                  }
                  onChange={(
                    event,
                  ) =>
                    setForm(
                      (current) => ({
                        ...current,
                        role:
                          event.target
                            .value as
                            UserRole,
                      }),
                    )
                  }
                >
                  <option value="Owner">
                    Owner
                  </option>
                  <option value="Manager">
                    Manager
                  </option>
                  <option value="Staff">
                    Staff
                  </option>
                </select>
              </label>
            </div>

            {error && (
              <div className="users-dialog-error">
                {error}
              </div>
            )}

            <div className="users-dialog-actions">
              <button
                type="button"
                className="secondary"
                onClick={
                  closeDialog
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="primary"
                onClick={
                  saveUser
                }
              >
                {
                  editingUser
                    ? "Save Changes"
                    : "Create User"
                }
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default Users;