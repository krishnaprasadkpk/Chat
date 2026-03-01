import { useState, useEffect, useRef, use } from 'react';
import { Box, Typography, Paper, TextField, Button } from '@mui/material'
import { useUser } from '../context/UserContext'
import { useParams } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid';

function ChatRoom() {

    const { roomId } = useParams();
    const { username, token } = useUser();
    const [messages, setMessages] = useState([]);

    const [input, setInput] = useState("");
    const ws = useRef(null);
    const messagesEndRef = useRef(null);

    const [typingUsers, setTypingUsers] = useState({});
    const isTypingRef = useRef(false)
    const typingTimeoutRef = useRef(null)
    const lastSentTypingRef = useRef(false)

    const [members, setMembers] = useState([]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(
        () => {
            scrollToBottom();
        }, [messages]
    );

    useEffect(() => {
        if (!roomId || !token) return;
        ws.current = new WebSocket(`ws://${window.location.hostname}:8000/ws/chat/${roomId}?token=${encodeURIComponent(token)}`);

        ws.current.onopen = (e) => {
            console.log("connected");
        };
        ws.current.onmessage = (e) => {
            try {
                const data = JSON.parse(e.data);
                if (data.type === 'message' || data.type === 'system') {
                    setMessages((prev) => [...prev, data]);
                } else if (data.type === 'members') {
                    setMembers(data.users || []);
                    return;
                }
                else if (data.type === 'typing') {
                    setTypingUsers((prev) => {
                        const copy = { ...prev };
                        if (data.typing) {
                            copy[data.username] = true;
                        } else {
                            delete copy[data.username]
                        }
                        return copy;

                    });
                }
                else if (data.type === 'ack') {
                    console.log('ack', data);
                } else {
                    console.warn("unknown message type", data);
                }

            }
            catch {
                console.error("invalid message", e.data)
            }
        };
        ws.current.onclose = (e) => {
            console.log("disconnected");
        };
        return () => {
            if (ws.current) ws.current.close();
        };
    }, [roomId, username, token]);

    const sendTyping = (typing) => {
        if (!ws.current || ws.current.readyState != WebSocket.OPEN) return;
        if (lastSentTypingRef.current === typing) return;
        lastSentTypingRef.current = typing;
        const payload = { "type": 'typing', typing };
        ws.current.send(JSON.stringify(payload));
    }

    const handleInputChange = (e) => {
        setInput(e.target.value);

        if (!isTypingRef.current) {
            isTypingRef.current = true;
            sendTyping(true);
        }
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            isTypingRef.current = false;
            sendTyping(false);
        }, 1000);
    };

    const sendMessage = (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        if (!ws.current || ws.current.readyState != WebSocket.OPEN) return;
        const clientId = uuidv4();
        const message = {
            type: "message",
            id: clientId,
            text: input.trim(),
        };
        ws.current.send(JSON.stringify(message));
        setInput("");

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }
        isTypingRef.current = false;
        sendTyping(false);
    };

    const typingIndicator = () => {
        const names = Object.keys(typingUsers).filter((n) => n !== username);
        if (names.length === 0) return '';
        if (names.length === 1) return `${names[0]} is typing...`;
        if (names.length === 2) return `${names[0]} and ${names[1]} are typing...`;
        return `${names[0]} and ${names.length - 1} others are typing...`;
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', backgroundColor: 'grey.100' }}>
            <Box sx={{ textAlign: "center", py: 2, fontWeight: "bold", backgroundColor: "primary.main" }}>
                <Typography variant="h6" color='white'>Room: {roomId}</Typography>
                <Typography
                    variant="caption"
                    sx={{
                        fontSize: "0.7rem",
                        opacity: 0.8,
                        display: "block",
                        mt: 0.5,
                        color: "primary.text"
                    }}
                >
                    {members.join(", ")}
                </Typography>
            </Box>
            {/* Message area */}
            <Box sx={{ flex: 1, p: 2, overflowY: "auto" }}>
                {messages.map((msg, i) => {
                    const isSystem = msg.type === "system"

                    const isOwnMessage = msg.username === username;

                    return (
                        <Box key={i}
                            sx={{
                                display: "flex",
                                justifyContent: isOwnMessage ? "flex-end" : isSystem ? "center" : "flex-start"
                            }}
                        >
                            <Paper
                                elevation={1}
                                sx={{
                                    my: 1,
                                    py: 1.5,
                                    borderRadius: 2,
                                    maxWidth: "70%",
                                    px: 1.5,
                                    backgroundColor: isOwnMessage ? "primary.light" : isSystem ? "secondary.main" : "white"

                                }}
                            >
                                {isSystem ? (
                                    <Typography variant="caption" fontStyle="italic">
                                        {msg.username} {msg.event}
                                    </Typography>
                                ) : (
                                    <>
                                        <Typography variant="caption" color="primary" fontWeight="bold">
                                            {msg.username}
                                        </Typography>
                                        <Typography variant="body1">{msg.text}</Typography>
                                        {/* Time indicator */}
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                fontSize: "0.5rem",
                                                color: isOwnMessage ? "grey.600" : "grey.500",
                                                display: "block",
                                                marginTop: "3px",
                                                textAlign: isOwnMessage ? "right" : "left"
                                            }}
                                        >
                                            {new Date(msg.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Typography>
                                    </>
                                )}
                                {/* <Typography variant="caption" sx={{
                                fontWeight: "bold",
                                color: isOwnMessage ? "black" : "primary.main"
                            }}>{sender}</Typography>
                            <Typography variant="body1" sx={{
                                color: isOwnMessage ? "light black" : "black"
                            }}>{messageText}</Typography> */}
                            </Paper>

                        </Box>
                    );
                })}
                <div ref={messagesEndRef} />
            </Box>

            {/* Typing indicator */}
            <Box sx={{ px: 2, py: 0.5, minHeight: 28 }}>
                <Typography variant="caption" color="text.secondary">
                    {typingIndicator()}
                </Typography>
            </Box>

            {/* input area */}
            <Box
                component="form"
                onSubmit={sendMessage}
                sx={{
                    display: "flex",
                    p: 2,
                    bgcolor: "white",
                    borderTop: "1px solid",
                    borderColor: "grey.300",
                }}
            >
                <TextField
                    fullWidth
                    value={input}
                    onChange={handleInputChange}
                    placeholder="Type your message..."
                    variant="outlined"
                    size="small"
                />
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    sx={{ ml: 2 }}
                >
                    Send
                </Button>
            </Box>
        </Box>
    )
}

export default ChatRoom
