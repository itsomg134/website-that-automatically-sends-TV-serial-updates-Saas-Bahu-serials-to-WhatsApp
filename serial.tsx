import React, { useState, useEffect } from 'react';
import { Send, Video, Bell, Settings, Users, PlayCircle, Clock } from 'lucide-react';

export default function SerialUpdateManager() {
  const [serials, setSerials] = useState([
    { id: 1, name: 'Anupamaa', channel: 'Star Plus', time: '10:00 PM', active: true },
    { id: 2, name: 'Yeh Rishta Kya Kehlata Hai', channel: 'Star Plus', time: '9:30 PM', active: true },
    { id: 3, name: 'Ghum Hai Kisikey Pyaar Meiin', channel: 'Star Plus', time: '8:00 PM', active: false },
  ]);
  
  const [subscribers, setSubscribers] = useState([
    { id: 1, name: 'Priya Sharma', phone: '+91 98765 43210', serials: ['Anupamaa'] },
    { id: 2, name: 'Meera Patel', phone: '+91 98765 43211', serials: ['Anupamaa', 'Yeh Rishta Kya Kehlata Hai'] },
  ]);

  const [updates, setUpdates] = useState([]);
  const [newUpdate, setNewUpdate] = useState({
    serialId: '',
    text: '',
    videoUrl: '',
    scheduleTime: ''
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [backgroundJobs, setBackgroundJobs] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      backgroundJobs.forEach(job => {
        if (job.status === 'scheduled' && new Date(job.scheduleTime) <= now) {
          processUpdate(job);
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [backgroundJobs]);

  const processUpdate = (job) => {
    setBackgroundJobs(prev => 
      prev.map(j => j.id === job.id ? { ...j, status: 'sending' } : j)
    );

    setTimeout(() => {
      setBackgroundJobs(prev => 
        prev.map(j => j.id === job.id ? { ...j, status: 'sent', sentAt: new Date() } : j)
      );
    }, 2000);
  };

  const scheduleUpdate = () => {
    if (!newUpdate.serialId || !newUpdate.text) {
      alert('Please fill serial name and update text');
      return;
    }

    const serial = serials.find(s => s.id === parseInt(newUpdate.serialId));
    const relevantSubscribers = subscribers.filter(sub => 
      sub.serials.includes(serial.name)
    );

    const job = {
      id: Date.now(),
      serialName: serial.name,
      text: newUpdate.text,
      videoUrl: newUpdate.videoUrl,
      scheduleTime: newUpdate.scheduleTime || new Date(),
      subscribers: relevantSubscribers.length,
      status: newUpdate.scheduleTime ? 'scheduled' : 'sending'
    };

    setBackgroundJobs(prev => [...prev, job]);
    
    if (!newUpdate.scheduleTime) {
      processUpdate(job);
    }

    setUpdates(prev => [{
      ...job,
      timestamp: new Date()
    }, ...prev]);

    setNewUpdate({ serialId: '', text: '', videoUrl: '', scheduleTime: '' });
  };

  const toggleSerial = (id) => {
    setSerials(prev => prev.map(s => 
      s.id === id ? { ...s, active: !s.active } : s
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Video className="w-8 h-8" />
            TV Serial WhatsApp Update Manager
          </h1>
          <p className="text-purple-100 mt-2">Automatic updates for Saas Bahu serials</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-md border-b">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8">
            {['dashboard', 'create', 'serials', 'subscribers'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 font-medium transition-colors border-b-2 ${
                  activeTab === tab 
                    ? 'border-purple-600 text-purple-600' 
                    : 'border-transparent text-gray-600 hover:text-purple-600'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Active Serials</p>
                    <p className="text-3xl font-bold text-purple-600">
                      {serials.filter(s => s.active).length}
                    </p>
                  </div>
                  <Video className="w-12 h-12 text-purple-200" />
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-pink-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Subscribers</p>
                    <p className="text-3xl font-bold text-pink-600">{subscribers.length}</p>
                  </div>
                  <Users className="w-12 h-12 text-pink-200" />
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Updates Sent</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {backgroundJobs.filter(j => j.status === 'sent').length}
                    </p>
                  </div>
                  <Send className="w-12 h-12 text-blue-200" />
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Scheduled</p>
                    <p className="text-3xl font-bold text-green-600">
                      {backgroundJobs.filter(j => j.status === 'scheduled').length}
                    </p>
                  </div>
                  <Clock className="w-12 h-12 text-green-200" />
                </div>
              </div>
            </div>

            {/* Background Jobs Status */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Bell className="w-6 h-6 text-purple-600" />
                Background Processing Status
              </h2>
              <div className="space-y-3">
                {backgroundJobs.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No background jobs running</p>
                ) : (
                  backgroundJobs.slice(0, 5).map(job => (
                    <div key={job.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{job.serialName}</p>
                        <p className="text-sm text-gray-600">{job.text.substring(0, 60)}...</p>
                        <p className="text-xs text-gray-500 mt-1">
                          To {job.subscribers} subscribers
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          job.status === 'sent' ? 'bg-green-100 text-green-800' :
                          job.status === 'sending' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {job.status === 'sent' ? '✓ Sent' :
                           job.status === 'sending' ? '⟳ Sending' :
                           '⏱ Scheduled'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Updates */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">Recent Updates</h2>
              <div className="space-y-3">
                {updates.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No updates sent yet</p>
                ) : (
                  updates.slice(0, 5).map(update => (
                    <div key={update.id} className="border-l-4 border-purple-400 pl-4 py-2">
                      <p className="font-medium text-gray-800">{update.serialName}</p>
                      <p className="text-sm text-gray-600 mt-1">{update.text}</p>
                      {update.videoUrl && (
                        <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                          <PlayCircle className="w-3 h-3" />
                          Video included
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(update.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Create Update Tab */}
        {activeTab === 'create' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6">Create New Update</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Serial
                </label>
                <select
                  value={newUpdate.serialId}
                  onChange={(e) => setNewUpdate({...newUpdate, serialId: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                >
                  <option value="">Choose a serial...</option>
                  {serials.filter(s => s.active).map(serial => (
                    <option key={serial.id} value={serial.id}>
                      {serial.name} - {serial.channel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Update Text Message
                </label>
                <textarea
                  value={newUpdate.text}
                  onChange={(e) => setNewUpdate({...newUpdate, text: e.target.value})}
                  rows={4}
                  placeholder="Enter today's episode update..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video URL (Optional)
                </label>
                <input
                  type="url"
                  value={newUpdate.videoUrl}
                  onChange={(e) => setNewUpdate({...newUpdate, videoUrl: e.target.value})}
                  placeholder="https://youtube.com/..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Schedule Time (Optional - leave blank to send now)
                </label>
                <input
                  type="datetime-local"
                  value={newUpdate.scheduleTime}
                  onChange={(e) => setNewUpdate({...newUpdate, scheduleTime: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                />
              </div>

              <button
                onClick={scheduleUpdate}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                {newUpdate.scheduleTime ? 'Schedule Update' : 'Send Now'}
              </button>
            </div>
          </div>
        )}

        {/* Serials Tab */}
        {activeTab === 'serials' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6">Manage TV Serials</h2>
            <div className="space-y-3">
              {serials.map(serial => (
                <div key={serial.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{serial.name}</h3>
                    <p className="text-sm text-gray-600">{serial.channel} • {serial.time}</p>
                  </div>
                  <button
                    onClick={() => toggleSerial(serial.id)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      serial.active 
                        ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {serial.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Subscribers Tab */}
        {activeTab === 'subscribers' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6">WhatsApp Subscribers</h2>
            <div className="space-y-3">
              {subscribers.map(sub => (
                <div key={sub.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{sub.name}</h3>
                    <p className="text-sm text-gray-600">{sub.phone}</p>
                    <div className="flex gap-2 mt-2">
                      {sub.serials.map((serial, idx) => (
                        <span key={idx} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                          {serial}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}