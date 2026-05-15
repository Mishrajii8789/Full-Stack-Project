import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllFoundItems } from '../../Services/FoundItemService';
import { getAllLostItems } from '../../Services/LostItemService';
import { getAllMatchedItems } from '../../Services/MatchItemService';
import { getAllStudents } from '../../Services/LoginService';
import './AdminDashboard.css';
import {
  FaUsers,
  FaSearch,
  FaMapMarkerAlt,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaArrowLeft,
  FaDownload
} from 'react-icons/fa';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalLost: 0,
    totalFound: 0,
    totalMatched: 0,
    totalStudents: 0,
    recentItems: [],
    categoryStats: [],
    locationStats: [],
    trendData: [],
    statusBreakdown: []
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Initialize with empty arrays to prevent errors
      let lostItems = [];
      let foundItems = [];
      let matchedItems = [];
      let students = [];
      
      // Fetch data with individual error handling
      try {
        const lostRes = await getAllLostItems();
        lostItems = lostRes.data || [];
        console.log('Lost items loaded:', lostItems.length);
      } catch (error) {
        console.error('Failed to load lost items:', error);
      }
      
      try {
        const foundRes = await getAllFoundItems();
        foundItems = foundRes.data || [];
        console.log('Found items loaded:', foundItems.length);
      } catch (error) {
        console.error('Failed to load found items:', error);
      }
      
      try {
        const matchedRes = await getAllMatchedItems();
        matchedItems = matchedRes.data || [];
        console.log('Matched items loaded:', matchedItems.length);
      } catch (error) {
        console.error('Failed to load matched items:', error);
      }
      
      try {
        const studentsRes = await getAllStudents();
        students = studentsRes.data || [];
        console.log('Students loaded:', students.length);
      } catch (error) {
        console.error('Failed to load students:', error);
      }

      // Calculate category statistics
      const categoryMap = {};
      [...lostItems, ...foundItems].forEach(item => {
        const category = item.category || 'Other';
        categoryMap[category] = (categoryMap[category] || 0) + 1;
      });
      const categoryStats = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

      // Calculate location statistics (hotspots)
      const locationMap = {};
      [...lostItems, ...foundItems].forEach(item => {
        const location = item.location || 'Unknown';
        locationMap[location] = (locationMap[location] || 0) + 1;
      });
      const locationStats = Object.entries(locationMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);

      // Calculate trend data (last 7 days)
      const trendData = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const lostCount = lostItems.filter(item => item.lostDate === dateStr).length;
        const foundCount = foundItems.filter(item => item.foundDate === dateStr).length;
        
        trendData.push({
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          lost: lostCount,
          found: foundCount
        });
      }

      // Status breakdown
      const resolvedItems = [...lostItems.filter(item => item.status), ...foundItems.filter(item => item.status)];
      const pendingItems = [...lostItems.filter(item => !item.status), ...foundItems.filter(item => !item.status)];
      
      const statusBreakdown = [
        { name: 'Resolved', value: resolvedItems.length, color: '#10B981' },
        { name: 'Pending', value: pendingItems.length, color: '#F59E0B' },
        { name: 'Matched', value: matchedItems.length, color: '#3B82F6' }
      ];

      // Recent items (last 10)
      const allItems = [...lostItems, ...foundItems]
        .sort((a, b) => new Date(b.lostDate || b.foundDate) - new Date(a.lostDate || a.foundDate))
        .slice(0, 10);

      setDashboardData({
        totalLost: lostItems.length,
        totalFound: foundItems.length,
        totalMatched: matchedItems.length,
        totalStudents: students.length,
        recentItems: allItems,
        categoryStats,
        locationStats,
        trendData,
        statusBreakdown
      });
      
      console.log('Dashboard data loaded successfully');
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Set default empty data to prevent crashes
      setDashboardData({
        totalLost: 0,
        totalFound: 0,
        totalMatched: 0,
        totalStudents: 0,
        recentItems: [],
        categoryStats: [],
        locationStats: [],
        trendData: [],
        statusBreakdown: []
      });
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    const data = {
      summary: {
        totalLost: dashboardData.totalLost,
        totalFound: dashboardData.totalFound,
        totalMatched: dashboardData.totalMatched,
        totalStudents: dashboardData.totalStudents
      },
      categoryBreakdown: dashboardData.categoryStats,
      locationHotspots: dashboardData.locationStats,
      generatedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campus-lost-found-report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading Dashboard Analytics...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <button className="back-btn" onClick={() => navigate('/AdminMenu')}>
            <FaArrowLeft /> Back to Menu
          </button>
          <div className="header-title">
            <h1>Campus Lost & Found Analytics</h1>
            <p>Comprehensive insights and management dashboard</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="export-btn" onClick={exportData}>
            <FaDownload /> Export Report
          </button>
          <button className="refresh-btn" onClick={loadDashboardData}>
            <FaClock /> Refresh Data
          </button>
        </div>
      </header>

      {/* Key Metrics */}
      <section className="metrics-grid">
        <div className="metric-card lost">
          <div className="metric-icon">
            <FaExclamationTriangle />
          </div>
          <div className="metric-content">
            <h3>{dashboardData.totalLost}</h3>
            <p>Lost Items</p>
            <span className="metric-trend">Total reported</span>
          </div>
        </div>
        
        <div className="metric-card found">
          <div className="metric-icon">
            <FaSearch />
          </div>
          <div className="metric-content">
            <h3>{dashboardData.totalFound}</h3>
            <p>Found Items</p>
            <span className="metric-trend">Available to claim</span>
          </div>
        </div>
        
        <div className="metric-card matched">
          <div className="metric-icon">
            <FaCheckCircle />
          </div>
          <div className="metric-content">
            <h3>{dashboardData.totalMatched}</h3>
            <p>Successful Matches</p>
            <span className="metric-trend">Items reunited</span>
          </div>
        </div>
        
        <div className="metric-card students">
          <div className="metric-icon">
            <FaUsers />
          </div>
          <div className="metric-content">
            <h3>{dashboardData.totalStudents}</h3>
            <p>Registered Users</p>
            <span className="metric-trend">Active students</span>
          </div>
        </div>
      </section>

      {/* Simple Charts Section */}
      <section className="charts-section">
        <div className="chart-row">
          {/* Category Analysis */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>Category Breakdown</h3>
              <p>Most commonly lost/found items</p>
            </div>
            <div className="simple-chart">
              {dashboardData.categoryStats.length > 0 ? (
                dashboardData.categoryStats.map((item, index) => (
                  <div key={index} className="chart-bar">
                    <div className="bar-label">{item.name}</div>
                    <div className="bar-container">
                      <div 
                        className="bar-fill" 
                        style={{ 
                          width: `${(item.value / Math.max(...dashboardData.categoryStats.map(i => i.value))) * 100}%`,
                          backgroundColor: `hsl(${index * 45}, 70%, 50%)`
                        }}
                      ></div>
                      <span className="bar-value">{item.value}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: '#6b7280', padding: '20px' }}>
                  No category data available
                </div>
              )}
            </div>
          </div>

          {/* Location Hotspots */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>Campus Hotspots</h3>
              <p>Top locations for lost/found items</p>
            </div>
            <div className="simple-chart">
              {dashboardData.locationStats.length > 0 ? (
                dashboardData.locationStats.slice(0, 8).map((item, index) => (
                  <div key={index} className="chart-bar">
                    <div className="bar-label">{item.name}</div>
                    <div className="bar-container">
                      <div 
                        className="bar-fill" 
                        style={{ 
                          width: `${(item.value / Math.max(...dashboardData.locationStats.map(i => i.value))) * 100}%`,
                          backgroundColor: `hsl(${200 + index * 20}, 70%, 50%)`
                        }}
                      ></div>
                      <span className="bar-value">{item.value}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: '#6b7280', padding: '20px' }}>
                  No location data available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status Overview */}
        <div className="status-overview">
          <h3>Status Distribution</h3>
          <div className="status-cards">
            {dashboardData.statusBreakdown.map((status, index) => (
              <div key={index} className="status-card" style={{ borderColor: status.color }}>
                <div className="status-number" style={{ color: status.color }}>{status.value}</div>
                <div className="status-label">{status.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="recent-activity">
        <div className="section-header">
          <h3>Recent Activity</h3>
          <p>Latest lost and found items</p>
        </div>
        <div className="activity-list">
          {dashboardData.recentItems.map((item, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon">
                {item.lostItemId ? <FaExclamationTriangle className="lost-icon" /> : <FaSearch className="found-icon" />}
              </div>
              <div className="activity-content">
                <h4>{item.lostItemName || item.foundItemName}</h4>
                <p>
                  <FaMapMarkerAlt /> {item.location} • 
                  <FaClock /> {item.lostDate || item.foundDate} • 
                  By {item.username}
                </p>
              </div>
              <div className="activity-status">
                <span className={`status-badge ${item.status ? 'resolved' : 'pending'}`}>
                  {item.status ? 'Resolved' : 'Pending'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;