import { useState, useEffect } from "react";
import {
  Droplets, MapPin, AlertCircle, Loader2, Send, Info,
  Activity, Clock, ChevronLeft, Zap, Shield, Users
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { BLOOD_GROUP_LABEL_TO_ENUM, BLOOD_GROUP_LABELS } from "../constants/bloodGroups";
import useGeolocation from "../hooks/useGeolocation";
import '../styles/bloodRequestForm.css'
const URGENCY_TO_ENUM = { low: 'LOW', medium: 'MEDIUM', high: 'HIGH' };

const BloodRequestForm = ({ onSuccess }) => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const { coords, loading: locationLoading, error: locationError } = useGeolocation({ fallback: { lat: Number(localStorage.getItem("userLat")), lng: Number(localStorage.getItem("userLng")) } });

  const [requestData, setRequestData] = useState({
    bloodGroup: "",
    units: "",
    urgency: "medium",
    address: "",
    lat: localStorage.getItem("userLat") || null,
    lng: localStorage.getItem("userLng") || null,
  });

  // Safe state update helper
  const handleInputChange = (field, value) => {
    setRequestData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  useEffect(() => {
    if (coords) setRequestData(prev => ({ ...prev, ...coords }));
    else if (locationError) setError("Location access required for alerts.");
  }, [coords, locationError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!requestData.lat || !requestData.lng) {
      setError('Waiting for location sync...');
      return;
    }
    if (!requestData.bloodGroup) {
      setError('Please select a blood group.');
      return;
    }

    setLoading(true);
    setError('');

    const hospitalId = localStorage.getItem('userId');
    if (!hospitalId) {
      setError('Session expired. Please log in again.');
      setLoading(false);
      navigate('/auth');
      return;
    }

    // Spring Boot BloodRequestDto fields:
    // hospitalId (Long), bloodType (BloodGroup enum), unitsRequired (Integer),
    // urgency (Urgency enum), address (String), latitude (double), longitude (double)
    const payload = {
      hospitalId: Number(hospitalId),
      bloodType: BLOOD_GROUP_LABEL_TO_ENUM[requestData.bloodGroup],
      unitsRequired: Number(requestData.units),
      urgency: URGENCY_TO_ENUM[requestData.urgency] || 'MEDIUM',
      address: requestData.address,
      latitude: Number(requestData.lat),
      longitude: Number(requestData.lng),
    };

    try {
      const { data } = await api.post('/api/blood-requests/create', payload);

      // Spring Boot returns 201 Created on success, no {success: true} wrapper
      {
        setSuccess(true);
        if (onSuccess) onSuccess(data);

        // Reset form
        setRequestData(prev => ({
          ...prev,
          bloodGroup: '',
          units: '',
          address: '',
          urgency: 'medium',
        }));

        setTimeout(() => navigate('/'), 2000);
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError(err.response?.data?.message || 'Access denied. Only hospitals can create blood requests.');
      } else {
        setError(err.response?.data?.message || 'Server error. Ensure Spring Boot backend is running on port 8080.');
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="blood-request-page">
      <div className="particle particle-1"></div>
      <div className="particle particle-2"></div>
      <div className="particle particle-3"></div>
      <div className="texture-overlay"></div>

      <div className="page-content">
        <header className="page-header">
          <button onClick={() => navigate('/')} className="back-button">
            <ChevronLeft size={20} />
            <span>Back to Dashboard</span>
          </button>

          <div className="logo-section">
            <div className="logo-icon">
              <Droplets className="text-white" size={28} />
            </div>
            <span className="logo-text">Savify</span>
          </div>
        </header>

        <main className="main-content">
          <div className="info-panel">
            <div className="hero-section">
              <h1 className="hero-title">
                Broadcast
                <span className="highlight">Emergency Request</span>
              </h1>
              
              <p className="hero-subtitle">
                Your urgent blood request will be instantly transmitted to all available donors within a 5km radius of your facility through our real-time notification system.
              </p>

              <div className="status-indicator">
                <div className="status-dot"></div>
                <span className="status-text">System Active</span>
              </div>
            </div>

            <div className="stats-grid">
              <motion.div 
                className="stat-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(193, 64, 61, 0.1), rgba(224, 120, 86, 0.1))' }}>
                  <Activity className="text-crimson" size={24} />
                </div>
                <div className="stat-value">Real-time</div>
                <div className="stat-label">Notification</div>
              </motion.div>

              <motion.div 
                className="stat-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(90, 122, 107, 0.1), rgba(52, 211, 153, 0.1))' }}>
                  <Users className="text-sage" size={24} />
                </div>
                <div className="stat-value">5km</div>
                <div className="stat-label">Coverage</div>
              </motion.div>

              <motion.div 
                className="stat-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(224, 120, 86, 0.1), rgba(251, 146, 60, 0.1))' }}>
                  <Clock className="text-terracotta" size={24} />
                </div>
                <div className="stat-value">&lt;2min</div>
                <div className="stat-label">Response</div>
              </motion.div>

              <motion.div 
                className="stat-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(167, 139, 250, 0.1))' }}>
                  <Shield className="text-purple-600" size={24} />
                </div>
                <div className="stat-value">Secure</div>
                <div className="stat-label">Encrypted</div>
              </motion.div>
            </div>
          </div>

          <div className="form-container">
            <div className="form-card">
              <div className="form-header">
                <div className="form-icon-container">
                  <Droplets size={40} className="text-white" />
                </div>
                <h2 className="form-title">Request Details</h2>
                <p className="form-description">Fill in the emergency information below</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div className="input-group">
                    <label className="input-label">Blood Group</label>
                    <div className="select-wrapper">
                      <select 
                        name="bloodGroup" 
                        required 
                        value={requestData.bloodGroup} 
                        onChange={(e) => handleInputChange('bloodGroup', e.target.value)} 
                        className="input-field"
                        style={{ appearance: 'none', cursor: 'pointer' }}
                      >
                        <option value="">Select Type</option>
                        {BLOOD_GROUP_LABELS.map(bg => 
                          <option key={bg} value={bg}>{bg}</option>
                        )}
                      </select>
                      <div className="select-icon">
                        <Droplets size={20} />
                      </div>
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Units (ml)</label>
                    <input 
                      type="number" 
                      name="units" 
                      required 
                      min="1" 
                      placeholder="450"
                      value={requestData.units} 
                      onChange={(e) => handleInputChange('units', e.target.value)} 
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Urgency Level</label>
                  <div className="urgency-selector">
                    {["low", "medium", "high"].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => handleInputChange('urgency', level)}
                        className={`urgency-button ${requestData.urgency === level ? 'active' : ''}`}
                      >
                        <span>{level}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Ward / Department Details</label>
                  <div className="location-input-wrapper">
                    <MapPin className="location-icon" size={22} />
                    <input 
                      name="address" 
                      required 
                      placeholder="e.g. ICU, Wing B, Room 402" 
                      value={requestData.address} 
                      onChange={(e) => handleInputChange('address', e.target.value)} 
                      className="input-field location-input"
                    />
                  </div>
                </div>

               <AnimatePresence mode="wait">
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      exit={{ opacity: 0, y: -10 }}
                      className="message-box message-error"
                    >
                      <AlertCircle size={20} />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  
                  {success && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      exit={{ opacity: 0, y: -10 }}
                      className="message-box message-success"
                    >
                      <Send size={20} />
                      <span>✅ Broadcast Dispatched! Redirecting...</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* REMOVED THE DUPLICATE WARNING CODE HERE */}

                <button 
                  disabled={loading || locationLoading} 
                  type="submit" 
                  className="submit-button"
                >
                  {loading || locationLoading ? (
                    <>
                      <Loader2 className="animate-spin" size={24} />
                      <span>{locationLoading ? "Syncing GPS..." : "Notifying Donors..."}</span>
                    </>
                  ) : (
                    <>
                      <Zap size={24} />
                      <span>Send Emergency Request</span>
                    </>
                  )}
                </button>

                <div className="security-note">
                  <Shield size={14} />
                  <span>End-to-End Encrypted</span>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
export default BloodRequestForm;