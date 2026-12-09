import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { lazy, Suspense, useEffect } from "react";
import { AuthProvider } from "./AuthProvider/AuthProvider";
import { PrivateRoute } from "./routes/PrivateRoute";
import Loading from "./components/shared/Loading";
import Login from "./pages/Login";
import ErrorPage from "./pages/ErrorPage";
import RoleBasedRoute from "./routes/RoleBasedRoute";
const queryClient = new QueryClient();
const Home = lazy(() => import("./pages/Home"));

const DashboardLayout = lazy(() => import("./layouts/Dashboard"));

const Overview = lazy(
  () => import("./pages/dashboardPages/adminPages/Overview"),
);
const CreateUser = lazy(
  () => import("./pages/dashboardPages/adminPages/CreateUser"),
);
const AllUsers = lazy(
  () => import("./pages/dashboardPages/adminPages/AllUsers"),
);
const UpdateUser = lazy(
  () => import("./pages/dashboardPages/adminPages/UpdateUser"),
);

const AddTeacher = lazy(
  () => import("./pages/dashboardPages/adminPages/AddTeacher"),
);
const AllTeachers = lazy(
  () => import("./pages/dashboardPages/adminPages/AllTeachers"),
);

const AddStudent = lazy(
  () => import("./pages/dashboardPages/TeacherPages/AddStudent"),
);

const AllStudents = lazy(
  () => import("./pages/dashboardPages/TeacherPages/AllStudents"),
);

const AdmissionSlip = lazy(
  () => import("./pages/dashboardPages/TeacherPages/AddmissionSlipPage"),
);
const CreateResult = lazy(
  () => import("./pages/dashboardPages/TeacherPages/CreateResult"),
);

const ManageSubjects = lazy(
  () => import("./pages/dashboardPages/adminPages/ManageSubjects"),
);

const ClassSubjectsAssign = lazy(
  () => import("./pages/dashboardPages/adminPages/ClassSubjectAssignment"),
);
const ManageExams = lazy(
  () => import("./pages/dashboardPages/adminPages/ManageExams"),
);

const ClassBasedResult = lazy(
  () => import("./pages/dashboardPages/TeacherPages/ClassBasedResults"),
);
const AdmitCards = lazy(
  () => import("./pages/dashboardPages/TeacherPages/AdmitCards"),
);

const ExamSeatCards = lazy(
  () => import("./pages/dashboardPages/TeacherPages/ExamSeat"),
);

// client pages reff
const ClientLayout = lazy(() => import("./layouts/ClientLayout"));
const ClientResultView = lazy(() => import("./pages/ClientResultPage"));
function App() {
  useEffect(() => {
    // Remove preload class after mount
    document.body.classList.remove("preload");

    setTimeout(() => {
      document.body.classList.add("loaded");
    }, 100);
  }, []);

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Home />} />

                {/* login page */}
                <Route path="/login" element={<Login />} />
                {/* ✅ Public Client Result Route (no login required) */}
                <Route element={<ClientLayout />}>
                  <Route path="/result" element={<ClientResultView />} />
                </Route>

                {/* dashboard all routes */}
                <Route
                  path="/dashboard"
                  element={
                    <PrivateRoute>
                      <DashboardLayout />
                    </PrivateRoute>
                  }
                >
                  {/* ---------------------------------------Admin Routes--------------------------------------- */}
                  <Route path="overview" element={<Overview />} />

                  {/* User Management */}
                  <Route
                    path="create-user"
                    element={
                      <RoleBasedRoute allowedRoles={["admin"]}>
                        <CreateUser />
                      </RoleBasedRoute>
                    }
                  />

                  <Route
                    path="all-users"
                    element={
                      <RoleBasedRoute allowedRoles={["admin"]}>
                        <AllUsers />
                      </RoleBasedRoute>
                    }
                  />
                  <Route
                    path="update-user/:id"
                    element={
                      <RoleBasedRoute allowedRoles={["admin"]}>
                        <UpdateUser />
                      </RoleBasedRoute>
                    }
                  />
                  {/* teachers management */}
                  <Route
                    path="add-teacher"
                    element={
                      <RoleBasedRoute allowedRoles={["admin"]}>
                        <AddTeacher />
                      </RoleBasedRoute>
                    }
                  />
                  <Route
                    path="all-teachers"
                    element={
                      <RoleBasedRoute allowedRoles={["admin"]}>
                        <AllTeachers />
                      </RoleBasedRoute>
                    }
                  />

                  {/* subject management */}
                  <Route
                    path="manage-subjects"
                    element={
                      <RoleBasedRoute allowedRoles={["admin"]}>
                        <ManageSubjects />
                      </RoleBasedRoute>
                    }
                  />
                  <Route
                    path="class-subjects-assign"
                    element={
                      <RoleBasedRoute allowedRoles={["admin"]}>
                        <ClassSubjectsAssign />
                      </RoleBasedRoute>
                    }
                  />

                  {/* exam management */}
                  <Route
                    path="manage-exams"
                    element={
                      <RoleBasedRoute allowedRoles={["admin"]}>
                        <ManageExams />
                      </RoleBasedRoute>
                    }
                  />

                  {/* School and exam Management */}

                  {/*  ---------------------------------------teacher routes  ---------------------------------------*/}

                  <Route
                    path="add-student"
                    element={
                      <RoleBasedRoute allowedRoles={["teacher"]}>
                        <AddStudent />
                      </RoleBasedRoute>
                    }
                  />
                  <Route path="all-students" element={<AllStudents />} />
                  <Route
                    path="admission-slips"
                    element={
                      <RoleBasedRoute allowedRoles={["teacher"]}>
                        <AdmissionSlip />
                      </RoleBasedRoute>
                    }
                  />
                  <Route
                    path="create-result"
                    element={
                      <RoleBasedRoute allowedRoles={["teacher"]}>
                        <CreateResult />
                      </RoleBasedRoute>
                    }
                  />

                  <Route
                    path="dashboard-results"
                    element={
                      <RoleBasedRoute allowedRoles={["teacher"]}>
                        <ClassBasedResult />
                      </RoleBasedRoute>
                    }
                  />
                  <Route
                    path="admit-cards"
                    element={
                      <RoleBasedRoute allowedRoles={["teacher"]}>
                        <AdmitCards />
                      </RoleBasedRoute>
                    }
                  />
                  <Route
                    path="exam-seat-card"
                    element={
                      <RoleBasedRoute allowedRoles={["teacher"]}>
                        <ExamSeatCards />
                      </RoleBasedRoute>
                    }
                  />
                </Route>

                <Route path="*" element={<ErrorPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </>
  );
}

export default App;
