import { useState, useEffect } from "react";
import HostelAuthPage from "./HostelAuthPage";
import StudentDashboard from "./StudentDashboard";
import ManagerDashboard from "./ManagerDashboard";
import { INITIAL_MEALS, INITIAL_COMPLAINTS, STUDENT } from "./components/mockData";
import { apiLogin, apiRegister, apiGetState, apiPutState, getToken, setToken } from "./api";

const SHARED_KEY = "moonmoon.hostel.shared.v1";

function loadSharedData() {
  try {
    const raw = localStorage.getItem(SHARED_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage error
  }
  return {
    students: [],
    complaints: INITIAL_COMPLAINTS,
    roomChanges: [],
    visitors: [],
    meals: INITIAL_MEALS,
    notices: [
      {
        id: 1,
        title: "Water supply maintenance on Saturday",
        date: "2026-10-29",
        priority: "High priority",
        content: "Water will be off from 10:00 AM to 2:00 PM for tank cleaning.",
      },
    ],
  };
}

export default function App() {
  const [userRole, setUserRole] = useState(null);
  const [sharedData, setSharedData] = useState(loadSharedData);

  useEffect(() => {
    try {
      localStorage.setItem(SHARED_KEY, JSON.stringify(sharedData));
    } catch {
      // ignore storage error
    }
  }, [sharedData]);

  // Apply the logged-in student's identity to the shared STUDENT object used across the student pages
  const applyUser = (user) => {
    if (user?.role === "student") {
      const name = user.fullName || STUDENT.name;
      Object.assign(STUDENT, {
        name,
        id: user.identifier || STUDENT.id,
        initials: name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || STUDENT.initials,
      });
    }
  };

  // After login: load hostel data stored on the server (if any) so it survives browser changes
  const loadServerState = async () => {
    try {
      const { data } = await apiGetState();
      if (data) {
        localStorage.setItem(SHARED_KEY, JSON.stringify(data));
        setSharedData(data);
      } else {
        await apiPutState(JSON.parse(localStorage.getItem(SHARED_KEY) || JSON.stringify(sharedData)));
      }
    } catch {
      // server unavailable: keep working with local data
    }
  };

  const finishAuth = async (res) => {
    setToken(res.token);
    applyUser(res.user);
    await loadServerState();
    setUserRole(res.user.role);
  };

  const handleLogin = async (credentials) => {
    try {
      await finishAuth(await apiLogin(credentials));
    } catch (err) {
      if (err.status) throw err; // server answered (wrong password etc.)
      setUserRole(credentials.role); // server not running: offline demo mode
    }
  };

  const handleRegister = async (data) => {
    try {
      await finishAuth(await apiRegister(data));
    } catch (err) {
      if (err.status) throw err;
      applyUser({ role: data.role, fullName: data.fullName, identifier: data.identifier });
      setUserRole(data.role);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUserRole(null);
  };

  // Mirror the shared hostel data to the SQLite database through the API
  useEffect(() => {
    if (!userRole || !getToken()) return;
    let last = localStorage.getItem(SHARED_KEY);
    const timer = setInterval(() => {
      const raw = localStorage.getItem(SHARED_KEY);
      if (raw && raw !== last) {
        last = raw;
        apiPutState(JSON.parse(raw)).catch(() => {});
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [userRole]);

  const handleAddComplaint = (c) => {
    setSharedData((prev) => ({
      ...prev,
      complaints: [c, ...(prev.complaints || [])],
    }));
  };

  const handleAddRoomChange = (r) => {
    setSharedData((prev) => ({
      ...prev,
      roomChanges: [r, ...(prev.roomChanges || [])],
    }));
  };

  const handleAddVisitor = (v) => {
    setSharedData((prev) => ({
      ...prev,
      visitors: [v, ...(prev.visitors || [])],
    }));
  };

  const handleUpdateProfile = (updatedProfile) => {
    setSharedData((prev) => ({
      ...prev,
      studentProfile: { ...(prev.studentProfile || {}), ...updatedProfile },
    }));
  };

  return (
    <div key={userRole || "auth"}>
      {userRole === "manager" ? (
        <ManagerDashboard
          onLogout={handleLogout}
          sharedData={sharedData}
          onSyncSharedData={(next) => setSharedData(next)}
        />
      ) : userRole === "student" ? (
        <StudentDashboard
          onLogout={handleLogout}
          sharedData={sharedData}
          onSubmitComplaint={handleAddComplaint}
          onSubmitRoomChange={handleAddRoomChange}
          onAddVisitor={handleAddVisitor}
          onUpdateProfile={handleUpdateProfile}
          onPayNow={(item) => console.log("Paid:", item)}
        />
      ) : (
        <HostelAuthPage
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      )}
    </div>
  );
}