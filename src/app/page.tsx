'use client';

import { useState, useEffect } from 'react';
import { Play, FileText, BarChart3, Upload, Settings, Wifi, WifiOff, RefreshCw, LogOut, User } from 'lucide-react';
import TestManager from '@/components/TestManager';
import Dashboard from '@/components/Dashboard';
import LoginPage from '@/components/LoginPage';
import LoadingScreen from '@/components/LoadingScreen';
import Toast from '@/components/Toast';
import { K6Test, K6TestExecution } from '@/types';
import { useSocket } from '@/utils/useSocket';
import { useToast } from '@/utils/useToast';
import { useAuth } from '@/utils/useAuth';

export default function Home() {
  // All hooks must be called before any conditional returns
  const { user, isAuthenticated, login, logout, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('tests');
  const [tests, setTests] = useState<K6Test[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { isConnected, executions, setExecutions } = useSocket();
  const { toasts, showSuccess, showError, removeToast } = useToast();

  useEffect(() => {
    // Only fetch data if authenticated
    if (isAuthenticated) {
      fetchTests();
      // Initial fetch of executions, then rely on real-time updates
      fetchExecutions();
    }
  }, [isAuthenticated]);

  const fetchTests = async () => {
    try {
      const response = await fetch('/api/tests');
      if (!response.ok) throw new Error('Failed to fetch tests');
      const data = await response.json();
      setTests(data);
    } catch (error) {
      console.error('Failed to fetch tests:', error);
      showError('Failed to fetch tests');
    }
  };

  const fetchExecutions = async () => {
    try {
      const response = await fetch('/api/executions');
      if (!response.ok) throw new Error('Failed to fetch executions');
      const data = await response.json();
      setExecutions(data);
    } catch (error) {
      console.error('Failed to fetch executions:', error);
      showError('Failed to fetch executions');
    }
  };

  const handleTestCreated = () => {
    fetchTests();
  };

  const handleTestExecuted = () => {
    // Real-time updates will handle this automatically
    // Also manually refresh to ensure we have the latest data
    setTimeout(() => {
      fetchExecutions();
    }, 1000);
  };
  
  const handleRefresh = async () => {
    if (isRefreshing) return; // Prevent multiple simultaneous refreshes
    
    setIsRefreshing(true);
    
    try {
      // Add a small delay to show the loading state
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Fetch both tests and executions concurrently
      await Promise.all([
        fetchTests(),
        fetchExecutions()
      ]);
      
      // Show success feedback briefly
      showSuccess('Data refreshed successfully');
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error) {
      console.error('Refresh failed:', error);
      showError('Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const tabs = [
    { id: 'tests', label: 'Tests', icon: FileText },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  ];

  // Show loading screen while checking authentication
  if (authLoading) {
    return <LoadingScreen message="Checking authentication..." />;
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage onLogin={login} />;
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="gradient-bg text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 mr-3" />
              <h1 className="text-3xl font-bold">K6 Report App</h1>
            </div>
            <div className="flex items-center space-x-4">
              {/* User Profile */}
              <div className="flex items-center space-x-2 bg-white/10 rounded-lg px-3 py-1">
                <User className="h-4 w-4" />
                <span className="text-sm font-medium">{user?.username}</span>
                {user?.role === 'demo' && (
                  <span className="text-xs bg-yellow-500 text-yellow-900 px-2 py-0.5 rounded-full font-semibold">
                    DEMO
                  </span>
                )}
              </div>
              
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={`
                  flex items-center px-3 py-1 text-sm rounded-md transition-all duration-200 ease-in-out
                  ${isRefreshing 
                    ? 'bg-white/10 text-white/70 cursor-not-allowed' 
                    : 'bg-white/20 hover:bg-white/30 text-white hover:text-white active:bg-white/40'
                  }
                  transform hover:scale-105 active:scale-95
                `}
              >
                <RefreshCw className={`h-4 w-4 mr-1 transition-transform duration-500 ${
                  isRefreshing ? 'animate-spin' : 'hover:rotate-180'
                }`} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </button>
              
              <div className="flex items-center text-sm opacity-90">
                {isConnected ? (
                  <>
                    <Wifi className="h-4 w-4 mr-1" />
                    Connected
                  </>
                ) : (
                  <>
                    <WifiOff className="h-4 w-4 mr-1" />
                    Disconnected
                  </>
                )}
              </div>
              
              <button
                onClick={logout}
                className="flex items-center px-3 py-1 text-sm bg-red-500/20 hover:bg-red-500/30 rounded-md transition-colors"
                title="Logout"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-3 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'tests' && (
          <TestManager
            tests={tests}
            executions={executions}
            onTestCreated={handleTestCreated}
            onTestExecuted={handleTestExecuted}
            isLoading={isRefreshing}
          />
        )}
        {activeTab === 'dashboard' && (
          <Dashboard executions={executions} />
        )}
      </main>

      {/* Toast Notifications */}
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}