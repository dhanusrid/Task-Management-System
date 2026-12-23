import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import { ToastProvider } from './context/ToastContext';
import { useAuth } from './hooks/useAuth';
import EmployeeLayout from './layouts/EmployeeLayout';
import ManagerLayout from './layouts/ManagerLayout';
import LoginPage from './pages/auth/LoginPage';
import EmployeeBlockersPage from './pages/employee/EmployeeBlockersPage';
import EmployeeCompletedPage from './pages/employee/EmployeeCompletedPage';
import EmployeeDashboardPage from './pages/employee/EmployeeDashboardPage';
import EmployeeTasksPage from './pages/employee/EmployeeTasksPage';
import EmployeeWorkPulsePage from './pages/employee/EmployeeWorkPulsePage';
import AllTasksPage from './pages/manager/AllTasksPage';
import CreateTaskPage from './pages/manager/CreateTaskPage';
import EmployeesPage from './pages/manager/EmployeesPage';
import ManagerBlockersPage from './pages/manager/ManagerBlockersPage';
import ManagerInsightsPage from './pages/manager/ManagerInsightsPage';
import ManagerOverviewPage from './pages/manager/ManagerOverviewPage';
import ManagerVerificationPage from './pages/manager/ManagerVerificationPage';
import ManagerWorkPulsePage from './pages/manager/ManagerWorkPulsePage';
import { ROLES } from './utils/constants';

function RootRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user.role === ROLES.MANAGER ? '/manager/overview' : '/employee/dashboard'}
      replace
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <TaskProvider>
            <ToastContainer />
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Manager Protected Routes */}
              <Route element={<ProtectedRoute allowedRole={ROLES.MANAGER} />}>
                <Route path="/manager" element={<ManagerLayout />}>
                  <Route index element={<Navigate to="/manager/overview" replace />} />
                  <Route path="overview" element={<ManagerOverviewPage />} />
                  <Route path="create-task" element={<CreateTaskPage />} />
                  <Route path="tasks" element={<AllTasksPage />} />
                  <Route path="reviews" element={<ManagerVerificationPage />} />
                  <Route path="workpulse" element={<ManagerWorkPulsePage />} />
                  <Route path="blockers" element={<ManagerBlockersPage />} />
                  <Route path="insights" element={<ManagerInsightsPage />} />
                  <Route path="employees" element={<EmployeesPage />} />
                </Route>
              </Route>

              {/* Employee Protected Routes */}
              <Route element={<ProtectedRoute allowedRole={ROLES.EMPLOYEE} />}>
                <Route path="/employee" element={<EmployeeLayout />}>
                  <Route index element={<Navigate to="/employee/dashboard" replace />} />
                  <Route path="dashboard" element={<EmployeeDashboardPage />} />
                  <Route path="tasks" element={<EmployeeTasksPage />} />
                  <Route path="workpulse" element={<EmployeeWorkPulsePage />} />
                  <Route path="blockers" element={<EmployeeBlockersPage />} />
                  <Route path="completed" element={<EmployeeCompletedPage />} />
                </Route>
              </Route>

              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </TaskProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
