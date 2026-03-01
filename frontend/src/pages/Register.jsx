// src/pages/Register.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Box, Paper, Typography, TextField, Button } from "@mui/material";
import api, { attachToken } from "../axios";
import { useUser } from "../context/UserContext";

function Register() {
  const [formUsername, setFormUsername] = useState("");
  const [password, setPassword] = useState("");
  const { setusername, setToken } = useUser();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formUsername.trim() || !password.trim()) {
      alert("Enter username and password");
      return;
    }
    try {
      // 1) register
      await api.post("/auth/register", {
        username: formUsername,
        password,
      });
      // 2) login immediately
      const res = await api.post("/auth/login", {
        username: formUsername,
        password,
      });
      const { access_token } = res.data;
      setToken(access_token);
      attachToken(access_token);
      setusername(formUsername.trim());
      navigate("/"); // JoinScreen
    } catch (err) {
      console.error(err);
      alert("Register failed. Username may already exist.");
    }
  };

  return (
    <Paper
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        width: "100vw",
        backgroundColor: "grey.100",
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          alignItems: "center",
          padding: 4,
          borderRadius: 2,
          backgroundColor: "white",
          boxShadow: 3,
          minWidth: 330,
        }}
      >
        <Typography variant="h4" sx={{ color: "primary.main" }}>
          Register
        </Typography>
        <TextField
          label="Username"
          fullWidth
          value={formUsername}
          onChange={(e) => setFormUsername(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          fullWidth
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" variant="contained" color="primary" fullWidth>
          Register
        </Button>
        <Typography variant="caption">
          Already have an account? <Link to="/login">Login</Link>
        </Typography>
      </Box>
    </Paper>
  );
}

export default Register;
