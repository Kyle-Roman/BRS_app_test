import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { ScrollArea } from '../components/ui/scroll-area';
import { 
  Play, 
  Pause, 
  Calendar, 
  Clock,
  Tag,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { STORAGE_KEYS } from '../mock/mockData';
import TaskDetailModal from '../components/TaskDetailModal';

const PRIORITY_COLORS = {
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-green-100 text-green-700 border-green-200'
};

const STATUS_LABELS = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'review': 'Review',
  'done': 'Done'
};

const MyTasksPage = () => {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [timeTracking, setTimeTracking] = useState({});
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskDetail, setShowTaskDetail] = useState(false);

  useEffect(() => {
    loadData();
    loadTimeTracking();
    
    // Update timer every second
    const interval = setInterval(() => {
      if (activeTaskId) {
        setTimeTracking(prev => ({ ...prev }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTaskId]);

  const loadData = () => {
    const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const myTasks = allTasks.filter(task => task.assignedTo === currentUser.id);
    setTasks(myTasks);

    const allUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    setUsers(allUsers);

    const allProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
    setProjects(allProjects);
  };

  const loadTimeTracking = () => {
    const tracking = JSON.parse(localStorage.getItem('time_tracking') || '{}');
    setTimeTracking(tracking);
    
    // Find if there's an active task
    const activeTask = Object.entries(tracking).find(([_, data]) => data.isActive);
    if (activeTask) {
      setActiveTaskId(activeTask[0]);
    }
  };

  const startTask = (taskId) => {
    // Stop any currently active task
    if (activeTaskId && activeTaskId !== taskId) {
      stopTask(activeTaskId);
    }

    const now = new Date().toISOString();
    const updatedTracking = {
      ...timeTracking,
      [taskId]: {
        ...timeTracking[taskId],
        isActive: true,
        startTime: now,
        sessions: [
          ...(timeTracking[taskId]?.sessions || []),
          { start: now, end: null }
        ]
      }
    };

    setTimeTracking(updatedTracking);
    setActiveTaskId(taskId);
    localStorage.setItem('time_tracking', JSON.stringify(updatedTracking));
  };

  const stopTask = (taskId) => {
    const now = new Date().toISOString();
    const tracking = timeTracking[taskId];
    
    if (!tracking || !tracking.isActive) return;

    // Update the last session
    const sessions = [...(tracking.sessions || [])];
    const lastSession = sessions[sessions.length - 1];
    if (lastSession && !lastSession.end) {
      lastSession.end = now;
    }

    // Calculate total time
    const totalSeconds = calculateTotalTime(sessions);
    const timeStr = formatTimeSpent(totalSeconds);

    const updatedTracking = {
      ...timeTracking,
      [taskId]: {
        ...tracking,
        isActive: false,
        startTime: null,
        sessions,
        totalSeconds
      }
    };

    setTimeTracking(updatedTracking);
    setActiveTaskId(null);
    localStorage.setItem('time_tracking', JSON.stringify(updatedTracking));

    // Add comment with time spent
    addTimeComment(taskId, timeStr);
  };

  const addTimeComment = (taskId, timeStr) => {
    const allComments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || '[]');
    
    const comment = {
      id: `comment${Date.now()}`,
      taskId,
      userId: currentUser.id,
      content: `⏱️ Time tracked: ${timeStr}`,
      createdAt: new Date().toISOString()
    };

    allComments.push(comment);
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(allComments));
  };

  const calculateTotalTime = (sessions) => {
    return sessions.reduce((total, session) => {
      if (!session.end) {
        return total + (new Date() - new Date(session.start)) / 1000;
      }
      return total + (new Date(session.end) - new Date(session.start)) / 1000;
    }, 0);
  };

  const formatTimeSpent = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const getCurrentTaskTime = (taskId) => {
    const tracking = timeTracking[taskId];
    if (!tracking?.sessions) return 0;
    return calculateTotalTime(tracking.sessions);
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setShowTaskDetail(true);
  };

  const handleTaskUpdated = (updatedTask) => {
    const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const index = allTasks.findIndex(t => t.id === updatedTask.id);
    if (index !== -1) {
      allTasks[index] = updatedTask;
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks));
      loadData();
    }
  };

  const handleTaskDeleted = (taskId) => {
    const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const filtered = allTasks.filter(t => t.id !== taskId);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(filtered));
    loadData();
    setShowTaskDetail(false);
  };

  const groupTasksByStatus = () => {
    const grouped = {
      'todo': [],
      'in-progress': [],
      'review': [],
      'done': []
    };

    tasks.forEach(task => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    });

    return grouped;
  };

  const groupedTasks = groupTasksByStatus();

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Tasks</h1>
        <p className="text-gray-600">Tasks assigned to you with time tracking</p>
        
        {activeTaskId && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-blue-700">Task in progress</span>
            <span className="text-sm text-blue-600 font-mono">
              {formatTimeSpent(getCurrentTaskTime(activeTaskId))}
            </span>
          </div>
        )}
      </div>

      {/* Task Groups */}
      <div className="space-y-6">
        {Object.entries(groupedTasks).map(([status, statusTasks]) => (
          <div key={status}>
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xl font-semibold text-gray-700">{STATUS_LABELS[status]}</h2>
              <Badge variant="outline" className="text-xs">{statusTasks.length}</Badge>
            </div>

            {statusTasks.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center text-gray-400">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No tasks in this status</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {statusTasks.map(task => {
                  const project = projects.find(p => p.id === task.projectId);
                  const isActive = activeTaskId === task.id;
                  const timeSpent = getCurrentTaskTime(task.id);

                  return (
                    <Card 
                      key={task.id} 
                      className={`hover:shadow-lg transition-all duration-200 cursor-pointer ${
                        isActive ? 'border-blue-500 border-2 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1" onClick={() => handleTaskClick(task)}>
                            {task.priority && (
                              <Badge className={`${PRIORITY_COLORS[task.priority]} mb-2 text-xs`}>
                                {task.priority.toUpperCase()}
                              </Badge>
                            )}
                            <h3 className="font-semibold text-gray-800 line-clamp-2 mb-1">
                              {task.title}
                            </h3>
                            {project && (
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <div 
                                  className="w-2 h-2 rounded-full" 
                                  style={{ backgroundColor: project.color }}
                                />
                                <span>{project.name}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-3">
                        <div onClick={() => handleTaskClick(task)}>
                          {task.description && (
                            <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                              {task.description}
                            </p>
                          )}

                          {/* Tags */}
                          {task.tags && task.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-2">
                              {task.tags.map((tag, idx) => (
                                <span key={idx} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Due Date */}
                          {task.dueDate && (
                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                              <Calendar className="w-3 h-3" />
                              <span>{format(new Date(task.dueDate), 'MMM dd, yyyy')}</span>
                            </div>
                          )}

                          {/* Time Spent */}
                          {timeSpent > 0 && (
                            <div className="flex items-center gap-2 text-xs text-blue-600 font-medium">
                              <Clock className="w-3 h-3" />
                              <span>{formatTimeSpent(timeSpent)}</span>
                            </div>
                          )}
                        </div>

                        <Separator />

                        {/* Time Tracking Button */}
                        {status !== 'done' && (
                          <Button
                            onClick={() => isActive ? stopTask(task.id) : startTask(task.id)}
                            className={`w-full ${
                              isActive 
                                ? 'bg-red-500 hover:bg-red-600' 
                                : 'bg-green-500 hover:bg-green-600'
                            }`}
                            size="sm"
                          >
                            {isActive ? (
                              <>
                                <Pause className="w-4 h-4 mr-2" />
                                Stop Task
                                {timeSpent > 0 && (
                                  <span className="ml-2 font-mono text-xs">
                                    {formatTimeSpent(timeSpent)}
                                  </span>
                                )}
                              </>
                            ) : (
                              <>
                                <Play className="w-4 h-4 mr-2" />
                                Start Task
                              </>
                            )}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Task Detail Modal */}
      {showTaskDetail && selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          users={users}
          onClose={() => setShowTaskDetail(false)}
          onUpdate={handleTaskUpdated}
          onDelete={handleTaskDeleted}
        />
      )}
    </div>
  );
};

export default MyTasksPage;