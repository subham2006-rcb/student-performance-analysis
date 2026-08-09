import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Menu, X, User, LogOut, IdCard as IdCardIcon, Calendar, BarChart3,
  ClipboardCheck, GraduationCap, Lock, ArrowRight, CheckCircle2, XCircle,
  Save, Search, Home, ChevronRight
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  CONSTANTS                                                          */
/* ------------------------------------------------------------------ */

const SUBJECTS = [
  "Data Structures & Algorithms",
  "Computer Organization & Architecture",
  "Operating Systems",
  "Database Management Systems",
  "Computer Networks",
  "Object Oriented Programming (Java)",
  "Discrete Mathematics",
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const TIMETABLE = {
  Mon: ["Data Structures & Algorithms", "Computer Organization & Architecture", "—", "Database Management Systems", "DSA Lab", "DSA Lab"],
  Tue: ["Operating Systems", "Discrete Mathematics", "—", "Computer Networks", "OOP (Java)", "—"],
  Wed: ["DBMS Lab", "DBMS Lab", "—", "Data Structures & Algorithms", "Operating Systems", "—"],
  Thu: ["Computer Networks", "OOP (Java)", "—", "OS Lab", "OS Lab", "—"],
  Fri: ["Discrete Mathematics", "Computer Organization & Architecture", "—", "Database Management Systems", "Mentoring", "—"],
  Sat: ["Seminar / Project Review", "—", "—", "—", "—", "—"],
};
const PERIOD_TIMES = ["9:10", "10:05", "11:00", "11:50", "1:40", "2:35"];

/* ------------------------------------------------------------------ */
/*  API CLIENT  (talks to the Express + MongoDB backend in /server)   */
/* ------------------------------------------------------------------ */

// Set VITE_API_BASE in a .env file at your client project root to override,
// e.g. VITE_API_BASE=https://your-deployed-api.com/api
const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_BASE) ||
  "http://localhost:5000/api";

const SESSION_KEY = "spa_session"; // { token, role, id } persisted in localStorage

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function api(path, { method = "GET", token, body } = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...authHeaders(token) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new Error("Can't reach the server. Is the backend running?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

function saveSession(session) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) {}
}
function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
}

function rollToBranchYear(rollno) {
  const m = /^(\d{2})([A-Za-z]{2,4})(\d+)$/.exec(rollno.trim());
  if (!m) return { year: "--", branch: "----" };
  return { year: "20" + m[1], branch: m[2].toUpperCase() };
}

function gradeFor(marks) {
  if (marks >= 90) return "A+";
  if (marks >= 80) return "A";
  if (marks >= 70) return "B+";
  if (marks >= 60) return "B";
  if (marks >= 50) return "C";
  if (marks >= 40) return "D";
  return "F";
}

/* ------------------------------------------------------------------ */
/*  SMALL PRESENTATIONAL PIECES                                        */
/* ------------------------------------------------------------------ */

function Seal({ size = 46 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="spa-seal">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" />
      <text x="50" y="56" textAnchor="middle" fontFamily="var(--font-display)" fontSize="30" fill="currentColor">SP</text>
    </svg>
  );
}

function Donut({ percent = 0, label = "Attendance", size = 168, accent = "var(--teal)" }) {
  const [animated, setAnimated] = useState(0);
  const r = 66;
  const c = 2 * Math.PI * r;
  useEffect(() => {
    const t = setTimeout(() => setAnimated(percent), 150);
    return () => clearTimeout(t);
  }, [percent]);
  const offset = c - (animated / 100) * c;
  return (
    <div className="spa-donut-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--navy-700)" strokeWidth="14" />
        <circle
          cx="80" cy="80" r={r} fill="none" stroke={accent} strokeWidth="14"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset}
          transform="rotate(-90 80 80)" className="spa-donut-arc"
        />
      </svg>
      <div className="spa-donut-center">
        <span className="spa-donut-num">{percent}%</span>
        <span className="spa-donut-label">{label}</span>
      </div>
    </div>
  );
}

function FieldRow({ label, children }) {
  return (
    <label className="spa-field">
      <span className="spa-field-label">{label}</span>
      {children}
    </label>
  );
}

/* ------------------------------------------------------------------ */
/*  ID CARD                                                             */
/* ------------------------------------------------------------------ */

function IDCardModal({ user, onClose }) {
  const { year, branch } = rollToBranchYear(user.rollno);
  const initials = (user.name || "??").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="spa-modal-backdrop" onClick={onClose}>
      <div className="spa-modal" onClick={(e) => e.stopPropagation()}>
        <button className="spa-icon-btn spa-modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <div className="spa-idcard">
          <div className="spa-idcard-notch" />
          <div className="spa-idcard-head">
            <Seal size={30} />
            <div>
              <div className="spa-idcard-inst">STUDENT PERFORMANCE INSTITUTE</div>
              <div className="spa-idcard-sub">Identity Card · {year}–{Number(year) + 4}</div>
            </div>
          </div>
          <div className="spa-idcard-body">
            <div className="spa-idcard-avatar">{initials}</div>
            <div className="spa-idcard-details">
              <div className="spa-idcard-name">{user.name}</div>
              <div className="spa-idcard-row"><span>Roll No.</span><b>{user.rollno}</b></div>
              <div className="spa-idcard-row"><span>Reg. No.</span><b>{user.regno || "—"}</b></div>
              <div className="spa-idcard-row"><span>Branch</span><b>{branch}</b></div>
              <div className="spa-idcard-row"><span>Address</span><b>{user.address || "—"}</b></div>
            </div>
          </div>
          <div className="spa-idcard-barcode">
            {Array.from({ length: 38 }).map((_, i) => (
              <span key={i} style={{ width: (i * 13) % 4 + 1 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  DRAWER (triple-line menu)                                          */
/* ------------------------------------------------------------------ */

function Drawer({ open, onClose, user, onOpenProfile, onOpenID, onLogout, role }) {
  return (
    <>
      <div className={`spa-drawer-backdrop ${open ? "open" : ""}`} onClick={onClose} />
      <aside className={`spa-drawer ${open ? "open" : ""}`}>
        <div className="spa-drawer-head">
          <div className="spa-drawer-avatar"><User size={20} /></div>
          <div>
            <div className="spa-drawer-name">{user?.name}</div>
            <div className="spa-drawer-sub">{role === "student" ? user?.rollno : "Faculty · " + (user?.facultyId || "")}</div>
          </div>
        </div>
        <nav className="spa-drawer-nav">
          {role === "student" && (
            <>
              <button onClick={onOpenProfile}><User size={17} /> Profile details <ChevronRight size={15} className="spa-nav-chevron" /></button>
              <button onClick={onOpenID}><IdCardIcon size={17} /> My ID card <ChevronRight size={15} className="spa-nav-chevron" /></button>
            </>
          )}
          <button className="spa-drawer-logout" onClick={onLogout}><LogOut size={17} /> Log out</button>
        </nav>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  APP                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [screen, setScreen] = useState("landing"); // landing | auth | studentDashboard | facultyDashboard
  const [role, setRole] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [currentUser, setCurrentUser] = useState(null);
  const [attendance, setAttendance] = useState([]); // [{date, status}]
  const [marks, setMarks] = useState({});
  const [token, setToken] = useState(null);
  const [restoring, setRestoring] = useState(true);

  const [menuOpen, setMenuOpen] = useState(false);
  const [idOpen, setIdOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [tab, setTab] = useState("overview");

  // auth form fields
  const [fRoll, setFRoll] = useState("");
  const [fFacultyId, setFFacultyId] = useState("");
  const [fName, setFName] = useState("");
  const [fPassword, setFPassword] = useState("");

  // profile edit
  const [pRegno, setPRegno] = useState("");
  const [pAddress, setPAddress] = useState("");

  // faculty dashboard state
  const [roster, setRoster] = useState([]);
  const [selectedRoll, setSelectedRoll] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedAttendance, setSelectedAttendance] = useState([]);
  const [selectedMarks, setSelectedMarks] = useState({});
  const [markSubject, setMarkSubject] = useState(SUBJECTS[0]);
  const [markValue, setMarkValue] = useState("");
  const [rollSearch, setRollSearch] = useState("");

  function resetAuthFields() {
    setFRoll(""); setFFacultyId(""); setFName(""); setFPassword(""); setError("");
  }

  function goLanding() {
    setScreen("landing"); setRole(null); setError(""); setNotice(""); resetAuthFields();
  }

  function chooseRole(r) {
    setRole(r); setAuthMode("login"); setScreen("auth"); resetAuthFields();
  }

  /* ---------------- SESSION RESTORE (page refresh) ---------------- */

  useEffect(() => {
    (async () => {
      const session = loadSession();
      if (!session) { setRestoring(false); return; }
      try {
        if (session.role === "student") {
          const [{ student }, { attendance: att }, { marks: mrk }] = await Promise.all([
            api(`/students/${session.id}`, { token: session.token }),
            api(`/students/${session.id}/attendance`, { token: session.token }),
            api(`/students/${session.id}/marks`, { token: session.token }),
          ]);
          setToken(session.token); setRole("student"); setCurrentUser(student);
          setAttendance(att); setMarks(mrk);
          setPRegno(student.regno || ""); setPAddress(student.address || "");
          setTab("overview"); setScreen("studentDashboard");
        } else if (session.role === "faculty") {
          const { roster: list } = await api("/faculty/students", { token: session.token });
          setToken(session.token); setRole("faculty");
          setCurrentUser({ facultyId: session.id, name: session.name });
          setRoster(list);
          setTab("attendance"); setScreen("facultyDashboard");
        }
      } catch (e) {
        clearSession();
      } finally {
        setRestoring(false);
      }
    })();
  }, []);

  /* ---------------- STUDENT AUTH ---------------- */

  async function submitStudentAuth(e) {
    e.preventDefault();
    setError(""); setBusy(true);
    const rollno = fRoll.trim().toUpperCase();
    try {
      if (authMode === "register") {
        if (!rollno || !fName.trim() || fPassword.length < 4) {
          setError("Fill roll no, name and a password of at least 4 characters.");
          setBusy(false); return;
        }
        await api("/auth/student/register", {
          method: "POST",
          body: { rollno, name: fName.trim(), password: fPassword },
        });
        setNotice("Registration successful — please log in.");
        setAuthMode("login"); setFPassword("");
      } else {
        const { token: tok, student } = await api("/auth/student/login", {
          method: "POST",
          body: { rollno, password: fPassword },
        });
        const [{ attendance: att }, { marks: mrk }] = await Promise.all([
          api(`/students/${rollno}/attendance`, { token: tok }),
          api(`/students/${rollno}/marks`, { token: tok }),
        ]);
        setToken(tok); setCurrentUser(student); setAttendance(att); setMarks(mrk);
        setPRegno(student.regno || ""); setPAddress(student.address || "");
        saveSession({ token: tok, role: "student", id: student.rollno });
        setTab("overview"); setScreen("studentDashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  async function saveStudentProfile() {
    setBusy(true); setError("");
    try {
      const { student } = await api(`/students/${currentUser.rollno}`, {
        method: "PUT", token,
        body: { regno: pRegno.trim(), address: pAddress.trim() },
      });
      setCurrentUser(student); setProfileOpen(false);
      setNotice("Profile saved.");
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  /* ---------------- FACULTY AUTH ---------------- */

  async function submitFacultyAuth(e) {
    e.preventDefault();
    setError(""); setBusy(true);
    const fid = fFacultyId.trim().toUpperCase();
    try {
      if (authMode === "register") {
        if (!fid || !fName.trim() || fPassword.length < 4) {
          setError("Fill faculty ID, name and a password of at least 4 characters.");
          setBusy(false); return;
        }
        await api("/auth/faculty/register", {
          method: "POST",
          body: { facultyId: fid, name: fName.trim(), password: fPassword },
        });
        setNotice("Registration successful — please log in.");
        setAuthMode("login"); setFPassword("");
      } else {
        const { token: tok, faculty } = await api("/auth/faculty/login", {
          method: "POST",
          body: { facultyId: fid, password: fPassword },
        });
        const { roster: list } = await api("/faculty/students", { token: tok });
        setToken(tok); setCurrentUser(faculty); setRoster(list);
        saveSession({ token: tok, role: "faculty", id: faculty.facultyId, name: faculty.name });
        setScreen("facultyDashboard"); setTab("attendance");
      }
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  async function loadSelectedStudent(rollno) {
    setSelectedRoll(rollno);
    if (!rollno) { setSelectedStudent(null); return; }
    try {
      const { student, attendance: att, marks: mrk } = await api(`/faculty/students/${rollno}`, { token });
      setSelectedStudent(student); setSelectedAttendance(att); setSelectedMarks(mrk);
    } catch (err) {
      setNotice(""); setError(err.message);
    }
  }

  async function markAttendanceToday(status) {
    if (!selectedRoll) return;
    try {
      const { attendance: record } = await api("/faculty/attendance", {
        method: "POST", token, body: { rollno: selectedRoll, status },
      });
      const rest = selectedAttendance.filter(r => r.date !== record.date);
      setSelectedAttendance([...rest, record]);
      setNotice(`Marked ${status} for ${selectedRoll} · ${record.date}`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveMarkForSelected() {
    if (!selectedRoll || markValue === "") return;
    try {
      const { mark } = await api("/faculty/marks", {
        method: "POST", token,
        body: { rollno: selectedRoll, subject: markSubject, value: Number(markValue) },
      });
      setSelectedMarks({ ...selectedMarks, [mark.subject]: mark.value });
      setMarkValue("");
      setNotice(`Saved ${mark.subject}: ${mark.value} for ${selectedRoll}`);
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    clearSession();
    setToken(null); setCurrentUser(null); setAttendance([]); setMarks({});
    setMenuOpen(false); setIdOpen(false); setProfileOpen(false);
    setRoster([]); setSelectedRoll(""); setSelectedStudent(null);
    goLanding();
  }

  const attendancePercent = useMemo(() => {
    if (!attendance.length) return 0;
    const present = attendance.filter(a => a.status === "Present").length;
    return Math.round((present / attendance.length) * 100);
  }, [attendance]);

  const overallAvg = useMemo(() => {
    const vals = Object.values(marks);
    if (!vals.length) return 0;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [marks]);

  useEffect(() => { if (notice) { const t = setTimeout(() => setNotice(""), 3200); return () => clearTimeout(t); } }, [notice]);

  /* ================================================================ */
  /*  RENDER                                                            */
  /* ================================================================ */

  if (restoring) {
    return (
      <div className="spa-app">
        <style>{CSS}</style>
        <div className="spa-landing"><div className="spa-brand-sub">Loading…</div></div>
      </div>
    );
  }

  return (
    <div className="spa-app">
      <style>{CSS}</style>

      {screen === "landing" && (
        <div className="spa-landing">
          <div className="spa-landing-inner">
            <div className="spa-brand">
              <Seal size={40} />
              <div>
                <div className="spa-brand-title">Student Performance Analysis</div>
                <div className="spa-brand-sub">Attendance · Results · Timetable — powered by ML insight</div>
              </div>
            </div>

            <div className="spa-role-grid">
              <button className="spa-role-card" onClick={() => chooseRole("student")}>
                <span className="spa-role-index">Entry 01</span>
                <GraduationCap size={34} />
                <span className="spa-role-name">Student</span>
                <span className="spa-role-desc">Register with your roll number and track attendance, results & your weekly timetable.</span>
                <span className="spa-role-cta">Continue as student <ArrowRight size={15} /></span>
              </button>
              <button className="spa-role-card" onClick={() => chooseRole("faculty")}>
                <span className="spa-role-index">Entry 02</span>
                <ClipboardCheck size={34} />
                <span className="spa-role-name">Faculty</span>
                <span className="spa-role-desc">Register as staff to mark attendance and update marks for your students.</span>
                <span className="spa-role-cta">Continue as faculty <ArrowRight size={15} /></span>
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === "auth" && (
        <div className="spa-landing">
          <div className="spa-auth-card">
            <button className="spa-back-link" onClick={goLanding}>&larr; Back</button>
            <div className="spa-brand" style={{ marginBottom: 18 }}>
              <Seal size={32} />
              <div>
                <div className="spa-brand-title" style={{ fontSize: 20 }}>
                  {role === "student" ? "Student portal" : "Faculty portal"}
                </div>
                <div className="spa-brand-sub">{authMode === "login" ? "Log in to continue" : "Create your account"}</div>
              </div>
            </div>

            <div className="spa-tabs">
              <button className={authMode === "login" ? "active" : ""} onClick={() => { setAuthMode("login"); setError(""); }}>Log in</button>
              <button className={authMode === "register" ? "active" : ""} onClick={() => { setAuthMode("register"); setError(""); }}>Register</button>
            </div>

            <form onSubmit={role === "student" ? submitStudentAuth : submitFacultyAuth} className="spa-form">
              {role === "student" ? (
                <FieldRow label="Roll number">
                  <input className="spa-input mono" placeholder="e.g. 24CSE095" value={fRoll}
                    onChange={e => setFRoll(e.target.value.toUpperCase())} required />
                </FieldRow>
              ) : (
                <FieldRow label="Faculty ID">
                  <input className="spa-input mono" placeholder="e.g. FAC-014" value={fFacultyId}
                    onChange={e => setFFacultyId(e.target.value.toUpperCase())} required />
                </FieldRow>
              )}

              {authMode === "register" && (
                <FieldRow label="Full name">
                  <input className="spa-input" placeholder="As per institute records" value={fName}
                    onChange={e => setFName(e.target.value)} required />
                </FieldRow>
              )}

              <FieldRow label="Password">
                <input className="spa-input" type="password" placeholder="Minimum 4 characters" value={fPassword}
                  onChange={e => setFPassword(e.target.value)} required />
              </FieldRow>

              {error && <div className="spa-alert error">{error}</div>}
              {notice && <div className="spa-alert ok">{notice}</div>}

              <button className="spa-btn spa-btn-primary" disabled={busy} type="submit">
                <Lock size={15} /> {busy ? "Please wait…" : authMode === "login" ? "Log in" : "Register"}
              </button>
            </form>
          </div>
        </div>
      )}

      {screen === "studentDashboard" && currentUser && (
        <div className="spa-dash">
          <TopNav
            title="Student dashboard"
            subtitle={currentUser.rollno}
            onMenu={() => setMenuOpen(true)}
          />

          <div className="spa-tabbar">
            <button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}><Home size={15} /> Overview</button>
            <button className={tab === "result" ? "active" : ""} onClick={() => setTab("result")}><BarChart3 size={15} /> Result</button>
            <button className={tab === "timetable" ? "active" : ""} onClick={() => setTab("timetable")}><Calendar size={15} /> Timetable</button>
          </div>

          {notice && <div className="spa-toast">{notice}</div>}

          {tab === "overview" && (
            <div className="spa-panel-grid">
              <section className="spa-panel spa-panel-center">
                <h3>Attendance</h3>
                <Donut percent={attendancePercent} label="Present" accent="var(--teal)" />
                <div className="spa-mini-stats">
                  <div><span>{attendance.filter(a => a.status === "Present").length}</span>Present days</div>
                  <div><span>{attendance.filter(a => a.status === "Absent").length}</span>Absent days</div>
                  <div><span>{attendance.length}</span>Total marked</div>
                </div>
              </section>

              <section className="spa-panel spa-panel-center">
                <h3>Overall performance</h3>
                <Donut percent={overallAvg} label="Average" accent="var(--marigold)" />
                <div className="spa-mini-stats">
                  <div><span>{Object.keys(marks).length}</span>Subjects graded</div>
                  <div><span>{gradeFor(overallAvg)}</span>Overall grade</div>
                </div>
              </section>

              <section className="spa-panel spa-panel-wide">
                <h3>Recent attendance log</h3>
                {attendance.length === 0 ? (
                  <p className="spa-empty">No attendance has been recorded by faculty yet.</p>
                ) : (
                  <table className="spa-table">
                    <thead><tr><th>Date</th><th>Status</th></tr></thead>
                    <tbody>
                      {[...attendance].reverse().slice(0, 8).map((a, i) => (
                        <tr key={i}>
                          <td className="mono">{a.date}</td>
                          <td>
                            <span className={`spa-pill ${a.status === "Present" ? "ok" : "no"}`}>
                              {a.status === "Present" ? <CheckCircle2 size={13} /> : <XCircle size={13} />} {a.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </div>
          )}

          {tab === "result" && (
            <section className="spa-panel spa-panel-wide">
              <h3>Subject-wise result</h3>
              {Object.keys(marks).length === 0 ? (
                <p className="spa-empty">Marks have not been uploaded by faculty yet.</p>
              ) : (
                <table className="spa-table">
                  <thead><tr><th>Subject</th><th>Marks</th><th>Grade</th></tr></thead>
                  <tbody>
                    {SUBJECTS.filter(s => s in marks).map(s => (
                      <tr key={s}>
                        <td>{s}</td>
                        <td className="mono">{marks[s]}/100</td>
                        <td><span className="spa-pill grade">{gradeFor(marks[s])}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          )}

          {tab === "timetable" && (
            <section className="spa-panel spa-panel-wide">
              <h3>Weekly timetable</h3>
              <div className="spa-timetable-scroll">
                <table className="spa-table spa-timetable">
                  <thead>
                    <tr>
                      <th>Period</th>
                      {WEEKDAYS.map(d => <th key={d}>{d}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {PERIOD_TIMES.map((time, pi) => (
                      <tr key={pi}>
                        <td className="mono">{time}</td>
                        {WEEKDAYS.map(d => (
                          <td key={d} className={TIMETABLE[d][pi] === "—" ? "spa-tt-empty" : ""}>{TIMETABLE[d][pi]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <Drawer
            open={menuOpen} onClose={() => setMenuOpen(false)} user={currentUser} role="student"
            onOpenProfile={() => { setMenuOpen(false); setProfileOpen(true); }}
            onOpenID={() => { setMenuOpen(false); setIdOpen(true); }}
            onLogout={logout}
          />

          {profileOpen && (
            <div className="spa-modal-backdrop" onClick={() => setProfileOpen(false)}>
              <div className="spa-modal spa-modal-form" onClick={e => e.stopPropagation()}>
                <button className="spa-icon-btn spa-modal-close" onClick={() => setProfileOpen(false)}><X size={18} /></button>
                <h3>Profile details</h3>
                <FieldRow label="Name"><input className="spa-input" value={currentUser.name} disabled /></FieldRow>
                <FieldRow label="Roll number"><input className="spa-input mono" value={currentUser.rollno} disabled /></FieldRow>
                <FieldRow label="Registration number">
                  <input className="spa-input mono" value={pRegno} placeholder="e.g. 2024CSE0095"
                    onChange={e => setPRegno(e.target.value)} />
                </FieldRow>
                <FieldRow label="Address">
                  <textarea className="spa-input" rows={3} value={pAddress}
                    onChange={e => setPAddress(e.target.value)} placeholder="Permanent address" />
                </FieldRow>
                <button className="spa-btn spa-btn-primary" onClick={saveStudentProfile} disabled={busy}>
                  <Save size={15} /> Save profile
                </button>
              </div>
            </div>
          )}

          {idOpen && <IDCardModal user={currentUser} onClose={() => setIdOpen(false)} />}
        </div>
      )}

      {screen === "facultyDashboard" && currentUser && (
        <div className="spa-dash">
          <TopNav title="Faculty dashboard" subtitle={currentUser.facultyId} onMenu={() => setMenuOpen(true)} />

          <div className="spa-tabbar">
            <button className={tab === "attendance" ? "active" : ""} onClick={() => setTab("attendance")}><ClipboardCheck size={15} /> Attendance</button>
            <button className={tab === "marks" ? "active" : ""} onClick={() => setTab("marks")}><BarChart3 size={15} /> Marks</button>
          </div>

          {notice && <div className="spa-toast">{notice}</div>}

          <section className="spa-panel spa-panel-wide">
            <h3>Select student</h3>
            <div className="spa-search-row">
              <Search size={16} />
              <input
                className="spa-input" placeholder="Type a roll number, e.g. 24CSE095"
                value={rollSearch}
                onChange={e => setRollSearch(e.target.value.toUpperCase())}
              />
            </div>
            <div className="spa-roster">
              {roster.filter(r => r.includes(rollSearch)).length === 0 && (
                <p className="spa-empty">No registered students match yet.</p>
              )}
              {roster.filter(r => r.includes(rollSearch)).map(r => (
                <button key={r} className={`spa-roster-chip ${selectedRoll === r ? "active" : ""}`} onClick={() => loadSelectedStudent(r)}>
                  {r}
                </button>
              ))}
            </div>
          </section>

          {selectedStudent && tab === "attendance" && (
            <section className="spa-panel spa-panel-wide">
              <h3>Mark today's attendance — {selectedStudent.name} ({selectedRoll})</h3>
              <div className="spa-attendance-actions">
                <button className="spa-btn spa-btn-ok" onClick={() => markAttendanceToday("Present")}><CheckCircle2 size={15} /> Present</button>
                <button className="spa-btn spa-btn-no" onClick={() => markAttendanceToday("Absent")}><XCircle size={15} /> Absent</button>
              </div>
              <table className="spa-table">
                <thead><tr><th>Date</th><th>Status</th></tr></thead>
                <tbody>
                  {[...selectedAttendance].reverse().slice(0, 8).map((a, i) => (
                    <tr key={i}>
                      <td className="mono">{a.date}</td>
                      <td><span className={`spa-pill ${a.status === "Present" ? "ok" : "no"}`}>{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {selectedStudent && tab === "marks" && (
            <section className="spa-panel spa-panel-wide">
              <h3>Update marks — {selectedStudent.name} ({selectedRoll})</h3>
              <div className="spa-marks-form">
                <select className="spa-input" value={markSubject} onChange={e => setMarkSubject(e.target.value)}>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input className="spa-input mono" type="number" min="0" max="100" placeholder="0–100"
                  value={markValue} onChange={e => setMarkValue(e.target.value)} />
                <button className="spa-btn spa-btn-primary" onClick={saveMarkForSelected}><Save size={15} /> Save</button>
              </div>
              <table className="spa-table">
                <thead><tr><th>Subject</th><th>Marks</th><th>Grade</th></tr></thead>
                <tbody>
                  {SUBJECTS.filter(s => s in selectedMarks).map(s => (
                    <tr key={s}>
                      <td>{s}</td>
                      <td className="mono">{selectedMarks[s]}/100</td>
                      <td><span className="spa-pill grade">{gradeFor(selectedMarks[s])}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <Drawer
            open={menuOpen} onClose={() => setMenuOpen(false)} user={currentUser} role="faculty"
            onOpenProfile={() => {}} onOpenID={() => {}} onLogout={logout}
          />
        </div>
      )}
    </div>
  );
}

function TopNav({ title, subtitle, onMenu }) {
  return (
    <header className="spa-navbar">
      <div className="spa-navbar-brand"><Seal size={26} /><span>{title}</span></div>
      <div className="spa-navbar-right">
        <span className="spa-navbar-sub mono">{subtitle}</span>
        <button className="spa-hamburger" onClick={onMenu} aria-label="Open menu">
          <Menu size={20} />
        </button>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  CSS                                                                 */
/* ------------------------------------------------------------------ */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

.spa-app {
  --navy-950:#0A1220; --navy-900:#0F1B30; --navy-800:#152645; --navy-700:#1D3358;
  --parchment:#EEE8D9; --parchment-dim:#A9A392;
  --marigold:#E3A438; --marigold-dim:#C6892A;
  --teal:#3FA796; --rose:#D8695A;
  --font-display:'Fraunces', serif; --font-body:'Inter', sans-serif; --font-mono:'IBM Plex Mono', monospace;
  font-family: var(--font-body);
  color: var(--parchment);
  background: var(--navy-950);
  min-height: 100%;
  width: 100%;
}
.spa-app * { box-sizing: border-box; }
.mono { font-family: var(--font-mono) !important; letter-spacing: 0.02em; }

/* ---------- landing ---------- */
.spa-landing {
  min-height: 100vh;
  display:flex; align-items:center; justify-content:center;
  padding: 48px 20px;
  background:
    radial-gradient(circle at 15% 12%, rgba(227,164,56,0.10), transparent 45%),
    radial-gradient(circle at 85% 85%, rgba(63,167,150,0.12), transparent 50%),
    var(--navy-950);
}
.spa-landing-inner { width:100%; max-width: 860px; }
.spa-brand { display:flex; align-items:center; gap:16px; margin-bottom:36px; color:var(--marigold); }
.spa-seal { color: inherit; }
.spa-brand-title { font-family: var(--font-display); font-size: 27px; font-weight:600; color: var(--parchment); }
.spa-brand-sub { font-size: 13px; color: var(--parchment-dim); margin-top:3px; }

.spa-role-grid { display:grid; grid-template-columns: 1fr 1fr; gap:20px; }
@media (max-width: 680px){ .spa-role-grid{ grid-template-columns: 1fr; } }

.spa-role-card {
  text-align:left; background: linear-gradient(180deg, var(--navy-800), var(--navy-900));
  border: 1px solid var(--navy-700); border-radius: 14px; padding: 26px 22px;
  color: var(--parchment); cursor:pointer; display:flex; flex-direction:column; gap:10px;
  transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease;
  animation: spaStampIn .5s ease both;
}
.spa-role-card:nth-child(2){ animation-delay: .08s; color: var(--teal); }
.spa-role-card:nth-child(1){ color: var(--marigold); }
.spa-role-card svg { color: inherit; }
.spa-role-card:hover { transform: translateY(-4px); border-color: currentColor; box-shadow: 0 14px 30px -18px rgba(0,0,0,0.6); }
.spa-role-index { font-family: var(--font-mono); font-size:11px; letter-spacing:0.14em; color: var(--parchment-dim); text-transform:uppercase; }
.spa-role-name { font-family: var(--font-display); font-size: 22px; color: var(--parchment); font-weight:600; }
.spa-role-desc { font-size: 13px; color: var(--parchment-dim); line-height:1.5; }
.spa-role-cta { margin-top: auto; display:flex; align-items:center; gap:6px; font-size:13px; font-weight:600; color: currentColor; }

@keyframes spaStampIn { from { opacity:0; transform: scale(.92) rotate(-1.5deg); } to { opacity:1; transform: scale(1) rotate(0); } }

/* ---------- auth ---------- */
.spa-auth-card {
  width:100%; max-width: 420px; background: var(--navy-900); border:1px solid var(--navy-700);
  border-radius: 16px; padding: 28px 26px; position:relative; animation: spaStampIn .4s ease both;
}
.spa-back-link { background:none; border:none; color: var(--parchment-dim); font-size:12px; cursor:pointer; margin-bottom:14px; padding:0; }
.spa-back-link:hover{ color: var(--marigold); }

.spa-tabs { display:flex; background: var(--navy-800); border-radius: 10px; padding:4px; margin-bottom:18px; }
.spa-tabs button { flex:1; padding:8px 0; border:none; background:none; color: var(--parchment-dim); border-radius:7px; cursor:pointer; font-size:13px; font-weight:600; }
.spa-tabs button.active { background: var(--marigold); color: var(--navy-950); }

.spa-form { display:flex; flex-direction:column; gap:14px; }
.spa-field { display:flex; flex-direction:column; gap:6px; font-size:12.5px; color: var(--parchment-dim); }
.spa-field-label { font-weight:600; letter-spacing:0.02em; }
.spa-input {
  background: var(--navy-800); border:1px solid var(--navy-700); color: var(--parchment);
  padding: 10px 12px; border-radius:8px; font-size:14px; width:100%; font-family: var(--font-body);
}
.spa-input:focus { outline:2px solid var(--marigold); outline-offset:1px; border-color: var(--marigold); }
.spa-input:disabled { opacity:0.6; }
textarea.spa-input { resize: vertical; }

.spa-btn {
  display:flex; align-items:center; justify-content:center; gap:8px;
  padding: 11px 16px; border-radius:9px; border:none; font-weight:700; font-size:14px; cursor:pointer;
  transition: filter .15s ease, transform .1s ease;
}
.spa-btn:active { transform: translateY(1px); }
.spa-btn-primary { background: var(--marigold); color: var(--navy-950); }
.spa-btn-primary:hover { filter: brightness(1.08); }
.spa-btn-ok { background: var(--teal); color: var(--navy-950); flex:1; }
.spa-btn-no { background: var(--rose); color: var(--navy-950); flex:1; }
.spa-btn:disabled { opacity:0.6; cursor:default; }

.spa-alert { padding:9px 12px; border-radius:8px; font-size:12.5px; }
.spa-alert.error { background: rgba(216,105,90,0.15); color:#F1A99C; border:1px solid rgba(216,105,90,0.4); }
.spa-alert.ok { background: rgba(63,167,150,0.15); color:#8FD6C8; border:1px solid rgba(63,167,150,0.4); }

/* ---------- dashboard shell ---------- */
.spa-dash { min-height:100vh; background: var(--navy-950); padding-bottom: 60px; }
.spa-navbar {
  display:flex; align-items:center; justify-content:space-between;
  padding: 14px 22px; border-bottom: 1px solid var(--navy-800); position:sticky; top:0;
  background: rgba(10,18,32,0.92); backdrop-filter: blur(6px); z-index: 20;
}
.spa-navbar-brand { display:flex; align-items:center; gap:10px; color: var(--marigold); font-family: var(--font-display); font-size:17px; font-weight:600; }
.spa-navbar-brand span { color: var(--parchment); }
.spa-navbar-right { display:flex; align-items:center; gap:14px; }
.spa-navbar-sub { color: var(--parchment-dim); font-size:12.5px; }
.spa-hamburger { background: var(--navy-800); border:1px solid var(--navy-700); color: var(--parchment); border-radius:8px; padding:8px; cursor:pointer; display:flex; }
.spa-hamburger:hover { border-color: var(--marigold); color: var(--marigold); }

.spa-tabbar { display:flex; gap:8px; padding: 16px 22px 0; flex-wrap:wrap; }
.spa-tabbar button {
  display:flex; align-items:center; gap:6px; background: var(--navy-800); border:1px solid var(--navy-700);
  color: var(--parchment-dim); padding:8px 14px; border-radius:20px; font-size:13px; cursor:pointer; font-weight:600;
}
.spa-tabbar button.active { background: var(--marigold); color: var(--navy-950); border-color: var(--marigold); }

.spa-toast {
  margin: 14px 22px 0; padding: 10px 14px; background: rgba(63,167,150,0.15);
  border:1px solid rgba(63,167,150,0.4); color:#8FD6C8; border-radius:8px; font-size:13px; animation: spaFade .3s ease;
}
@keyframes spaFade { from{ opacity:0; transform:translateY(-4px);} to{ opacity:1; transform:translateY(0);} }

.spa-panel-grid { display:grid; grid-template-columns: repeat(3, 1fr); gap:18px; padding: 18px 22px; }
@media (max-width: 900px){ .spa-panel-grid{ grid-template-columns: 1fr; } }
.spa-panel {
  background: var(--navy-900); border:1px solid var(--navy-800); border-radius:14px; padding:20px;
}
.spa-panel h3 { font-family: var(--font-display); font-size:16px; font-weight:600; margin:0 0 14px; color: var(--parchment); }
.spa-panel-center { display:flex; flex-direction:column; align-items:center; text-align:center; }
.spa-panel-wide { grid-column: 1 / -1; }

.spa-empty { color: var(--parchment-dim); font-size:13px; }

/* donut */
.spa-donut-wrap { position:relative; display:flex; align-items:center; justify-content:center; }
.spa-donut-arc { transition: stroke-dashoffset 1s cubic-bezier(.3,.9,.3,1); }
.spa-donut-center { position:absolute; display:flex; flex-direction:column; align-items:center; }
.spa-donut-num { font-family: var(--font-display); font-size: 26px; font-weight:700; color: var(--parchment); }
.spa-donut-label { font-size:11px; color: var(--parchment-dim); text-transform:uppercase; letter-spacing:0.08em; }

.spa-mini-stats { display:flex; gap:18px; margin-top:16px; flex-wrap:wrap; justify-content:center; }
.spa-mini-stats div { display:flex; flex-direction:column; align-items:center; font-size:11px; color: var(--parchment-dim); }
.spa-mini-stats span { font-family: var(--font-mono); font-size:16px; color: var(--marigold); font-weight:600; }

/* tables */
.spa-table { width:100%; border-collapse: collapse; font-size:13.5px; }
.spa-table th { text-align:left; color: var(--parchment-dim); font-weight:600; font-size:11.5px; text-transform:uppercase; letter-spacing:0.06em; padding: 8px 10px; border-bottom:1px solid var(--navy-700); }
.spa-table td { padding: 10px 10px; border-bottom:1px solid var(--navy-800); color: var(--parchment); }
.spa-timetable-scroll { overflow-x:auto; }
.spa-timetable td.spa-tt-empty { color: var(--parchment-dim); }

.spa-pill { display:inline-flex; align-items:center; gap:5px; padding:3px 9px; border-radius:20px; font-size:12px; font-weight:600; }
.spa-pill.ok { background: rgba(63,167,150,0.16); color:#8FD6C8; }
.spa-pill.no { background: rgba(216,105,90,0.16); color:#F1A99C; }
.spa-pill.grade { background: rgba(227,164,56,0.16); color: var(--marigold); }

/* drawer */
.spa-drawer-backdrop { position:fixed; inset:0; background: rgba(0,0,0,0); pointer-events:none; transition: background .25s ease; z-index:40; }
.spa-drawer-backdrop.open { background: rgba(0,0,0,0.5); pointer-events:auto; }
.spa-drawer {
  position:fixed; top:0; right:0; height:100vh; width: 300px; max-width: 84vw;
  background: var(--navy-900); border-left: 1px solid var(--navy-700);
  transform: translateX(100%); transition: transform .3s cubic-bezier(.3,.9,.3,1); z-index:50;
  display:flex; flex-direction:column; padding: 22px 18px;
}
.spa-drawer.open { transform: translateX(0); }
.spa-drawer-head { display:flex; align-items:center; gap:12px; padding-bottom:18px; border-bottom:1px solid var(--navy-800); margin-bottom:14px; }
.spa-drawer-avatar { width:40px; height:40px; border-radius:50%; background: var(--marigold); color: var(--navy-950); display:flex; align-items:center; justify-content:center; }
.spa-drawer-name { font-weight:700; font-size:14px; color: var(--parchment); }
.spa-drawer-sub { font-size:12px; color: var(--parchment-dim); font-family: var(--font-mono); }
.spa-drawer-nav { display:flex; flex-direction:column; gap:6px; }
.spa-drawer-nav button {
  display:flex; align-items:center; gap:10px; background:none; border:none; color: var(--parchment);
  padding: 11px 8px; border-radius:8px; font-size:13.5px; cursor:pointer; text-align:left;
}
.spa-drawer-nav button:hover { background: var(--navy-800); }
.spa-nav-chevron { margin-left:auto; opacity:0.5; }
.spa-drawer-logout { margin-top:12px; color: var(--rose) !important; border-top:1px solid var(--navy-800); padding-top:14px !important; }

/* modal */
.spa-modal-backdrop { position:fixed; inset:0; background: rgba(0,0,0,0.55); display:flex; align-items:center; justify-content:center; z-index:60; padding:20px; animation: spaFade .2s ease; }
.spa-modal { background: var(--navy-900); border:1px solid var(--navy-700); border-radius:16px; padding:26px; position:relative; max-width: 420px; width:100%; animation: spaStampIn .3s ease; }
.spa-modal-close { position:absolute; top:14px; right:14px; }
.spa-icon-btn { background: var(--navy-800); border:1px solid var(--navy-700); color: var(--parchment); border-radius:8px; padding:6px; cursor:pointer; display:flex; }
.spa-modal-form h3 { font-family: var(--font-display); margin: 0 0 16px; font-size:18px; }
.spa-modal-form .spa-field { margin-bottom:2px; }
.spa-modal-form .spa-btn { margin-top: 8px; }

/* ID card */
.spa-idcard {
  background: linear-gradient(160deg, var(--navy-800), var(--navy-950));
  border: 1px solid var(--navy-700); border-radius: 14px; padding: 22px 20px 16px;
  position:relative; overflow:hidden;
}
.spa-idcard-notch { position:absolute; top:0; left:50%; transform:translateX(-50%); width:60px; height:8px; background: var(--navy-950); border-radius:0 0 8px 8px; }
.spa-idcard-head { display:flex; align-items:center; gap:10px; color: var(--marigold); margin-bottom:18px; margin-top:8px; }
.spa-idcard-inst { font-family: var(--font-display); font-size:13px; color: var(--parchment); letter-spacing:0.02em; }
.spa-idcard-sub { font-size:10.5px; color: var(--parchment-dim); }
.spa-idcard-body { display:flex; gap:16px; }
.spa-idcard-avatar { width:64px; height:64px; border-radius:10px; background: var(--marigold); color: var(--navy-950); display:flex; align-items:center; justify-content:center; font-family: var(--font-display); font-weight:700; font-size:22px; flex-shrink:0; }
.spa-idcard-name { font-family: var(--font-display); font-size:17px; font-weight:600; color: var(--parchment); margin-bottom:8px; }
.spa-idcard-row { display:flex; justify-content:space-between; gap:10px; font-size:12px; color: var(--parchment-dim); padding: 3px 0; border-bottom: 1px dashed var(--navy-700); }
.spa-idcard-row b { color: var(--parchment); font-family: var(--font-mono); font-weight:600; font-size:12px; }
.spa-idcard-barcode { display:flex; gap:2px; align-items:flex-end; height:26px; margin-top:18px; }
.spa-idcard-barcode span { display:block; height:100%; background: var(--parchment-dim); opacity:0.6; }

/* faculty extras */
.spa-search-row { display:flex; align-items:center; gap:10px; background: var(--navy-800); border:1px solid var(--navy-700); border-radius:9px; padding: 4px 12px; color: var(--parchment-dim); margin-bottom:14px; }
.spa-search-row .spa-input { background:none; border:none; padding:8px 0; }
.spa-roster { display:flex; flex-wrap:wrap; gap:8px; }
.spa-roster-chip { background: var(--navy-800); border:1px solid var(--navy-700); color: var(--parchment); font-family: var(--font-mono); font-size:12.5px; padding:7px 12px; border-radius:8px; cursor:pointer; }
.spa-roster-chip.active { background: var(--marigold); color: var(--navy-950); border-color: var(--marigold); }
.spa-attendance-actions { display:flex; gap:12px; margin-bottom:16px; }
.spa-marks-form { display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap; }
.spa-marks-form select.spa-input { flex:1; min-width:160px; }
.spa-marks-form input.spa-input { width:110px; }
`;
