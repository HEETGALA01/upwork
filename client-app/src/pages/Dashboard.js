import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-projects');

  useEffect(() => {
    fetchMyProjects();
  }, []);

  const fetchMyProjects = async () => {
    try {
      setLoading(true);
      const response = await api.get('/projects/my-projects');
      setProjects(response.data.projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusColor = (status) => {
    const colors = {
      open: '#10b981',
      'in-progress': '#3b82f6',
      completed: '#8b5cf6',
      closed: '#6b7280'
    };
    return colors[status] || '#6b7280';
  };

  return (
    <div className="dashboard-container">
      <Navbar />

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>My Dashboard</h1>
          <button className="btn-primary" onClick={() => navigate('/post-project')}>
            + Post New Project
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dbeafe' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="stat-info">
              <h3>{projects.filter(p => p.status === 'completed').length}</h3>
              <p>Completed Jobs</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dcfce7' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981">
                <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2"/>
                <path d="M9 11l3 3L22 4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="stat-info">
              <h3>{projects.filter(p => p.status === 'in-progress').length}</h3>
              <p>Active Jobs</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b">
                <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                <polyline points="12 6 12 12 16 14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="stat-info">
              <h3>{projects.filter(p => p.status === 'open').length}</h3>
              <p>Open Projects</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fce7f3' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ec4899">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="stat-info">
              <h3>${projects.reduce((sum, p) => sum + (p.budget || 0), 0).toLocaleString()}</h3>
              <p>Total Budget</p>
            </div>
          </div>
        </div>

        <div className="projects-section">
          <h2>My Projects</h2>
          
          {loading ? (
            <div className="loading">Loading projects...</div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <p>You haven't posted any projects yet.</p>
              <button className="btn-primary" onClick={() => navigate('/post-project')}>
                Post Your First Project
              </button>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map((project) => (
                <div key={project._id} className="project-card" onClick={() => navigate(`/project/${project._id}`)}>
                  <div className="project-header">
                    <h3>{project.title}</h3>
                    <span className="status-badge" style={{ backgroundColor: getStatusColor(project.status) }}>
                      {project.status}
                    </span>
                  </div>
                  
                  <p className="project-description">{project.description.substring(0, 150)}...</p>
                  
                  <div className="project-meta">
                    <div className="meta-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <rect x="2" y="7" width="20" height="14" rx="2" strokeWidth="2"/>
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" strokeWidth="2"/>
                      </svg>
                      <span>{project.category}</span>
                    </div>
                    <div className="meta-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <line x1="12" y1="1" x2="12" y2="23" strokeWidth="2" strokeLinecap="round"/>
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>${project.budget} {project.budgetType}</span>
                    </div>
                    <div className="meta-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeWidth="2"/>
                        <circle cx="9" cy="7" r="4" strokeWidth="2"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" strokeWidth="2"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" strokeWidth="2"/>
                      </svg>
                      <span>{project.applicantsCount} applicants</span>
                    </div>
                  </div>

                  {project.skills && project.skills.length > 0 && (
                    <div className="project-skills">
                      {project.skills.slice(0, 3).map((skill, index) => (
                        <span key={index} className="skill-tag">{skill}</span>
                      ))}
                      {project.skills.length > 3 && <span className="skill-tag">+{project.skills.length - 3}</span>}
                    </div>
                  )}

                  <div className="project-footer">
                    <span className="project-date">Posted {new Date(project.createdAt).toLocaleDateString()}</span>
                    <button className="btn-view">View Details →</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
