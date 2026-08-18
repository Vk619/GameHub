import type {
  ReactNode,
} from "react";

import {
  Navigate,
} from "react-router-dom";

import {
  useUserContext,
} from "../../context/UserContext";

import {
  hasPermission,
  type AppPermission,
} from "../../permissions/permissions";

interface ProtectedRouteProps {
  permission: AppPermission;
  children: ReactNode;
}

function ProtectedRoute({
  permission,
  children,
}: ProtectedRouteProps) {
  const {
    currentUser,
  } =
    useUserContext();

  const allowed =
    hasPermission(
      currentUser.role,
      permission,
    );

  if (!allowed) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;