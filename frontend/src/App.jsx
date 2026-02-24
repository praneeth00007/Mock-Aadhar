import { useState, useEffect } from "react";
import axios from "axios";
import { 
  Search, 
  UserPlus, 
  Copy, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  CreditCard, 
  ShieldCheck 
} from "lucide-react";
import "./index.css";

const API_URL = "https://mock-aadhar.onrender.com/api";

function AadhaarCard({ data, onCopy, copied }) {
  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });

  const fmt = (n) => n.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3");

  return (
    <div className="card-ui">
      <div className="card-header">
        <img
          src="https://upload.wikimedia.org/wikipedia/en/thumb/c/cf/Aadhaar_Logo.svg/1200px-Aadhaar_Logo.svg.png"
          alt="Aadhaar"
          className="card-logo"
        />
        <div className="header-text">
          <h4>Government of India</h4>
          <p>आधार - AADHAAR</p>
        </div>
      </div>

      <div className="card-body">
        <div className="photo-placeholder">
          <UserPlus size={36} color="#94a3b8" />
        </div>
        <div className="info-column">
          <p className="name-bold">{data.name}</p>
          <p><strong>DOB:</strong> {formatDate(data.dob)}</p>
          <p><strong>Gender:</strong> {parseInt(data.aadhaarNumber[0]) % 2 === 0 ? "Male" : "Female"}</p>
        </div>
      </div>

      <div className="card-footer">
        <div className="number-display">
          <span className="aadhaar-num-text">
            {fmt(data.aadhaarNumber)}
          </span>
          <button
            onClick={() => onCopy(data.aadhaarNumber)}
            className="copy-mini-btn"
            title="Copy Aadhaar"
          >
            {copied ? <CheckCircle2 size={16} color="#10b981" /> : <Copy size={16} />}
          </button>
        </div>
        <p className="motto-txt">Mera Aadhaar, Meri Pehchaan</p>
      </div>
    </div>
  );
}

export default function App() {
  const [generatedData, setGeneratedData] = useState(null);
  const [searchNumber, setSearchNumber] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [recentAadhaars, setRecentAadhaars] = useState([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("generate");

  useEffect(() => {
    fetchRecent();
  }, []);

  const fetchRecent = async () => {
    setRecentLoading(true);
    try {
      const res = await axios.get(`${API_URL}/recent`);
      setRecentAadhaars(res.data.data || []);
    } catch (err) {
      console.error("Fetch Activity Error:", err);
    } finally {
      setRecentLoading(false);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    setGeneratedData(null);
    try {
      const res = await axios.post(`${API_URL}/generate`);
      setGeneratedData(res.data.data);
      fetchRecent();
    } catch (_) {
      setError("Backend error: Unable to generate identity. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (searchNumber.length !== 12) {
      setError("Aadhaar number must be exactly 12 digits.");
      return;
    }
    setLoading(true);
    setError("");
    setSearchResult(null);
    try {
      const res = await axios.get(`${API_URL}/aadhaar/${searchNumber}`);
      setSearchResult(res.data.data);
    } catch (err) {
      setError(err.response?.status === 404 ? "No record found for this number." : "Connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fmt = (n) => n.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3");

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-brand">
          <ShieldCheck size={42} color="#2563eb" />
          <h1 className="app-title">Mock Aadhar </h1>
        </div>
        <p className="app-subtitle">Secure identification & validation proof-of-concept</p>
      </header>

      <main className="main-layout">
        <div className="left-panel">
          <div className="box">
            <nav className="tab-nav">
              <button
                onClick={() => { setActiveTab("generate"); setError(""); }}
                className={`tab-btn ${activeTab === "generate" ? "active" : ""}`}
              >
                <CreditCard size={18} /> Generate
              </button>
              <button
                onClick={() => { setActiveTab("verify"); setError(""); }}
                className={`tab-btn ${activeTab === "verify" ? "active" : ""}`}
              >
                <Search size={18} /> Verify
              </button>
            </nav>

            <div className="tab-content">
              {error && (
                <div className="error-msg">
                  <AlertCircle size={18} /> {error}
                </div>
              )}

              {activeTab === "generate" && (
                <div className="panel-inner">
                  <p className="desc-text">
                    Create a unique Indian identity with random details. Date of births are constrained between 1990 and 2012.
                  </p>
                  <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="btn btn-primary"
                  >
                    {loading ? <div className="loader"></div> : <><UserPlus size={18} /> Generate New Identity</>}
                  </button>

                  {generatedData && (
                    <div className="aadhaar-card-result">
                      <div className="status-label">
                        <CheckCircle2 size={14} /> NEW IDENTITY PROVISIONED
                      </div>
                      <AadhaarCard data={generatedData} onCopy={handleCopy} copied={copied} />
                    </div>
                  )}
                </div>
              )}

              {activeTab === "verify" && (
                <div className="panel-inner">
                  <p className="desc-text">
                    Validate an existing 12-digit Aadhaar number against our database records.
                  </p>
                  <form onSubmit={handleSearch} className="search-form">
                    <div className="input-container">
                      <Search size={18} className="icon-in-input" />
                      <input
                        type="text"
                        placeholder="12 digit number"
                        value={searchNumber}
                        onChange={(e) => setSearchNumber(e.target.value.replace(/\D/g, "").slice(0, 12))}
                        className="text-input"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading || searchNumber.length !== 12}
                      className="btn btn-primary btn-verify"
                    >
                      {loading ? <div className="loader"></div> : "Verify"}
                    </button>
                  </form>
                  
                  {searchResult && (
                    <div className="aadhaar-card-result">
                      <div className="status-label">
                        <CheckCircle2 size={14} /> VALID RECORD IDENTIFIED
                      </div>
                      <AadhaarCard data={searchResult} onCopy={handleCopy} copied={copied} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="right-panel">
          <div className="box box-recent">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
              <h3 className="side-title" style={{ margin: 0 }}>
                <Clock size={18} color="#2563eb" /> Activity
              </h3>
              <button 
                onClick={fetchRecent} 
                disabled={recentLoading}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '5px' }}
                title="Refresh history"
              >
                <div className={recentLoading ? "loader" : ""} style={{ width: '12px', height: '12px', borderColor: '#2563eb', borderTopColor: 'transparent' }}>
                  {!recentLoading && <span style={{ fontSize: '10px', color: '#2563eb', fontWeight: 'bold' }}>⟳</span>}
                </div>
              </button>
            </div>
            
            {recentLoading ? (
              <div style={{ textAlign: "center", padding: "30px 0" }}>
                <div className="loader" style={{ borderColor: "#2563eb", borderTopColor: "transparent", margin: "0 auto" }}></div>
              </div>
            ) : recentAadhaars.length === 0 ? (
              <div style={{ textAlign: "center", padding: "30px 0", color: "#94a3b8", fontSize: "14px" }}>
                No records in database. Create one!
              </div>
            ) : (
              <ul className="recent-items-list">
                {recentAadhaars.map((item) => (
                  <li
                    key={item._id}
                    className="recent-item"
                    onClick={() => {
                      setSearchNumber(item.aadhaarNumber);
                      setActiveTab("verify");
                      setSearchResult(item);
                      setError("");
                    }}
                  >
                    <div className="r-name">{item.name}</div>
                    <div className="r-num">{fmt(item.aadhaarNumber)}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>

      <footer className="footer-note">
        Developmental Prototype. Data persistence via MongoDB. All identities are synthetically generated.
      </footer>
    </div>
  );
}
