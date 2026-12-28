import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { DevMailDrawer } from './components/DevMailDrawer'
import { ProtectedRoute, PublicOnlyRoute, RoleRoute, TenantScopedRoute } from './components/RouteGuards'
import { ADMIN_ONLY, ALL_ROLES, MANAGER_AND_ADMIN, ROLES } from './constants/roles'
import { AuthProvider } from './context/AuthContext'
import { DashboardPage } from './pages/app/DashboardPage'
import { ModulePreviewPage } from './pages/app/ModulePreviewPage'
import { OrgSettingsAuditPage } from './pages/app/OrgSettingsAuditPage'
import { ProfileSecurityPage } from './pages/app/ProfileSecurityPage'
import { SessionsPage } from './pages/app/SessionsPage'
import { UsersAccessPage } from './pages/app/UsersAccessPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterOrgPage } from './pages/auth/RegisterOrgPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <RegisterOrgPage />
          </PublicOnlyRoute>
        }
      />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route
        path="/org/:orgSlug/*"
        element={
          <ProtectedRoute>
            <TenantScopedRoute>
              <Navigate to="/app/dashboard" replace />
            </TenantScopedRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="profile" element={<ProfileSecurityPage />} />
        <Route path="sessions" element={<SessionsPage />} />

        <Route
          path="users"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <UsersAccessPage />
            </RoleRoute>
          }
        />

        <Route
          path="settings"
          element={
            <RoleRoute allowedRoles={ADMIN_ONLY}>
              <OrgSettingsAuditPage />
            </RoleRoute>
          }
        />

        <Route
          path="teams"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <ModulePreviewPage
                title="Organization & Team Management"
                moduleNumber={2}
                description="Create departments and teams, assign managers, invite employees by email, and view team composition."
              />
            </RoleRoute>
          }
        />
        <Route
          path="my-skills"
          element={
            <RoleRoute allowedRoles={[ROLES.EMPLOYEE]}>
              <ModulePreviewPage
                title="My Skill Profile"
                moduleNumber={3}
                description="Add skills with proficiency levels, experience, last-used dates, supporting evidence, and certifications."
              />
            </RoleRoute>
          }
        />
        <Route
          path="skill-catalogue"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <ModulePreviewPage
                title="Skill Taxonomy & Catalogue"
                moduleNumber={4}
                description="Standardized skill catalogue, categories, synonym normalization, and duplicate detection."
              />
            </RoleRoute>
          }
        />
        <Route
          path="skill-verification"
          element={
            <RoleRoute allowedRoles={ALL_ROLES}>
              <ModulePreviewPage
                title="Skill Verification Queue"
                moduleNumber={3}
                description="Submit self-declared skills with evidence and review manager verification status."
              />
            </RoleRoute>
          }
        />
        <Route
          path="skill-matrix"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <ModulePreviewPage
                title="Team Skill Matrix & Heatmap"
                moduleNumber={5}
                description="Interactive employee-versus-skill matrix, category filters, verified indicators, and CSV/PDF export."
              />
            </RoleRoute>
          }
        />
        <Route
          path="projects"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <ModulePreviewPage
                title="Projects & Requirements"
                moduleNumber={6}
                description="Define required skills, minimum proficiency, and headcount targets for upcoming projects."
              />
            </RoleRoute>
          }
        />
        <Route
          path="skill-gaps"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <ModulePreviewPage
                title="Project Skill Gap Analysis"
                moduleNumber={6}
                description="Compare project requirements against verified team proficiency and generate readiness reports."
              />
            </RoleRoute>
          }
        />
        <Route
          path="risk-resilience"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <ModulePreviewPage
                title="Skill Risk & Team Resilience"
                moduleNumber={7}
                description="Detect single-person dependencies, backup coverage shortages, and explainable team resilience scores."
              />
            </RoleRoute>
          }
        />
        <Route
          path="simulator"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <ModulePreviewPage
                title="What-if Scenario Simulator"
                moduleNumber={8}
                description="Simulate employee unavailability and compare before-and-after coverage and risk scores."
              />
            </RoleRoute>
          }
        />
        <Route
          path="training"
          element={
            <RoleRoute allowedRoles={ALL_ROLES}>
              <ModulePreviewPage
                title="Training & Development Plans"
                moduleNumber={9}
                description="Prioritized upskilling recommendations linked to project gaps and risk reduction."
              />
            </RoleRoute>
          }
        />
        <Route
          path="reports"
          element={
            <RoleRoute allowedRoles={MANAGER_AND_ADMIN}>
              <ModulePreviewPage
                title="Reports & NLP Skill Extraction"
                moduleNumber={10}
                description="CV skill extraction suggestions with human review, plus organization-wide PDF and CSV exports."
              />
            </RoleRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <DevMailDrawer />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
