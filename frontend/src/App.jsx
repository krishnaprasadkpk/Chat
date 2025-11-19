import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import JoinScreen from './pages/JoinScreen'
import ChatRoom from './pages/ChatRoom'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom'
import { UserProvider } from './context/UserContext'

function App() {

  return (
    <UserProvider>
      <Routes>
        <Route path="/" element={<JoinScreen />} />
        <Route path="/chat/:roomId" element={<ChatRoom />} />
      </Routes>
    </UserProvider>
    // <JoinScreen />
    // <ChatRoom />
  )
}

export default App
