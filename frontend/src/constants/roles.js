export const ROLES = {
  ORG_ADMIN: 'org_admin',
  TEAM_MANAGER: 'team_manager',
  EMPLOYEE: 'employee',
}

export const ROLE_META = {
  [ROLES.ORG_ADMIN]: {
    label: 'Organization Admin',
    shortLabel: 'Org Admin',
    description: 'Manages organization settings, users, roles, teams, and security permissions.',
    badgeClass: 'smx-badge-admin',
  },
  [ROLES.TEAM_MANAGER]: {
    label: 'Team Manager',
    shortLabel: 'Manager',
    description: 'Manages team skills, verification, projects, gap analysis, and resilience plans.',
    badgeClass: 'smx-badge-manager',
  },
  [ROLES.EMPLOYEE]: {
    label: 'Employee',
    shortLabel: 'Employee',
    description: 'Maintains personal skill profile, evidence, certifications, and development plans.',
    badgeClass: 'smx-badge-employee',
  },
}

export const ALL_ROLES = [ROLES.ORG_ADMIN, ROLES.TEAM_MANAGER, ROLES.EMPLOYEE]
export const MANAGER_AND_ADMIN = [ROLES.ORG_ADMIN, ROLES.TEAM_MANAGER]
export const ADMIN_ONLY = [ROLES.ORG_ADMIN]

/**
 * Navigation layout aligned with Section 2 of the SkillMAItrix specification.
 * Items with `moduleNumber > 1` render clean roadmap preview shells until those modules are built.
 */
export const WORKSPACE_NAV = [
  {
    section: 'Overview',
    items: [
      { label: 'Dashboard', path: '/app/dashboard', icon: 'LayoutDashboard', roles: ALL_ROLES, moduleNumber: 1 },
    ],
  },
  {
    section: 'Organization',
    items: [
      { label: 'Users & Access', path: '/app/users', icon: 'Users', roles: MANAGER_AND_ADMIN, moduleNumber: 1 },
      { label: 'Teams & Employees', path: '/app/teams', icon: 'Building2', roles: MANAGER_AND_ADMIN, moduleNumber: 2 },
    ],
  },
  {
    section: 'Skills',
    items: [
      { label: 'My Skill Profile', path: '/app/my-skills', icon: 'Award', roles: [ROLES.EMPLOYEE], moduleNumber: 3 },
      { label: 'Skill Catalogue', path: '/app/skill-catalogue', icon: 'BookOpen', roles: MANAGER_AND_ADMIN, moduleNumber: 4 },
      { label: 'Skill Verification', path: '/app/skill-verification', icon: 'CheckCircle2', roles: ALL_ROLES, moduleNumber: 3 },
      { label: 'Team Skill Matrix', path: '/app/skill-matrix', icon: 'Grid3X3', roles: MANAGER_AND_ADMIN, moduleNumber: 5 },
    ],
  },
  {
    section: 'Intelligence',
    items: [
      { label: 'Projects & Requirements', path: '/app/projects', icon: 'FolderKanban', roles: MANAGER_AND_ADMIN, moduleNumber: 6 },
      { label: 'Skill Gap Analysis', path: '/app/skill-gaps', icon: 'GitCompareArrows', roles: MANAGER_AND_ADMIN, moduleNumber: 6 },
      { label: 'Risk & Resilience', path: '/app/risk-resilience', icon: 'ShieldAlert', roles: MANAGER_AND_ADMIN, moduleNumber: 7 },
      { label: 'Scenario Simulator', path: '/app/simulator', icon: 'Sliders', roles: MANAGER_AND_ADMIN, moduleNumber: 8 },
    ],
  },
  {
    section: 'Growth & Reports',
    items: [
      { label: 'Training & Development', path: '/app/training', icon: 'GraduationCap', roles: ALL_ROLES, moduleNumber: 9 },
      { label: 'Reports & Analytics', path: '/app/reports', icon: 'BarChart3', roles: MANAGER_AND_ADMIN, moduleNumber: 10 },
    ],
  },
  {
    section: 'Account & Governance',
    items: [
      { label: 'Profile & Security', path: '/app/profile', icon: 'UserCog', roles: ALL_ROLES, moduleNumber: 1 },
      { label: 'Active Sessions', path: '/app/sessions', icon: 'MonitorSmartphone', roles: ALL_ROLES, moduleNumber: 1 },
      { label: 'Org Settings & Audit', path: '/app/settings', icon: 'ShieldCheck', roles: ADMIN_ONLY, moduleNumber: 1 },
    ],
  },
]
