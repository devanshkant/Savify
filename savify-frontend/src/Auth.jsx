import React, { useState, useEffect, useRef } from "react";
import {
  Heart,
  Droplets,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  Loader2,
  Hospital as HospitalIcon,
  Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "./api/axios";
import { BLOOD_GROUP_LABEL_TO_ENUM } from "./constants/bloodGroups";
import useGeolocation from "./hooks/useGeolocation";
import './styles/auth.css';
import LocationPicker from "./components/LocationPicker";
const SavifyAuth = () => {
  const navigationTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(navigationTimerRef.current), []);

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState("donor");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    bloodGroup: "",
    city: "",
    lat: null, 
    lng: null,
  });

  const { coords } = useGeolocation({ fallback: { lat: 27.8974, lng: 78.0880 } });
  useEffect(() => {
    if (coords) setFormData(prev => ({ ...prev, ...coords }));
  }, [coords]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    if (!isLogin && (!formData.lat || !formData.lng)) {
      setMessage({ type: "error", text: "Acquiring location... Please try again in a second." });
      setLoading(false);
      return;
    }

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";

    // Spring Boot expects: contact (not phone), address (not location.address),
    // latitude/longitude as flat fields, role in UPPER_CASE,
    // and bloodGroup as enum name (e.g. A_POSITIVE not A+)
    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          contact: formData.phone,
          role: userType.toUpperCase(),           // DONOR or HOSPITAL
          bloodGroup: userType === "donor"
            ? BLOOD_GROUP_LABEL_TO_ENUM[formData.bloodGroup]
            : undefined,
          address: formData.city,
          latitude: Number(formData.lat),
          longitude: Number(formData.lng),
        };

    try {
      // Spring Boot returns the response object directly.
      const { data } = await api.post(endpoint, payload);

      if (isLogin) {
        // Spring LoginResponse: { jwt, id, role }
        localStorage.setItem("token", data.jwt);
        localStorage.setItem("userId", data.id);
        // Store role as lowercase so the existing role checks ("donor"/"hospital") keep working
        localStorage.setItem("role", data.role.toLowerCase());
        // Note: Spring does not return a name on login — store a placeholder
        localStorage.setItem("userName", formData.email.split("@")[0]);
        localStorage.setItem("userLat", formData.lat || "");
        localStorage.setItem("userLng", formData.lng || "");

        setMessage({ type: "success", text: "Login successful! Redirecting..." });
        navigationTimerRef.current = setTimeout(() => navigate("/"), 800);
      } else {
        // Registration: Spring returns the saved User entity (201 Created)
        localStorage.setItem("userLat", formData.lat);
        localStorage.setItem("userLng", formData.lng);

        setMessage({ type: "success", text: "Account created! Please log in." });
        setIsLogin(true);
      }
    } catch (error) {
      if (!error.response) {
        // The server did not reply at all
        setMessage({
          type: "error",
          text: "Backend unreachable. Make sure Spring Boot is running on port 8080.",
        });
      } else if (error.response.status === 401 || error.response.status === 403) {
        // Spring Security rejected the login
        setMessage({
          type: "error",
          text: "Incorrect email or password.",
        });
      } else {
        // Other server errors (for example, email already exists during register)
        const serverMessage =
          error.response.data?.message ||
          (typeof error.response.data === "string" ? error.response.data : null);

        setMessage({
          type: "error",
          text: serverMessage || "Something went wrong. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Floating shapes */}
      <div className="floating-shape"></div>
      <div className="floating-shape"></div>
      <div className="floating-shape"></div>

      {/* Texture overlay */}
      <div className="texture-overlay"></div>

      <div className="auth-content">
        {/* Logo Section */}
        <div className="logo-section">
          <div className="logo-icon">
            <Droplets className="text-white" size={36} />
          </div>
          <span className="logo-text">Savify</span>
        </div>

        {/* Auth Card */}
        <div className="auth-card">
          {/* Login/Register Toggle */}
          <div className="toggle-container">
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className={`toggle-button ${isLogin ? 'active' : ''}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className={`toggle-button ${!isLogin ? 'active' : ''}`}
            >
              Register
            </button>
          </div>

          {/* Message Display */}
          {message.text && (
            <div className={`message-box ${message.type === "success" ? "message-success" : "message-error"}`}>
              {message.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                {/* User Role Selection */}
                <div className="role-selector">
                  <button
                    type="button"
                    onClick={() => setUserType("donor")}
                    className={`role-button ${userType === "donor" ? 'active' : 'inactive'}`}
                  >
                    <Heart size={18} />
                    <span>Donor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserType("hospital")}
                    className={`role-button ${userType === "hospital" ? 'active' : 'inactive'}`}
                  >
                    <HospitalIcon size={18} />
                    <span>Hospital</span>
                  </button>
                </div>

                {/* Name Input */}
                <div className="input-group">
                  <label className="input-label" htmlFor="auth-name">Name</label>
                  <div className="input-wrapper">
                    <User className="input-icon" size={20} />
                    <input
                      id="auth-name"
                      name="name" 
                      required 
                      value={formData.name} 
                      onChange={handleChange} 
                      placeholder={userType === "donor" ? "Full Name" : "Hospital Name"} 
                      className="input-field"
                    />
                  </div>
                </div>

                {/* Phone Input */}
                <div className="input-group">
                  <label className="input-label" htmlFor="auth-phone">Phone</label>
                  <div className="input-wrapper">
                    <Phone className="input-icon" size={20} />
                    <input
                      id="auth-phone"
                      name="phone" 
                      required 
                      value={formData.phone} 
                      onChange={handleChange} 
                      placeholder="+91..." 
                      className="input-field"
                    />
                  </div>
                </div>

                {/* Blood Group Select (Donor Only) */}
                {userType === "donor" && (
                  <div className="input-group">
                    <label className="input-label" htmlFor="auth-blood-group">Blood Type</label>
                    <select
                      id="auth-blood-group"
                      name="bloodGroup" 
                      required 
                      value={formData.bloodGroup} 
                      onChange={handleChange} 
                      className="select-field"
                    >
                      <option value="">Select Blood Group</option>
                      {/* Values are Spring Boot enum names; labels are human-readable */}
                      {Object.entries(BLOOD_GROUP_LABEL_TO_ENUM).map(([label, enumVal]) =>
                        <option key={enumVal} value={label}>{label}</option>
                      )}
                    </select>
                  </div>
                )}

                {/* City Input */}
                <div className="input-group">
                  <label className="input-label" htmlFor="auth-city">City</label>
                  <div className="input-wrapper">
                    <MapPin className="input-icon" size={20} />
                    <input
                      id="auth-city"
                      name="city" 
                      required 
                      value={formData.city} 
                      onChange={handleChange} 
                      placeholder="Mumbai, Delhi..." 
                      className="input-field"
                    />
                  </div>
                </div>
                {/* Map Location Picker */}
                <div className="input-group">
                  <label className="input-label" htmlFor="auth-location-picker">Exact Location</label>
                  <LocationPicker
                    id="auth-location-picker"
                    lat={formData.lat}
                    lng={formData.lng}
                    onChange={({ lat, lng }) =>
                      setFormData((prev) => ({ ...prev, lat, lng }))
                    }
                  />
                </div>
              </>
            )}

            {/* Email Input */}
            <div className="input-group">
              <label className="input-label" htmlFor="auth-email">Email</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={20} />
                <input
                  id="auth-email"
                  name="email" 
                  required 
                  value={formData.email} 
                  onChange={handleChange} 
                  type="email" 
                  placeholder="email@address.com" 
                  className="input-field"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="input-group">
              <label className="input-label" htmlFor="auth-password">Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  id="auth-password"
                  name="password" 
                  required 
                  value={formData.password} 
                  onChange={handleChange} 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  className="input-field"
                  style={{ paddingRight: '3.5rem' }}
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="password-toggle"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button 
              disabled={loading} 
              type="submit" 
              className="submit-button"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={22} />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Droplets size={22} />
                  <span>{isLogin ? "Sign In" : "Register Now"}</span>
                  <Sparkles size={18} className="sparkle-icon" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Toggle */}
        <p className="footer-text">
          {isLogin ? "New here?" : "Member already?"}
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)} 
            className="footer-link"
          >
            {isLogin ? "Create Account" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default SavifyAuth;
