// Mock data for Asana clone

export const mockUsers = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@asana.com',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
    color: '#FF5733'
  },
  {
    id: '2',
    name: 'John Doe',
    email: 'john@asana.com',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    color: '#3498db'
  },
  {
    id: '3',
    name: 'Jane Smith',
    email: 'jane@asana.com',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
    color: '#2ecc71'
  },
  {
    id: '4',
    name: 'Mike Johnson',
    email: 'mike@asana.com',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
    color: '#f39c12'
  }
];

export const mockProjects = [
  {
    id: 'proj1',
    name: 'Website Redesign',
    description: 'Redesign company website with modern UI',
    color: '#8b5cf6',
    members: ['1', '2', '3'],
    createdBy: '1',
    createdAt: '2025-01-01'
  },
  {
    id: 'proj2',
    name: 'Mobile App Development',
    description: 'Build iOS and Android mobile applications',
    color: '#3b82f6',
    members: ['1', '2', '4'],
    createdBy: '1',
    createdAt: '2025-01-05'
  },
  {
    id: 'proj3',
    name: 'Marketing Campaign',
    description: 'Q1 2025 Marketing Campaign Planning',
    color: '#ec4899',
    members: ['1', '3', '4'],
    createdBy: '1',
    createdAt: '2025-01-10'
  }
];

export const mockTasks = [
  {
    id: 'task1',
    title: 'Design homepage mockup',
    description: 'Create high-fidelity mockups for the new homepage',
    projectId: 'proj1',
    status: 'todo',
    assignedTo: '2',
    priority: 'high',
    dueDate: '2025-02-15',
    createdBy: '1',
    createdAt: '2025-01-20',
    tags: ['design', 'ui']
  },
  {
    id: 'task2',
    title: 'Setup development environment',
    description: 'Configure Docker and development tools',
    projectId: 'proj1',
    status: 'in-progress',
    assignedTo: '3',
    priority: 'medium',
    dueDate: '2025-02-10',
    createdBy: '1',
    createdAt: '2025-01-20',
    tags: ['development']
  },
  {
    id: 'task3',
    title: 'Write API documentation',
    description: 'Document all REST API endpoints',
    projectId: 'proj1',
    status: 'done',
    assignedTo: '2',
    priority: 'medium',
    dueDate: '2025-02-05',
    createdBy: '1',
    createdAt: '2025-01-18',
    tags: ['documentation']
  },
  {
    id: 'task4',
    title: 'Design app icon',
    description: 'Create app icons for iOS and Android',
    projectId: 'proj2',
    status: 'todo',
    assignedTo: '4',
    priority: 'high',
    dueDate: '2025-02-20',
    createdBy: '1',
    createdAt: '2025-01-22',
    tags: ['design', 'mobile']
  },
  {
    id: 'task5',
    title: 'Implement user authentication',
    description: 'Build login and registration functionality',
    projectId: 'proj2',
    status: 'in-progress',
    assignedTo: '2',
    priority: 'high',
    dueDate: '2025-02-12',
    createdBy: '1',
    createdAt: '2025-01-21',
    tags: ['development', 'security']
  },
  {
    id: 'task6',
    title: 'Create social media content',
    description: 'Design posts for Instagram and Twitter',
    projectId: 'proj3',
    status: 'todo',
    assignedTo: '3',
    priority: 'medium',
    dueDate: '2025-02-18',
    createdBy: '1',
    createdAt: '2025-01-23',
    tags: ['marketing', 'design']
  },
  {
    id: 'task7',
    title: 'Research competitor strategies',
    description: 'Analyze competitor marketing approaches',
    projectId: 'proj3',
    status: 'in-progress',
    assignedTo: '4',
    priority: 'low',
    dueDate: '2025-02-25',
    createdBy: '1',
    createdAt: '2025-01-19',
    tags: ['research', 'marketing']
  },
  {
    id: 'task8',
    title: 'Update project timeline',
    description: 'Review and update Gantt chart',
    projectId: 'proj1',
    status: 'review',
    assignedTo: '1',
    priority: 'low',
    dueDate: '2025-02-08',
    createdBy: '1',
    createdAt: '2025-01-20',
    tags: ['planning']
  }
];

export const mockComments = [
  {
    id: 'comment1',
    taskId: 'task1',
    userId: '1',
    content: 'Great progress on this! Can we add more whitespace?',
    createdAt: '2025-01-21T10:30:00Z'
  },
  {
    id: 'comment2',
    taskId: 'task1',
    userId: '2',
    content: 'Sure, I\'ll update the mockups by tomorrow.',
    createdAt: '2025-01-21T11:15:00Z'
  },
  {
    id: 'comment3',
    taskId: 'task2',
    userId: '3',
    content: 'Docker setup complete. Ready for testing.',
    createdAt: '2025-01-22T09:00:00Z'
  }
];

export const mockThemes = [
  {
    id: 'theme1',
    name: 'Default',
    isDefault: true,
    backgroundImage: '',
    backgroundColor: '#ffffff',
    primaryColor: '#8b5cf6',
    secondaryColor: '#6366f1',
    textColor: '#1f2937',
    fontFamily: 'Inter, system-ui, sans-serif',
    buttonStyle: 'solid',
    buttonImage: ''
  },
  {
    id: 'theme2',
    name: 'Ocean',
    isDefault: false,
    backgroundImage: '',
    backgroundColor: '#f0f9ff',
    primaryColor: '#0ea5e9',
    secondaryColor: '#06b6d4',
    textColor: '#0c4a6e',
    fontFamily: 'Inter, system-ui, sans-serif',
    buttonStyle: 'solid',
    buttonImage: ''
  }
];

// Local storage keys
export const STORAGE_KEYS = {
  CURRENT_USER: 'asana_current_user',
  PROJECTS: 'asana_projects',
  TASKS: 'asana_tasks',
  USERS: 'asana_users',
  COMMENTS: 'asana_comments',
  CURRENT_THEME: 'asana_current_theme',
  THEMES: 'asana_themes'
};

// Initialize localStorage with mock data
export const initializeMockData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(mockUsers));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROJECTS)) {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(mockProjects));
  }
  if (!localStorage.getItem(STORAGE_KEYS.TASKS)) {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(mockTasks));
  }
  if (!localStorage.getItem(STORAGE_KEYS.COMMENTS)) {
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(mockComments));
  }
  if (!localStorage.getItem(STORAGE_KEYS.THEMES)) {
    localStorage.setItem(STORAGE_KEYS.THEMES, JSON.stringify(mockThemes));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_THEME)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_THEME, JSON.stringify(mockThemes[0]));
  }
};