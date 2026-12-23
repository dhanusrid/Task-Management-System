import { ROLES, TASK_PRIORITY, TASK_STATUS } from './constants';
import { getTodayInputValue } from './formatters';

const EMPLOYEE_NAMES = [
  'Dhanusri',
  'Santhiya',
  'Shree',
  'Ramya',
  'Mythili',
  'Kavin',
  'Raghul',
  'Arun',
  'Priya',
  'Divya',
  'Harish',
  'Nithya',
  'Karthik',
  'Swetha',
  'Keerthana',
  'Vignesh',
  'Monisha',
  'Surya',
  'Deepika',
  'Praveen',
  'Aishwarya',
  'Sanjay',
  'Varsha',
  'Naveen',
  'Anitha',
];

const TITLES = [
  'Frontend Engineer',
  'Product Designer',
  'QA Analyst',
  'UI Developer',
  'Full Stack Engineer',
];

const DEPARTMENTS = [
  'UI Engineering',
  'Design Systems',
  'Quality Assurance',
  'Product Operations',
  'Platform Team',
];

export const SEED_EMPLOYEES = EMPLOYEE_NAMES.map((name, index) => {
  const num = String(index + 1).padStart(2, '0');
  const id = `emp${num}`;
  return {
    id,
    password: 'emp123',
    role: ROLES.EMPLOYEE,
    name,
    title: TITLES[index % TITLES.length],
    email: `${name.toLowerCase()}.${id}@taskflow.io`,
    department: DEPARTMENTS[index % DEPARTMENTS.length],
  };
});

export const SEED_USERS = [
  {
    id: 'manager01',
    password: 'manager123',
    role: ROLES.MANAGER,
    name: 'Aarav Mehta',
    title: 'Engineering Manager',
    email: 'aarav.mehta@taskflow.io',
    department: 'Product & Operations',
  },
  ...SEED_EMPLOYEES,
];

const findEmployeeName = (id) =>
  SEED_EMPLOYEES.find((emp) => emp.id === id)?.name || id;

const RAW_SEED_TASKS = [
  {
    id: 'TF-101',
    title: 'Design Q1 Product Roadmap Deck',
    description:
      'Compile key milestones, design sprints, and resource allocations into a crisp executive presentation for the leadership sync.',
    assignedTo: 'emp02',
    priority: TASK_PRIORITY.HIGH,
    dueDate: getTodayInputValue(2),
    status: TASK_STATUS.SUBMITTED_FOR_REVIEW,
    submissionNote:
      'Drafted all 14 roadmap slides with milestone dates and sprint velocity charts. Ready for final sign-off.',
    submittedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    createdOffset: 6,
    updatedOffset: 1,
  },
  {
    id: 'TF-102',
    title: 'Build Interactive Analytics Widgets',
    description:
      'Implement responsive SVG donut and bar chart components with smooth CSS transitions and hover states for the executive overview.',
    assignedTo: 'emp01',
    priority: TASK_PRIORITY.HIGH,
    dueDate: getTodayInputValue(4),
    status: TASK_STATUS.COMPLETED,
    createdOffset: 9,
    updatedOffset: 2,
  },
  {
    id: 'TF-103',
    title: 'Audit Mobile Navigation & Drawer UX',
    description:
      'Test sidebar transitions, touch targets, and topbar responsiveness across tablet and mobile viewports (375px to 1024px).',
    assignedTo: 'emp03',
    priority: TASK_PRIORITY.MEDIUM,
    dueDate: getTodayInputValue(6),
    status: TASK_STATUS.IN_PROGRESS,
    createdOffset: 4,
    updatedOffset: 1,
  },
  {
    id: 'TF-104',
    title: 'Refresh Brand Iconography & Badges',
    description:
      'Standardize priority and status pills across tables and task cards using the indigo, violet, amber, emerald, and rose color tokens.',
    assignedTo: 'emp04',
    priority: TASK_PRIORITY.LOW,
    dueDate: getTodayInputValue(10),
    status: TASK_STATUS.COMPLETED,
    createdOffset: 11,
    updatedOffset: 3,
  },
  {
    id: 'TF-105',
    title: 'Finalize Onboarding Empty States',
    description:
      'Create helpful illustrations and clear call-to-action copy for empty filter results, newly added employees, and zero-task queues.',
    assignedTo: 'emp05',
    priority: TASK_PRIORITY.MEDIUM,
    dueDate: getTodayInputValue(3),
    status: TASK_STATUS.PENDING,
    createdOffset: 2,
    updatedOffset: 2,
  },
  {
    id: 'TF-106',
    title: 'Optimize LocalStorage Sync Performance',
    description:
      'Ensure task CRUD updates synchronize cleanly across components with zero redundant re-renders and persistent session recovery.',
    assignedTo: 'emp06',
    priority: TASK_PRIORITY.HIGH,
    dueDate: getTodayInputValue(1),
    status: TASK_STATUS.PENDING,
    createdOffset: 3,
    updatedOffset: 1,
  },
  {
    id: 'TF-107',
    title: 'Document Typography & Spacing Scale',
    description:
      'Write quick reference tokens for Plus Jakarta Sans headings, Inter body copy, card radii, and elevation shadows.',
    assignedTo: 'emp07',
    priority: TASK_PRIORITY.LOW,
    dueDate: getTodayInputValue(-1),
    status: TASK_STATUS.COMPLETED,
    createdOffset: 14,
    updatedOffset: 5,
  },
  {
    id: 'TF-108',
    title: 'Implement Keyboard Shortcut Hints',
    description:
      'Add subtle accessible focus rings and Escape-to-close support for all modals, confirmation dialogs, and notification popovers.',
    assignedTo: 'emp08',
    priority: TASK_PRIORITY.MEDIUM,
    dueDate: getTodayInputValue(8),
    status: TASK_STATUS.PENDING,
    createdOffset: 1,
    updatedOffset: 1,
  },
  {
    id: 'TF-109',
    title: 'Prepare Component Accessibility Checklist',
    description:
      'Verify ARIA labels, contrast ratios, and screen-reader announcements for forms, dropdowns, and toast alerts.',
    assignedTo: 'emp09',
    priority: TASK_PRIORITY.MEDIUM,
    dueDate: getTodayInputValue(5),
    status: TASK_STATUS.IN_PROGRESS,
    createdOffset: 5,
    updatedOffset: 1,
  },
  {
    id: 'TF-110',
    title: 'Design Team Performance Summary Card',
    description:
      'Refine metric spacing, progress indicators, and empty-state messaging for the manager directory overview.',
    assignedTo: 'emp10',
    priority: TASK_PRIORITY.LOW,
    dueDate: getTodayInputValue(7),
    status: TASK_STATUS.COMPLETED,
    createdOffset: 7,
    updatedOffset: 2,
  },
  {
    id: 'TF-111',
    title: 'Validate Role-Based Route Guards',
    description:
      'Double-check redirects when unauthenticated users or employees attempt to visit manager-only routes.',
    assignedTo: 'emp01',
    priority: TASK_PRIORITY.MEDIUM,
    dueDate: getTodayInputValue(5),
    status: TASK_STATUS.PENDING,
    createdOffset: 2,
    updatedOffset: 1,
  },
  {
    id: 'TF-112',
    title: 'Polish Task Filter Toolbar Alignment',
    description:
      'Ensure search, status, priority, and employee dropdown controls wrap smoothly on tablet and mobile screens.',
    assignedTo: 'emp02',
    priority: TASK_PRIORITY.LOW,
    dueDate: getTodayInputValue(9),
    status: TASK_STATUS.COMPLETED,
    createdOffset: 6,
    updatedOffset: 2,
  },
  {
    id: 'TF-113',
    title: 'Review Employee Card Hover Transitions',
    description:
      'Tune card elevation shadows and border highlights for consistent smoothness across Chrome, Edge, and Safari.',
    assignedTo: 'emp11',
    priority: TASK_PRIORITY.LOW,
    dueDate: getTodayInputValue(11),
    status: TASK_STATUS.IN_PROGRESS,
    createdOffset: 3,
    updatedOffset: 1,
  },
  {
    id: 'TF-114',
    title: 'Draft Sprint Retrospective Summary',
    description:
      'Highlight completed deliverables, remaining bottlenecks, and upcoming goals for the next planning meeting.',
    assignedTo: 'emp12',
    priority: TASK_PRIORITY.HIGH,
    dueDate: getTodayInputValue(2),
    status: TASK_STATUS.PENDING,
    createdOffset: 2,
    updatedOffset: 1,
  },
  {
    id: 'TF-115',
    title: 'Verify Due Date Sorting Edge Cases',
    description:
      'Test ascending and descending sorting with overdue tasks, today deadlines, and future milestones.',
    assignedTo: 'emp13',
    priority: TASK_PRIORITY.MEDIUM,
    dueDate: getTodayInputValue(4),
    status: TASK_STATUS.COMPLETED,
    createdOffset: 8,
    updatedOffset: 3,
  },
];

export const SEED_TASKS = RAW_SEED_TASKS.map(({ createdOffset, updatedOffset, ...task }) => ({
  ...task,
  assignedToName: findEmployeeName(task.assignedTo),
  createdAt: new Date(Date.now() - 86400000 * createdOffset).toISOString(),
  updatedAt: new Date(Date.now() - 86400000 * updatedOffset).toISOString(),
}));
