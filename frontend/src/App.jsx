import { useState, useEffect } from 'react';
import { LayoutDashboard, Settings, Phone, Users } from 'lucide-react';
import axios from 'axios';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Dashboard from './components/Dashboard';
import Agents from './components/Agents';
import CallLogs from './components/CallLogs';
import Integrations from './components/Integrations';

const API_BASE_URL = 'http://localhost:8000/api';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Lifted State
  const [assistants, setAssistants] = useState([]);
  const [calls, setCalls] = useState([]);
  const [isCalling, setIsCalling] = useState(false);
  const [callError, setCallError] = useState('');

  // Fetch assistants on mount
  useEffect(() => {
    fetchAssistants();
  }, []);

  // Poll for call status
  useEffect(() => {
    const interval = setInterval(() => {
      calls.forEach(call => {
        if (call.status !== 'ended-completed' && call.status !== 'ended-button-pressed' && call.status !== 'ended-with-error' && call.status !== 'completed' && call.status !== 'failed' && call.status !== 'ended') {
          updateCallStatus(call.id);
        }
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [calls]);

  const fetchAssistants = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/assistants`);
      setAssistants(response.data);
    } catch (err) {
      console.error("Failed to fetch assistants", err);
    }
  };

  const initiateCall = async (assistantId, phoneNumber) => {
    setCallError('');
    setIsCalling(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/initiate-call`, {
        customer_number: phoneNumber,
        assistant_id: assistantId
      });

      const newCall = {
        id: response.data.id,
        customer_number: phoneNumber,
        status: response.data.status || 'queued',
        cost: 0,
        endedReason: '-',
        transcript: '',
        recordingUrl: '',
        duration: 0
      };

      setCalls(prev => [newCall, ...prev]);
      // Optional: switch to call logs or just show success
      // setActiveTab('call-logs'); 
    } catch (err) {
      console.error(err);
      setCallError(err.response?.data?.detail || "Failed to initiate call.");
    } finally {
      setIsCalling(false);
    }
  };

  const updateCallStatus = async (callId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/call/${callId}`);
      const data = response.data;

      setCalls(prev => prev.map(call =>
        call.id === callId ? {
          ...call,
          status: data.status,
          cost: data.cost,
          endedReason: data.endedReason || '-',
          transcript: data.transcript || data.artifact?.transcript || '',
          recordingUrl: data.recordingUrl || data.artifact?.recordingUrl || '',
          duration: (data.endedAt && data.startedAt)
            ? (new Date(data.endedAt) - new Date(data.startedAt)) / 1000
            : 0
        } : call
      ));
    } catch (err) {
      console.error(`Failed to update status for ${callId}`, err);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard calls={calls} />;
      case 'agents':
        return <Agents
          assistants={assistants}
          initiateCall={initiateCall}
          isCalling={isCalling}
          callError={callError}
        />;
      case 'call-logs':
        return <CallLogs calls={calls} />;
      case 'integrations':
        return <Integrations />;
      default:
        return <Dashboard calls={calls} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-200 bg-white">
        <div className="flex h-16 items-center border-b border-gray-200 px-6">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <div className="h-6 w-6 rounded-full bg-gray-900" />
            Olive
          </div>
        </div>

        <nav className="p-4 space-y-1">
          <NavItem
            icon={LayoutDashboard}
            label="Dashboard"
            isActive={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
          />
          <NavItem
            icon={Users}
            label="Agents"
            isActive={activeTab === 'agents'}
            onClick={() => setActiveTab('agents')}
          />
          <NavItem
            icon={Phone}
            label="Call Logs"
            isActive={activeTab === 'call-logs'}
            onClick={() => setActiveTab('call-logs')}
          />
          <NavItem
            icon={Settings}
            label="Integrations"
            isActive={activeTab === 'integrations'}
            onClick={() => setActiveTab('integrations')}
          />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-5xl">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        isActive
          ? "bg-gray-100 text-gray-900"
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

export default App;
