import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Brand } from "./components/Brand.jsx";

const navigationItems = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "appointments", label: "Appointments", icon: "▣" },
  { id: "schedule", label: "Daily schedule", icon: "◷" },
  { id: "patients", label: "Patients", icon: "♧" },
];
const statuses = ["pending", "contacted", "scheduled", "cancelled"];

function localDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function localDateTimeValue(value) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function displayDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "Not scheduled";
  return new Intl.DateTimeFormat("en-IN", options).format(new Date(value));
}

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: "same-origin",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  if (response.status === 204) return null;
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The clinic server returned an invalid response. Please try again later.");
  }
  if (!response.ok) throw new Error(result.error || "Something went wrong. Please try again.");
  return result;
}

function SignIn({ onSignedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const staff = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onSignedIn(staff);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="staff-login grid min-h-screen place-items-center">
      <a className="staff-login-back" href="/">← Back to clinic website</a>
      <section className="staff-login-card">
        <span className="staff-login-mark" aria-hidden="true">✳</span>
        <p className="eyebrow"><span className="eyebrow-line" /> STAFF PORTAL</p>
        <h1>Welcome <em>back.</em></h1>
        <p className="staff-login-copy">Sign in to manage bookings, patient records, and the clinic schedule.</p>
        <form className="staff-form" onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className="staff-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit" disabled={busy}>{busy ? "Signing in..." : "Sign in"} <span aria-hidden="true">↗</span></button>
        </form>
      </section>
    </main>
  );
}

function MetricCard({ label, value, note, icon }) {
  return (
    <article className="metric-card">
      <span className="metric-icon" aria-hidden="true">{icon}</span>
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function AppointmentItem({ appointment, patients, onUpdate, compact = false }) {
  const [scheduleValue, setScheduleValue] = useState(localDateTimeValue(appointment.scheduledAt));
  const [duration, setDuration] = useState(appointment.durationMinutes || 45);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setScheduleValue(localDateTimeValue(appointment.scheduledAt));
  }, [appointment.scheduledAt]);

  async function saveSchedule() {
    setMessage("");
    try {
      await onUpdate(appointment._id, {
        scheduledAt: scheduleValue ? new Date(scheduleValue).toISOString() : null,
        durationMinutes: Number(duration),
      });
      setMessage("Schedule saved");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function setStatus(event) {
    try {
      await onUpdate(appointment._id, { status: event.target.value });
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function setPatient(event) {
    try {
      await onUpdate(appointment._id, { patientId: event.target.value || null });
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <article className={`appointment-item${compact ? " appointment-item-compact" : ""}`}>
      <div className="appointment-person">
        <span className="patient-avatar" aria-hidden="true">{appointment.name?.trim().charAt(0).toUpperCase() || "P"}</span>
        <span><strong>{appointment.name}</strong><small>{appointment.phone}</small></span>
      </div>
      <div className="appointment-reason"><small>REQUEST</small><strong>{appointment.reason}</strong>{appointment.homeVisitRequested && <span className="home-badge">Home visit</span>}</div>
      <div className="appointment-preferred"><small>PREFERRED</small><strong>{displayDate(appointment.scheduledAt || appointment.preferredDate)}</strong><span>{appointment.scheduledAt ? new Date(appointment.scheduledAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : appointment.preferredTime}</span></div>
      <div className="appointment-actions">
        <label className="staff-field-label">Status
          <select value={appointment.status} onChange={setStatus} aria-label={`Status for ${appointment.name}`}>
            {statuses.map((status) => <option key={status} value={status} disabled={status === "scheduled" && !appointment.scheduledAt}>{status}</option>)}
          </select>
        </label>
        {!compact && (
          <details className="schedule-editor">
            <summary>{appointment.scheduledAt ? "Edit schedule" : "Set schedule"}</summary>
            <div className="schedule-fields">
              <label>Date &amp; time<input type="datetime-local" value={scheduleValue} onChange={(event) => setScheduleValue(event.target.value)} /></label>
              <label>Minutes<input type="number" min="15" max="180" step="15" value={duration} onChange={(event) => setDuration(event.target.value)} /></label>
              <label>Patient record
                <select value={appointment.patientId?._id || appointment.patientId || ""} onChange={setPatient}>
                  <option value="">Not linked</option>
                  {patients.map((patient) => <option key={patient._id} value={patient._id}>{patient.name}</option>)}
                </select>
              </label>
              <button type="button" className="button button-dark" onClick={saveSchedule}>Save schedule</button>
              {message && <small className="schedule-message" role="status">{message}</small>}
            </div>
          </details>
        )}
      </div>
    </article>
  );
}

function PatientManager({ patients, onCreate, onUpdate, onDelete, busy }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return patients.filter((patient) => !query || `${patient.name} ${patient.phone} ${patient.email}`.toLowerCase().includes(query));
  }, [patients, search]);

  async function savePatient(event) {
    event.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      if (editing?._id) await onUpdate(editing._id, data);
      else await onCreate(data);
      setEditing(null);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removePatient(patient) {
    if (!window.confirm(`Delete the patient record for ${patient.name}?`)) return;
    setError("");
    try {
      await onDelete(patient._id);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="patient-manager">
      <div className="patient-toolbar">
        <label className="search-field"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patients by name or phone" /></label>
        <button className="button button-dark" type="button" onClick={() => setEditing({})}>+ Add patient</button>
      </div>
      {editing && (
        <form className="patient-editor" onSubmit={savePatient}>
          <div className="patient-editor-heading"><strong>{editing._id ? "Edit patient details" : "Add patient details"}</strong><button type="button" aria-label="Close form" onClick={() => setEditing(null)}>×</button></div>
          <div className="patient-form-grid">
            <label>Full name<input name="name" defaultValue={editing.name || ""} required minLength="2" maxLength="80" /></label>
            <label>Phone<input name="phone" type="tel" defaultValue={editing.phone || ""} required /></label>
            <label>Email (optional)<input name="email" type="email" defaultValue={editing.email || ""} /></label>
            <label>Date of birth (optional)<input name="dateOfBirth" type="date" defaultValue={editing.dateOfBirth ? localDateValue(new Date(editing.dateOfBirth)) : ""} /></label>
            <label>Emergency contact (optional)<input name="emergencyContact" defaultValue={editing.emergencyContact || ""} maxLength="100" /></label>
          </div>
          {error && <p className="staff-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit" disabled={busy}>Save patient</button>
        </form>
      )}
      {error && !editing && <p className="staff-error" role="alert">{error}</p>}
      {filteredPatients.length === 0 ? <div className="empty-state"><span>♧</span><strong>No patient records yet</strong><p>Add a patient record or try another search.</p></div> : (
        <div className="patients-table-wrap">
          <table className="patients-table">
            <thead><tr><th>Patient</th><th>Phone</th><th>Email</th><th>Date of birth</th><th>Emergency contact</th><th>Actions</th></tr></thead>
            <tbody>{filteredPatients.map((patient) => (
              <tr key={patient._id}>
                <td><strong>{patient.name}</strong></td><td>{patient.phone}</td><td>{patient.email || "—"}</td>
                <td>{patient.dateOfBirth ? displayDate(patient.dateOfBirth) : "—"}</td><td>{patient.emergencyContact || "—"}</td>
                <td><div className="table-actions"><button type="button" onClick={() => setEditing(patient)}>Edit</button><button type="button" onClick={() => removePatient(patient)}>Delete</button></div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ClinicWorkspace({ staff, onSignOut }) {
  const [tab, setTab] = useState("overview");
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedDate, setSelectedDate] = useState(localDateValue());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [appointmentData, patientData] = await Promise.all([
        apiRequest("/api/staff/appointments"),
        apiRequest("/api/staff/patients"),
      ]);
      setAppointments(appointmentData);
      setPatients(patientData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function updateAppointment(id, changes) {
    const updated = await apiRequest(`/api/staff/appointments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
    setAppointments((items) => items.map((item) => item._id === id ? updated : item));
  }

  async function createPatient(data) {
    const created = await apiRequest("/api/staff/patients", { method: "POST", body: JSON.stringify(data) });
    setPatients((items) => [...items, created].sort((a, b) => a.name.localeCompare(b.name)));
  }

  async function updatePatient(id, data) {
    const updated = await apiRequest(`/api/staff/patients/${id}`, { method: "PATCH", body: JSON.stringify(data) });
    setPatients((items) => items.map((item) => item._id === id ? updated : item));
  }

  async function deletePatient(id) {
    await apiRequest(`/api/staff/patients/${id}`, { method: "DELETE" });
    setPatients((items) => items.filter((item) => item._id !== id));
  }

  const todayAppointments = appointments.filter((appointment) => {
    return appointment.scheduledAt &&
      appointment.status === "scheduled" &&
      localDateValue(new Date(appointment.scheduledAt)) === selectedDate;
  });
  const pendingCount = appointments.filter((appointment) => appointment.status === "pending").length;
  const scheduledCount = appointments.filter((appointment) => appointment.status === "scheduled").length;

  return (
    <div className="clinic-dashboard grid min-h-screen">
      <aside className="dashboard-sidebar">
        <Brand />
        <div className="sidebar-clinic-label">CLINIC MANAGEMENT</div>
        <nav className="dashboard-nav" aria-label="Clinic management">
          {navigationItems.map((item) => (
            <button type="button" key={item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>
              <span aria-hidden="true">{item.icon}</span>{item.label}
              {item.id === "appointments" && pendingCount > 0 && <small>{pendingCount}</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="staff-avatar">{staff.email.charAt(0).toUpperCase()}</div>
          <span><strong>{staff.email}</strong><small>Clinic staff</small></span>
          <button type="button" aria-label="Sign out" onClick={onSignOut}>↗</button>
        </div>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <a className="dashboard-mobile-brand" href="/">KASHVI <span>CLINIC</span></a>
          <span className="dashboard-date">{displayDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
          <a className="dashboard-public-link" href="/">View clinic website ↗</a>
        </header>
        <div className="dashboard-content">
          <div className="dashboard-heading">
            <div><p className="dashboard-kicker">KASHVI PHYSIOTHERAPY CLINIC</p><h1>{navigationItems.find((item) => item.id === tab)?.label}</h1></div>
            {tab === "schedule" && <label className="date-picker-label">Schedule for <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></label>}
            <button className="refresh-button" type="button" onClick={refresh} disabled={loading}>↻ Refresh</button>
          </div>
          {error && <div className="dashboard-alert" role="alert"><span>{error}</span><button type="button" onClick={refresh}>Retry</button></div>}
          {loading ? <div className="dashboard-loading">Loading clinic records…</div> : (
            <>
              {tab === "overview" && (
                <>
                  <div className="metric-grid">
                    <MetricCard label="Total patients" value={patients.length} note="Patient records" icon="♧" />
                    <MetricCard label="Appointment requests" value={appointments.length} note={`${pendingCount} awaiting follow-up`} icon="▣" />
                    <MetricCard label="Scheduled visits" value={scheduledCount} note="Confirmed appointments" icon="◷" />
                    <MetricCard label="Today's schedule" value={todayAppointments.length} note={displayDate(new Date(), { day: "numeric", month: "short" })} icon="✳" />
                  </div>
                  <section className="dashboard-panel">
                    <div className="panel-heading"><div><p className="dashboard-kicker">NEEDS ATTENTION</p><h2>New appointment requests</h2></div><button type="button" className="panel-link" onClick={() => setTab("appointments")}>View all →</button></div>
                    {appointments.filter((item) => item.status === "pending").length === 0 ? <div className="empty-inline">You’re all caught up. New booking requests will appear here.</div> : appointments.filter((item) => item.status === "pending").slice(0, 5).map((appointment) => <AppointmentItem key={appointment._id} appointment={appointment} patients={patients} onUpdate={updateAppointment} compact />)}
                  </section>
                  <section className="dashboard-panel">
                    <div className="panel-heading"><div><p className="dashboard-kicker">UP NEXT</p><h2>Today’s appointments</h2></div><button type="button" className="panel-link" onClick={() => setTab("schedule")}>Open schedule →</button></div>
                    {todayAppointments.length === 0 ? <div className="empty-inline">No appointments on the schedule for today.</div> : todayAppointments.map((appointment) => <AppointmentItem key={appointment._id} appointment={appointment} patients={patients} onUpdate={updateAppointment} compact />)}
                  </section>
                </>
              )}
              {tab === "appointments" && (
                <section className="dashboard-panel">
                  <div className="panel-heading"><div><p className="dashboard-kicker">BOOKING MANAGEMENT</p><h2>All appointment requests</h2></div><span className="panel-count">{appointments.length} total</span></div>
                  {appointments.length === 0 ? <div className="empty-state"><span>▣</span><strong>No appointments yet</strong><p>New requests from the clinic website will show up here.</p></div> : appointments.map((appointment) => <AppointmentItem key={appointment._id} appointment={appointment} patients={patients} onUpdate={updateAppointment} />)}
                </section>
              )}
              {tab === "schedule" && (
                <section className="dashboard-panel">
                  <div className="panel-heading"><div><p className="dashboard-kicker">DAILY VIEW</p><h2>{displayDate(new Date(`${selectedDate}T00:00:00`), { weekday: "long", day: "numeric", month: "long" })}</h2></div><span className="panel-count">{todayAppointments.length} visits</span></div>
                  {todayAppointments.length === 0 ? <div className="empty-state"><span>◷</span><strong>No visits scheduled</strong><p>Set a date and time from an appointment request to add it to the schedule.</p></div> : todayAppointments.map((appointment) => <AppointmentItem key={appointment._id} appointment={appointment} patients={patients} onUpdate={updateAppointment} />)}
                </section>
              )}
              {tab === "patients" && <section className="dashboard-panel patient-panel"><div className="panel-heading"><div><p className="dashboard-kicker">PATIENT DIRECTORY</p><h2>Patient records</h2></div><span className="panel-count">{patients.length} patients</span></div><PatientManager patients={patients} onCreate={createPatient} onUpdate={updatePatient} onDelete={deletePatient} busy={loading} /></section>}
            </>
          )}
          <p className="dashboard-privacy">Patient records are private clinic information. Sign out when leaving this device.</p>
        </div>
      </main>
    </div>
  );
}

export default function ClinicDashboard() {
  const [staff, setStaff] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    apiRequest("/api/auth/status")
      .then((result) => {
        if (result.authenticated) setStaff({ email: result.email });
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  async function signOut() {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      setStaff(null);
    } catch (error) {
      window.alert(error.message);
    }
  }

  if (checking) return <main className="staff-login"><p className="dashboard-loading">Checking staff session…</p></main>;
  if (!staff) return <SignIn onSignedIn={setStaff} />;
  return <ClinicWorkspace staff={staff} onSignOut={signOut} />;
}
