import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  AdminUser,
  CreateAdminUserInput,
  UpdateAdminUserInput,
} from "../types/User";

interface UserContextType {
  users: AdminUser[];
  currentUser: AdminUser;

  setCurrentUser: (
    userId: string,
  ) => void;

  addUser: (
    input: CreateAdminUserInput,
  ) => {
    success: boolean;
    message?: string;
    user?: AdminUser;
  };

  updateUser: (
    userId: string,
    updates: UpdateAdminUserInput,
  ) => {
    success: boolean;
    message?: string;
  };

  deactivateUser: (
    userId: string,
  ) => {
    success: boolean;
    message?: string;
  };

  activateUser: (
    userId: string,
  ) => {
    success: boolean;
    message?: string;
  };
}

const USERS_STORAGE_KEY =
  "zamz-admin-users";

const CURRENT_USER_STORAGE_KEY =
  "zamz-current-admin-user";

const DEFAULT_OWNER: AdminUser = {
  id: "owner-1",
  name: "Admin",
  username: "admin",
  role: "Owner",
  active: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const UserContext =
  createContext<UserContextType | undefined>(
    undefined,
  );

interface UserProviderProps {
  children: ReactNode;
}

function loadUsers(): AdminUser[] {
  try {
    const saved =
      localStorage.getItem(
        USERS_STORAGE_KEY,
      );

    if (!saved) {
      return [DEFAULT_OWNER];
    }

    const parsed =
      JSON.parse(saved);

    if (
      !Array.isArray(parsed) ||
      parsed.length === 0
    ) {
      return [DEFAULT_OWNER];
    }

    return parsed;
  } catch (error) {
    console.error(
      "Failed to load admin users:",
      error,
    );

    return [DEFAULT_OWNER];
  }
}

function normalizeUsername(
  value: string,
) {
  return value
    .trim()
    .toLowerCase();
}

export function UserProvider({
  children,
}: UserProviderProps) {
  const [
    users,
    setUsers,
  ] =
    useState<AdminUser[]>(
      loadUsers,
    );

  const [
    currentUserId,
    setCurrentUserId,
  ] =
    useState(
      () =>
        localStorage.getItem(
          CURRENT_USER_STORAGE_KEY,
        ) ?? "owner-1",
    );

  useEffect(() => {
    localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify(users),
    );
  }, [users]);

  useEffect(() => {
    localStorage.setItem(
      CURRENT_USER_STORAGE_KEY,
      currentUserId,
    );
  }, [currentUserId]);

  const currentUser =
    useMemo(() => {
      return (
        users.find(
          (user) =>
            user.id === currentUserId &&
            user.active,
        ) ??
        users.find(
          (user) =>
            user.active &&
            user.role === "Owner",
        ) ??
        users.find(
          (user) =>
            user.active,
        ) ??
        DEFAULT_OWNER
      );
    }, [
      users,
      currentUserId,
    ]);

  function setCurrentUser(
    userId: string,
  ) {
    const nextUser =
      users.find(
        (user) =>
          user.id === userId &&
          user.active,
      );

    if (!nextUser) {
      return;
    }

    setCurrentUserId(
      userId,
    );
  }

  function addUser(
    input: CreateAdminUserInput,
  ) {
    const name =
      input.name.trim();

    const username =
      normalizeUsername(
        input.username,
      );

    if (!name) {
      return {
        success: false,
        message:
          "User name is required.",
      };
    }

    if (!username) {
      return {
        success: false,
        message:
          "Username is required.",
      };
    }

    if (
      users.some(
        (user) =>
          normalizeUsername(
            user.username,
          ) === username,
      )
    ) {
      return {
        success: false,
        message:
          "That username already exists.",
      };
    }

    const now =
      new Date().toISOString();

    const newUser:
      AdminUser = {
        id:
          `user-${Date.now()}`,
        name,
        username,
        role:
          input.role,
        active: true,
        createdAt: now,
        updatedAt: now,
      };

    setUsers(
      (currentUsers) => [
        ...currentUsers,
        newUser,
      ],
    );

    return {
      success: true,
      user:
        newUser,
    };
  }

  function updateUser(
    userId: string,
    updates: UpdateAdminUserInput,
  ) {
    const existing =
      users.find(
        (user) =>
          user.id ===
          userId,
      );

    if (!existing) {
      return {
        success: false,
        message:
          "User could not be found.",
      };
    }

    const nextUsername =
      updates.username !==
        undefined
        ? normalizeUsername(
            updates.username,
          )
        : existing.username;

    if (!nextUsername) {
      return {
        success: false,
        message:
          "Username cannot be empty.",
      };
    }

    if (
      users.some(
        (user) =>
          user.id !==
            userId &&
          normalizeUsername(
            user.username,
          ) ===
            nextUsername,
      )
    ) {
      return {
        success: false,
        message:
          "That username already exists.",
      };
    }

    const removingOwnerRole =
      existing.role ===
        "Owner" &&
      updates.role !==
        undefined &&
      updates.role !==
        "Owner";

    const deactivatingOwner =
      existing.role ===
        "Owner" &&
      updates.active ===
        false;

    if (
      removingOwnerRole ||
      deactivatingOwner
    ) {
      const otherActiveOwner =
        users.some(
          (user) =>
            user.id !==
              userId &&
            user.active &&
            user.role ===
              "Owner",
        );

      if (
        !otherActiveOwner
      ) {
        return {
          success: false,
          message:
            "At least one active Owner account must remain.",
        };
      }
    }

    const nextName =
      updates.name !==
        undefined
        ? updates.name.trim()
        : existing.name;

    if (!nextName) {
      return {
        success: false,
        message:
          "User name cannot be empty.",
      };
    }

    setUsers(
      (currentUsers) =>
        currentUsers.map(
          (user) =>
            user.id ===
              userId
              ? {
                  ...user,
                  ...updates,
                  name:
                    nextName,
                  username:
                    nextUsername,
                  updatedAt:
                    new Date()
                      .toISOString(),
                }
              : user,
        ),
    );

    return {
      success: true,
    };
  }

  function deactivateUser(
    userId: string,
  ) {
    return updateUser(
      userId,
      {
        active: false,
      },
    );
  }

  function activateUser(
    userId: string,
  ) {
    return updateUser(
      userId,
      {
        active: true,
      },
    );
  }

  const value =
    useMemo(
      () => ({
        users,
        currentUser,
        setCurrentUser,
        addUser,
        updateUser,
        deactivateUser,
        activateUser,
      }),
      [
        users,
        currentUser,
      ],
    );

  return (
    <UserContext.Provider
      value={value}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUserContext():
  UserContextType {
  const context =
    useContext(
      UserContext,
    );

  if (!context) {
    throw new Error(
      "useUserContext must be used inside UserProvider",
    );
  }

  return context;
}
