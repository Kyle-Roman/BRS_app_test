import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import KanbanBoard from '../components/KanbanBoard';
import MyTasksPage from './MyTasksPage';
import AdminThemeModal from '../components/AdminThemeModal';
import { STORAGE_KEYS } from '../mock/mockData';

const Dashboard = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [showThemeModal, setShowThemeModal] = useState(false);

  useEffect(() => {
    if (!loading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, loading, navigate]);

  useEffect(() => {
    // Load projects
    const storedProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
    setProjects(storedProjects);
    if (storedProjects.length > 0 && !selectedProject) {
      setSelectedProject(storedProjects[0]);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!currentUser) return null;

  const isMyTasksPage = location.pathname === '/my-tasks';

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onOpenThemeModal={() => setShowThemeModal(true)} />
      <div className="flex">
        <Sidebar 
          projects={projects}
          selectedProject={selectedProject}
          onSelectProject={setSelectedProject}
          onProjectsChange={setProjects}
        />
        <main className="flex-1 ml-64 mt-16 p-6">
          {isMyTasksPage ? (
            <MyTasksPage />
          ) : (
            <KanbanBoard 
              project={selectedProject} 
              onProjectChange={(updatedProject) => {
                setSelectedProject(updatedProject);
                const updatedProjects = projects.map(p => 
                  p.id === updatedProject.id ? updatedProject : p
                );
                setProjects(updatedProjects);
                localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(updatedProjects));
              }}
            />
          )}
        </main>
      </div>
      
      {showThemeModal && (
        <AdminThemeModal onClose={() => setShowThemeModal(false)} />
      )}
    </div>
  );
};

export default Dashboard;