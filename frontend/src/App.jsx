import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";

import Layout from "./components/layout/Layout2";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import CoursesPage from "./pages/courses/CoursesPage";
import CourseDetailPage from "./pages/courses/CourseDetailPage";
import CourseFormPage from "./pages/courses/CourseFormPage";
import LessonFormPage from "./pages/courses/LessonFormPage";
import MyCoursesPage from "./pages/courses/MyCoursesPage";
import QuizPage from "./pages/quiz/QuizPage";
import QuizFormPage from "./pages/quiz/QuizFormPage";
import ProfilePage from "./pages/ProfilePage";

const PrivateRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role))
    return <Navigate to="/dashboard" replace />;
  return <Layout>{children}</Layout>;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { fontFamily: "DM Sans, sans-serif", fontSize: "14px" },
          success: { iconTheme: { primary: "#4c6ef5", secondary: "#fff" } },
        }}
      />
      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          }
        />

        {/* Private - all roles */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          }
        />
        <Route
          path="/courses/:id"
          element={
            <PrivateRoute>
              <CourseDetailPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/quiz/:quizId"
          element={
            <PrivateRoute>
              <QuizPage />
            </PrivateRoute>
          }
        />

        {/* Teacher/Admin */}
        <Route
          path="/courses"
          element={
            <PrivateRoute roles={["teacher", "admin"]}>
              <CoursesPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/courses/new"
          element={
            <PrivateRoute roles={["teacher", "admin"]}>
              <CourseFormPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/courses/:id/edit"
          element={
            <PrivateRoute roles={["teacher", "admin"]}>
              <CourseFormPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/courses/:courseId/lessons/new"
          element={
            <PrivateRoute roles={["teacher", "admin"]}>
              <LessonFormPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/courses/:courseId/quizzes/new"
          element={
            <PrivateRoute roles={["teacher", "admin"]}>
              <QuizFormPage />
            </PrivateRoute>
          }
        />

        {/* Student */}
        <Route
          path="/explore"
          element={
            <PrivateRoute roles={["student"]}>
              <CoursesPage explore />
            </PrivateRoute>
          }
        />
        <Route
          path="/my-courses"
          element={
            <PrivateRoute roles={["student"]}>
              <MyCoursesPage />
            </PrivateRoute>
          }
        />

        {/* Redirects */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
