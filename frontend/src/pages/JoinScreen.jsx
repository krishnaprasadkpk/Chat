import React from 'react'
import { useState } from 'react'
import {useNavigate} from 'react-router-dom'
import { Box, Paper, Typography, TextField, Button, Dialog, DialogTitle, DialogContent, DialogActions }  from '@mui/material'
import { useUser } from '../context/UserContext'

function makeRoomId(){
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function JoinScreen() {
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinInput, setJoinInput] = useState("");

  const navigate = useNavigate();
  const {setusername, setRoom} = useUser();

  const ensureName = () => {
    if(!name.trim()){
      alert("Please enter your name");
      return false;
    }
    setusername(name.trim());
    return true;
  }

  const handleCreateRoom = () => {
    if(!ensureName()) return;
    const id=makeRoomId();
    setRoomId(id);
    setRoom(id);
    navigate(`/chat/${id}`)
  };

  const handleOpenJoin = () => {
    if(!ensureName()) return;
    setJoinInput("");
    setJoinOpen(true);
  };

  
  const handleJoinSubmit = async (e) =>{
    e.preventDefault();
    const id = joinInput.trim().toUpperCase();
    if(!id) return;
    try{
      const res= await fetch(`http://${window.location.hostname}:8000/rooms/${id}/exists`);
      const data = await res.json();
      console.log(data);
      if(!data.exists){
        alert("Room does not exist");
        return;
      }
    } catch (err){
      alert("Unable to verify Room. Try again");
      return;
    }
    setRoom(id);
    setRoomId(id);
    setJoinOpen(false);
    navigate(`/chat/${id}`)
  };

  return (
    <>
      <Paper
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',           // full viewport height
          width: '100vw',            // full viewport width
          backgroundColor: 'grey.100',
        }}
        // component="form"
        // onSubmit={handleJoinSubmit}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,                 // space between elements
            alignItems: 'center',
            padding: 4,
            borderRadius: 2,
            backgroundColor: 'white',
            boxShadow: 3,
            minWidth: 330,
          }}
        >
          <Typography variant="h4" sx={{ color: 'primary.main' }}>
            Start Chat
          </Typography>
          <TextField label="Your Name" variant="outlined" 
            value={name}
            onChange={(e)=>setName(e.target.value)}
            fullWidth
          />
          <Box sx={{
            display: 'flex',
            gap: 2,
            width: "100%",
            mt: 1,
            justifyContent: "space-around"

          }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleCreateRoom}
              fullWidth
            >
              Create Room
            </Button>
            <Button variant="contained" color="primary" onClick={handleOpenJoin} fullWidth>
              Join Room
            </Button>
          </Box>
          
        </Box>
      </Paper>

      {/* Join Room Dialog */}
      <Dialog open={joinOpen} onClose={() => setJoinOpen(false)}>
        <DialogTitle>Join Room</DialogTitle>
        <form onSubmit = {handleJoinSubmit}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Enter Room ID"
              fullWidth
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)} 
            />
          </DialogContent>
          <DialogActions sx={{ px:3, pb:2 }}>
            <Button onClick={() => setJoinOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Join</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
    
  )
}

export default JoinScreen
