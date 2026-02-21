import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { io } from 'socket.io-client';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [activeTab, setActiveTab] = useState('browse');

  useEffect(() => {
    fetchProjects();
    fetchMyApplications();
    
    // Setup Socket.IO for real-time updates
    const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');
    
    socket.on('connect', () => {
      console.log('Connected to Socket.IO');
      socket.emit('join', { userId: user?.id, role: 'company' });
      socket.emit('subscribeToProjects');
    });

    socket.on('newProject', (project) => {
      setNotification(`New project posted: ${project.title}`);
      fetchProjects();
      setTimeout(() => setNotification(null), 5000);
    });

    socket.on('applicationStatusUpdate', (data) => {
      setNotification(`Application ${data.status} for "${data.projectTitle}"`);
      fetchMyApplications();
      setTimeout(() => setNotification(null), 5000);
    });

    return () => socket.disconnect();
  }, [user]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await api.get('/projects?status=open');
      setProjects(response.data.projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const response = await api.get('/applications/my-applications');
      setMyApplications(response.data.applications);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusColor = (status) => {
    const colors = {
      open: '#10b981',
      pending: '#f59e0b',
      accepted: '#10b981',
      rejected: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const handleStartChat = async (app) => {
    try {
      // Check if conversation already exists
      const convResponse = await api.get('/messages/conversations');
      const existingConv = convResponse.data.conversations.find(
        conv => conv.project._id === app.project._id
      );
      
      if (existingConv) {
        navigate(`/messages/${existingConv._id}`);
      } else {
        alert('Conversation not yet available. The client will create it when they accept your application.');
      }
    } catch (error) {
      console.error('Error starting chat:', error);
      alert('Failed to start chat. Please try again.');
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />

      {notification && (
        <div className="notification-banner">
          🔔 {notification}
        </div>
      )}

      <div className="dashboard-content">
        <div className="tabs-container">
          <button 
            className={`tab-btn ${activeTab === 'browse' ? 'active' : ''}`} 
            onClick={() => setActiveTab('browse')}
          >
            Browse Projects
          </button>
          <button 
            className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`} 
            onClick={() => setActiveTab('applications')}
          >
            My Applications
          </button>
        </div>

        {activeTab === 'browse' && (
          <>
            <div className="dashboard-header">
              <h1>Browse Projects</h1>
              <p style={{ color: '#6b7280' }}>{projects.length} projects available</p>
            </div>

            {loading ? (
              <div className="loading">Loading projects...</div>
            ) : projects.length === 0 ? (
              <div className="empty-state">
                <p>No projects available at the moment.</p>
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
                      <button 
                        className="btn-view" 
                        onClick={() => navigate(`/project/${project._id}`)}
                      >
                        View & Apply →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'applications' && (
          <>
            <div className="dashboard-header">
              <h1>My Applications</h1>
              <p style={{ color: '#6b7280' }}>{myApplications.length} applications submitted</p>
            </div>

            {myApplications.length === 0 ? (
              <div className="empty-state">
                <p>You haven't applied to any projects yet.</p>
                <button className="btn-primary" onClick={() => setActiveTab('browse')}>
                  Browse Projects
                </button>
              </div>
            ) : (
              <div className="projects-grid">
                {myApplications.map((app) => (
                  <div key={app._id} className="project-card">
                    <div className="project-header">
                      <h3>{app.project.title}</h3>
                      <span className="status-badge" style={{ backgroundColor: getStatusColor(app.status) }}>
                        {app.status}
                      </span>
                    </div>
                    
                    <p className="project-description">{app.project.description.substring(0, 150)}...</p>
                    
                    <div className="project-meta">
                      <div className="meta-item">
                        <strong>Your Quotation:</strong> ${app.quotation}
                      </div>
                      <div className="meta-item">
                        <strong>Project Budget:</strong> ${app.project.budget}
                      </div>
                    </div>

                    <div className="project-footer">
                      <span className="project-date">Applied {new Date(app.createdAt).toLocaleDateString()}</span>
                      {app.status === 'accepted' && (
                        <button 
                          className="btn-primary" 
                          style={{ padding: '8px 16px', fontSize: '14px' }}
                          onClick={() => handleStartChat(app)}
                        >
                          💬 Chat with Client
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
