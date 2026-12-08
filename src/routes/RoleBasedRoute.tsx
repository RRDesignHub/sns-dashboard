import { type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

type UserRole = "admin" | "teacher" | "accountant";

interface RoleBasedRouteProps {
  children: ReactNode;
  allowedRoles: UserRole[];
}

const RoleBasedRoute = ({ children, allowedRoles }: RoleBasedRouteProps) => {
  const { loader, user } = useAuth();
  const location = useLocation();

  if (loader) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" state={location.pathname} replace />;
  }

  if (!allowedRoles.includes(user.role as UserRole)) {
    return <Navigate to="/dashboard/overview" replace />;
  }

  return <>{children}</>;
};

export default RoleBasedRoute;
