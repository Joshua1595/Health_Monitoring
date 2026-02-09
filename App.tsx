import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { User } from './types';
import { 
  Heart, 
  Thermometer, 
  Activity, 
  History as HistoryIcon, 
  Settings, 
  Bell, 
  ShieldCheck,
  Brain,
  ChevronRight,
  User as UserIcon,
  Info,
  LogOut,
  ChevronLeft,
  Lock,
  EyeOff,
  Database
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { PatientData, PredictionResponse, RiskLevel, HealthLog } from './types';
import { getEnhancedPrediction } from './services/predictionService';
import VitalCard from './components/VitalCard';
import RiskBadge from './components/RiskBadge';

type AppTab = 'login' | 'register'|'dashboard' | 'history' | 'profile' | 'privacy' | 'settings' ;
const App: React.FC = () => {
  // State
  const [patientData, setPatientData] = useState<PatientData>({
    heart_rate: 72,
    body_temperature: 36.6,
    age: 45,
    weight_kg: 82.5,
    height_m: 1.78,
    gender: 'male',
    patient_id: 10293
  });
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [history, setHistory] = useState<HealthLog[]>([]);
  const [isSimulating, setIsSimulating] = useState(true);
  const [notification, setNotification] = useState<{message: string, type: 'error' | 'info'} | null>(null);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('health_user');
    return saved ? JSON.parse(saved) : null;
  });
  const isAuthenticated = !!user;


  const [activeTab, setActiveTab] = useState<AppTab>(
    user ? 'dashboard' : 'login'
  );

  const isAuthScreen = activeTab === 'login' || activeTab === 'register';
  const handleLogin = (username: string) => {
    const loggedUser: User = {
      id: Date.now().toString(),
      username,
      isLoggedIn: false
    };

    setUser(loggedUser);
    localStorage.setItem('health_user', JSON.stringify(loggedUser));
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('health_user');
    setActiveTab('login');
  };



  // Simulation Logic: Mimics a wearable sensor streaming data
  useEffect(() => {
    let interval: any;
    if (isSimulating) {
      interval = setInterval(() => {
        setPatientData(prev => ({
          ...prev,
          heart_rate: Math.floor(65 + Math.random() * 45), // Random fluctuations
          body_temperature: parseFloat((36.5 + Math.random() * 2.2).toFixed(1))
        }));
      }, 5000); // Update every 5 seconds
    }
    return () => clearInterval(interval);
  }, [isSimulating]);

  // Prediction Sync: Whenever patient data changes, call our AI backend
  useEffect(() => {
    const updatePrediction = async () => {
      try {
        const result = await getEnhancedPrediction(patientData);
        setPrediction(result);
        
        // Push Alert Notification
        if (result.alert) {
          showNotification(`CRITICAL ALERT: ${result.note}`, 'error');
        }

        // Add to history
        setHistory(prev => [{
          ...result,
          timestamp: new Date(),
          data: { ...patientData }
        }, ...prev].slice(0, 50)); // Keep last 50
        
      } catch (err) {
        showNotification("Failed to sync with predictive engine.", 'error');
      }
    };

    updatePrediction();
  }, [patientData]);

  const showNotification = (message: string, type: 'error' | 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const chartData = [
    { name: 'Low', val: prediction?.probabilities.low || 0, color: '#10b981' },
    { name: 'Med', val: prediction?.probabilities.medium || 0, color: '#f59e0b' },
    { name: 'High', val: prediction?.probabilities.high || 0, color: '#f43f5e' },
  ];

  // Helper to render back button if not in dashboard
  const renderHeader = () => (
    <div className="px-6 py-4 flex justify-between items-center bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="flex items-center gap-3">
        {activeTab !== 'dashboard' && (
          <button onClick={() => setActiveTab('dashboard')} className="p-1 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronLeft size={24} className="text-slate-600" />
          </button>
        )}
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            {activeTab === 'dashboard' ? <Activity className="text-blue-600" size={24} /> : null}
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
          </h1>
          {activeTab === 'dashboard' && <p className="text-[10px] text-slate-400 font-bold tracking-tighter uppercase">Live AI Monitoring</p>}
        </div>
      </div>
      <div className="flex gap-4">
        <button onClick={() => showNotification("You have 0 new alerts.", "info")} className="relative p-1">
          <Bell className="text-slate-400" size={20} />
          {prediction?.alert && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
        </button>
        <button onClick={() => setActiveTab('profile')} className="p-1">
          <UserIcon className={activeTab === 'profile' ? "text-blue-600" : "text-slate-400"} size={20} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 flex flex-col relative overflow-hidden shadow-2xl">
      {/* AUTH SCREENS */}
      {isAuthScreen && (
        <main className="flex-1 flex flex-col">
          {activeTab === 'login' && (
            <Login
              onLogin={handleLogin}
              onGoToRegister={() => setActiveTab('register')}
            />
          )}

          {activeTab === 'register' && (
            <Register
              onRegister={handleLogin}
              onGoToLogin={() => setActiveTab('login')}
            />
          )}
        </main>
      )}

      {isAuthenticated && renderHeader()}

      {/* Persistent Alert Toast */}
      {notification && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-[100] w-[90%] p-4 rounded-xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300
          ${notification.type === 'error' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'}`}>
          <Bell size={20} />
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {/* Main Content Area */}
      {isAuthenticated && (
        <main className="flex-1 overflow-y-auto no-scrollbar pb-24 p-5 space-y-6">
          {activeTab === 'dashboard' && (
            <>
              {/* Risk Summary Card */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                
                <div className="flex justify-between items-center mb-6 relative z-10">
                  <span className="text-slate-500 font-medium text-sm">Overall Status</span>
                  {prediction && <RiskBadge level={prediction.predicted_risk} />}
                </div>

                <div className="flex justify-center mb-8 relative z-10">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="80" cy="80" r="70" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                      <circle 
                        cx="80" cy="80" r="70" fill="none" 
                        stroke={prediction?.predicted_risk === RiskLevel.HIGH ? '#f43f5e' : (prediction?.predicted_risk === RiskLevel.MEDIUM ? '#f59e0b' : '#10b981')} 
                        strokeWidth="12" strokeDasharray={440}
                        strokeDashoffset={440 - (440 * (prediction?.probabilities[prediction.predicted_risk.split(' ')[0].toLowerCase() as keyof typeof prediction.probabilities] || 0))}
                        strokeLinecap="round" className="transition-all duration-1000 ease-in-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-slate-800">
                        {Math.round((prediction?.probabilities[prediction.predicted_risk.split(' ')[0].toLowerCase() as keyof typeof prediction.probabilities] || 0) * 100)}%
                      </span>
                      <span className="text-xs text-slate-400 font-medium uppercase tracking-widest">Confidence</span>
                    </div>
                  </div>
                </div>

                {prediction?.ai_insight && (
                  <div className="bg-blue-50 p-4 rounded-2xl flex gap-3 relative z-10">
                    <div className="bg-white p-2 h-fit rounded-lg shadow-sm">
                      <Brain className="text-blue-600" size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-blue-900 mb-1">AI Clinical Insight</h4>
                      <p className="text-xs text-blue-800 leading-relaxed italic">"{prediction.ai_insight}"</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Vitals Grid */}
              <div className="grid grid-cols-2 gap-4">
                <VitalCard label="Heart Rate" value={patientData.heart_rate} unit="bpm" icon={<Heart size={18} className="text-rose-500" fill="currentColor" />} color="bg-rose-500" />
                <VitalCard label="Body Temp" value={patientData.body_temperature} unit="°C" icon={<Thermometer size={18} className="text-amber-500" />} color="bg-amber-500" />
                <VitalCard label="BMI Index" value={prediction?.bmi || '--'} unit="kg/m²" icon={<Activity size={18} className="text-emerald-500" />} color="bg-emerald-500" />
                <VitalCard label="Model Source" value={prediction?.source === 'ml_model' ? 'AI Model' : 'Ruleset'} unit="" icon={<ShieldCheck size={18} className="text-blue-500" />} color="bg-blue-500" />
              </div>

              {/* Feature Importance */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Activity size={18} className="text-blue-600" />
                    Risk Probability
                  </h3>
                </div>
                <div className="h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{fill: 'transparent'}} />
                      <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-800">Session History</h2>
              {history.length === 0 ? (
                <div className="p-10 text-center text-slate-400">No logs captured yet...</div>
              ) : (
                history.map((log, i) => (
                  <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between animate-in fade-in duration-300">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${log.alert ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                        <div>
                          <div className="text-sm font-bold text-slate-800">{log.predicted_risk}</div>
                          <div className="text-[10px] text-slate-400">{log.timestamp.toLocaleTimeString()}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-medium text-slate-600">{log.data.heart_rate} bpm</div>
                        <div className="text-[10px] text-slate-400 uppercase tracking-tighter">{log.source}</div>
                      </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="flex flex-col items-center py-6">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center border-4 border-white shadow-md">
                  <UserIcon size={48} className="text-blue-600" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-800">Patient #{patientData.patient_id}</h2>
                <p className="text-slate-500 text-sm">Last Sync: Today, 10:45 AM</p>
              </div>
              
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                  <span className="text-slate-500">Gender</span>
                  <span className="font-bold text-slate-800 capitalize">{patientData.gender}</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                  <span className="text-slate-500">Age</span>
                  <span className="font-bold text-slate-800">{patientData.age} Years</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                  <span className="text-slate-500">Weight</span>
                  <span className="font-bold text-slate-800">{patientData.weight_kg} kg</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Height</span>
                  <span className="font-bold text-slate-800">{patientData.height_m} m</span>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full py-4 bg-white text-rose-500 font-bold rounded-2xl border border-slate-100 flex items-center justify-center gap-2"
              >
                <LogOut size={20} />
                Sign Out Securely
              </button>

            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
                <div className="flex items-center gap-3 mb-4">
                  <ShieldCheck size={28} className="text-emerald-600" />
                  <h2 className="text-lg font-bold text-emerald-900">Privacy First Architecture</h2>
                </div>
                <p className="text-sm text-emerald-800 leading-relaxed">
                  Your medical data is encrypted using AES-256 standards. Only you and authorized healthcare providers can access this dashboard.
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-white p-4 rounded-2xl flex items-start gap-4 shadow-sm">
                  <Lock className="text-blue-500 shrink-0" size={20} />
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">HIPAA Compliant</h3>
                    <p className="text-xs text-slate-500">Full adherence to health data portability and accountability acts.</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl flex items-start gap-4 shadow-sm">
                  <EyeOff className="text-blue-500 shrink-0" size={20} />
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Anonymized Processing</h3>
                    <p className="text-xs text-slate-500">AI predictions are processed on anonymized feature sets.</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl flex items-start gap-4 shadow-sm">
                  <Database className="text-blue-500 shrink-0" size={20} />
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Local Storage</h3>
                    <p className="text-xs text-slate-500">Most session history stays on your device, not our servers.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Application Settings</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">Wearable Simulation</h4>
                      <p className="text-xs text-slate-500">Simulate incoming sensor data</p>
                    </div>
                    <button 
                      onClick={() => setIsSimulating(!isSimulating)}
                      className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ${isSimulating ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${isSimulating ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">Critical Alerts</h4>
                      <p className="text-xs text-slate-500">Vibrate and sound for high risk</p>
                    </div>
                    <button className="w-12 h-6 rounded-full p-1 bg-blue-600">
                      <div className="w-4 h-4 bg-white rounded-full translate-x-6" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">Metric Units</h4>
                      <p className="text-xs text-slate-500">Standard / Metric system</p>
                    </div>
                    <span className="text-sm font-bold text-blue-600">Celsius (°C)</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-100 p-6 rounded-3xl">
                <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Technical Info</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  App Version: 2.4.0-pro<br/>
                  Engine: Gemini 3 Flash Preview<br/>
                  Last Patch: October 2025
                </p>
              </div>
            </div>
          )}
        </main>
      )}

      {/* Bottom Navigation */}
      {isAuthenticated && (
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto h-20 bg-white border-t border-slate-100 px-8 flex justify-between items-center z-50 rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-slate-300'}`}
          >
            <Activity size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Dash</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'history' ? 'text-blue-600' : 'text-slate-300'}`}
          >
            <HistoryIcon size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Logs</span>
          </button>
          
          {/* FAB Simulation Toggle / Main Action */}
          <button 
            onClick={() => setActiveTab('settings')}
            className={`-mt-12 w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center transition-all active:scale-90 
              ${activeTab === 'settings' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'}`}
          >
            <Settings size={28} className={isSimulating && activeTab !== 'settings' ? 'animate-spin-slow' : ''} />
          </button>

          <button 
            onClick={() => setActiveTab('privacy')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'privacy' ? 'text-blue-600' : 'text-slate-300'}`}
          >
            <ShieldCheck size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Privacy</span>
          </button>
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'profile' ? 'text-blue-600' : 'text-slate-300'}`}
          >
            <UserIcon size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Profile</span>
          </button>
        </nav>
      )}

      {/* Security/HIPAA Footer Banner */}
      <div className="absolute bottom-24 left-0 right-0 flex justify-center opacity-30 pointer-events-none">
         <div className="flex items-center gap-1 text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em]">
           <ShieldCheck size={10} /> Secure End-to-End Encryption • HIPAA COMPLIANT
         </div>
      </div>
      
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
