import React, { useState, useEffect } from "react";

const API = "http://localhost:5000/api";

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ email: "", password: "" });
  const [courseForm, setCourseForm] = useState({ title: "", description: "" });

  const login = async () => {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (data.token) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("token", data.token);
    } else {
      alert(data.error || "Login failed");
    }
  };

  const fetchCourses = async () => {
    if (!token) return;
    const res = await fetch(`${API}/courses`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setCourses(data);
  };

  const addCourse = async () => {
    if (!token) return;
    const res = await fetch(`${API}/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(courseForm)
    });
    const data = await res.json();
    if (data._id) {
      setCourses([...courses, data]);
      setCourseForm({ title: "", description: "" });
    } else {
      alert(data.error || "Failed to add course");
    }
  };

  const logout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("token");
  };

  useEffect(() => {
    if (token) {
      // Optionally, fetch user info here if needed
      fetchCourses();
    }
  }, [token]);

  if (!user) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Login</h2>
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
        />
        <br />
        <button onClick={login}>Login</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>
        Welcome {user.name} ({user.role})
      </h2>
      <button onClick={logout}>Logout</button>

      <h3>Courses</h3>
      <ul>
        {courses.map((c) => (
          <li key={c._id}>
            <b>{c.title}</b> - {c.description} (Teacher: {c.teacher?.name || "N/A"})
          </li>
        ))}
      </ul>

      {(user.role === "teacher" || user.role === "admin") && (
        <div>
          <h3>Add Course</h3>
          <input
            type="text"
            placeholder="Title"
            value={courseForm.title}
            onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
          />
          <br />
          <input
            type="text"
            placeholder="Description"
            value={courseForm.description}
            onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
          />
          <br />
          <button onClick={addCourse}>Add Course</button>
        </div>
      )}
    </div>
  );
}