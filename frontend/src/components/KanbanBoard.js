import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Plus, Filter } from 'lucide-react';
import TaskCard from './TaskCard';
import TaskDetailModal from './TaskDetailModal';
import CreateTaskModal from './CreateTaskModal';
import { STORAGE_KEYS } from '../mock/mockData';

const STATUSES = [
  { id: 'todo', label: 'To Do', color: '#94a3b8' },
  { id: 'in-progress', label: 'In Progress', color: '#3b82f6' },
  { id: 'review', label: 'Review', color: '#f59e0b' },
  { id: 'done', label: 'Done', color: '#10b981' }
];

const KanbanBoard = ({ project }) => {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskDetail, setShowTaskDetail] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [createTaskStatus, setCreateTaskStatus] = useState('todo');
  const [draggedTask, setDraggedTask] = useState(null);

  useEffect(() => {
    loadTasks();
    loadUsers();
  }, [project]);

  const loadTasks = () => {
    const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const projectTasks = allTasks.filter(task => task.projectId === project?.id);
    setTasks(projectTasks);
  };

  const loadUsers = () => {
    const allUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    setUsers(allUsers);
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setShowTaskDetail(true);
  };

  const handleCreateTask = (status) => {
    setCreateTaskStatus(status);
    setShowCreateTask(true);
  };

  const handleTaskCreated = (newTask) => {
    const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    allTasks.push(newTask);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks));
    loadTasks();
  };

  const handleTaskUpdated = (updatedTask) => {
    const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const index = allTasks.findIndex(t => t.id === updatedTask.id);
    if (index !== -1) {
      allTasks[index] = updatedTask;
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks));
      loadTasks();
    }
  };

  const handleTaskDeleted = (taskId) => {
    const allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    const filtered = allTasks.filter(t => t.id !== taskId);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(filtered));
    loadTasks();
    setShowTaskDetail(false);
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    if (draggedTask && draggedTask.status !== newStatus) {
      const updatedTask = { ...draggedTask, status: newStatus };
      handleTaskUpdated(updatedTask);
    }
    setDraggedTask(null);
  };

  if (!project) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Project Selected</h3>
          <p className="text-sm text-gray-500">Select a project from the sidebar to view tasks</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{project.name}</h1>
            {project.description && (
              <p className="text-sm text-gray-500 mt-1">{project.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="grid grid-cols-4 gap-4">
        {STATUSES.map((status) => {
          const statusTasks = tasks.filter(task => task.status === status.id);
          
          return (
            <div
              key={status.id}
              className="bg-gray-100 rounded-lg p-4 min-h-[600px] transition-all duration-200"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status.id)}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: status.color }}
                  />
                  <h3 className="font-semibold text-gray-700">{status.label}</h3>
                  <span className="text-xs text-gray-500 bg-white rounded-full px-2 py-0.5">
                    {statusTasks.length}
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 hover:bg-white transition-colors"
                  onClick={() => handleCreateTask(status.id)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Tasks */}
              <div className="space-y-3">
                {statusTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    users={users}
                    onClick={() => handleTaskClick(task)}
                    onDragStart={handleDragStart}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      {showTaskDetail && selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          users={users}
          onClose={() => setShowTaskDetail(false)}
          onUpdate={handleTaskUpdated}
          onDelete={handleTaskDeleted}
        />
      )}

      {showCreateTask && (
        <CreateTaskModal
          projectId={project.id}
          initialStatus={createTaskStatus}
          users={users}
          onClose={() => setShowCreateTask(false)}
          onCreate={handleTaskCreated}
        />
      )}
    </div>
  );
};

export default KanbanBoard;