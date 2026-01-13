import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { STORAGE_KEYS } from '../mock/mockData';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Users, 
  Plus,
  Settings,
  Calendar,
  BarChart3,
  CheckSquare
} from 'lucide-react';

const Sidebar = ({ projects, selectedProject, onSelectProject, onProjectsChange }) => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const handleCreateProject = () => {
    if (!newProjectName.trim()) return;

    const colors = ['#8b5cf6', '#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#ef4444'];
    const newProject = {
      id: `proj${Date.now()}`,
      name: newProjectName,
      description: newProjectDesc,
      color: colors[Math.floor(Math.random() * colors.length)],
      members: [currentUser.id],
      createdBy: currentUser.id,
      createdAt: new Date().toISOString()
    };

    const updatedProjects = [...projects, newProject];
    onProjectsChange(updatedProjects);
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(updatedProjects));
    
    setShowNewProjectDialog(false);
    setNewProjectName('');
    setNewProjectDesc('');
    onSelectProject(newProject);
  };

  return (
    <>
      <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200 shadow-sm">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-6">
            {/* Navigation */}
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Navigation</h3>
              <Button 
                variant="ghost" 
                className={`w-full justify-start transition-colors ${
                  location.pathname === '/dashboard' ? 'bg-purple-50 text-purple-700' : 'hover:bg-purple-50'
                }`}
                onClick={() => navigate('/dashboard')}
              >
                <LayoutDashboard className="w-4 h-4 mr-3" />
                Dashboard
              </Button>
              <Button 
                variant="ghost" 
                className={`w-full justify-start transition-colors ${
                  location.pathname === '/my-tasks' ? 'bg-purple-50 text-purple-700' : 'hover:bg-purple-50'
                }`}
                onClick={() => navigate('/my-tasks')}
              >
                <CheckSquare className="w-4 h-4 mr-3" />
                My Tasks
              </Button>
              <Button variant="ghost" className="w-full justify-start hover:bg-purple-50 transition-colors">
                <Calendar className="w-4 h-4 mr-3" />
                Calendar
              </Button>
              <Button variant="ghost" className="w-full justify-start hover:bg-purple-50 transition-colors">
                <BarChart3 className="w-4 h-4 mr-3" />
                Reports
              </Button>
              <Button variant="ghost" className="w-full justify-start hover:bg-purple-50 transition-colors">
                <Users className="w-4 h-4 mr-3" />
                Team
              </Button>
            </div>

            {/* Projects */}
            <div className="space-y-1">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Projects</h3>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 hover:bg-purple-50 transition-colors"
                  onClick={() => setShowNewProjectDialog(true)}
                >
                  <Plus className="w-4 h-4 text-purple-600" />
                </Button>
              </div>
              
              {projects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => onSelectProject(project)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                    selectedProject?.id === project.id
                      ? 'bg-purple-50 text-purple-700 font-medium shadow-sm'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div 
                    className="w-3 h-3 rounded-full flex-shrink-0" 
                    style={{ backgroundColor: project.color }}
                  />
                  <span className="truncate flex-1 text-left">{project.name}</span>
                </button>
              ))}
            </div>

            {/* Settings */}
            <div className="pt-4 border-t border-gray-200">
              <Button variant="ghost" className="w-full justify-start hover:bg-gray-50 transition-colors">
                <Settings className="w-4 h-4 mr-3" />
                Settings
              </Button>
            </div>
          </div>
        </ScrollArea>
      </aside>

      {/* New Project Dialog */}
      <Dialog open={showNewProjectDialog} onOpenChange={setShowNewProjectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              Add a new project to organize your tasks
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="projectName">Project Name</Label>
              <Input
                id="projectName"
                placeholder="e.g., Website Redesign"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="projectDesc">Description (Optional)</Label>
              <Input
                id="projectDesc"
                placeholder="Brief description of the project"
                value={newProjectDesc}
                onChange={(e) => setNewProjectDesc(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewProjectDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateProject} disabled={!newProjectName.trim()}>
              Create Project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Sidebar;