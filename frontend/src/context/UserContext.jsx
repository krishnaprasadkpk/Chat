import { createContext, useContext, useState } from "react";

const UserContext = createContext();

export function UserProvider({ children }) {
    const [username, setusername] = useState("");
    const [token, setToken] = useState("")
    const [room, setRoom] = useState("")
    return (
        <UserContext.Provider value={{ username, setusername, token, setToken, room, setRoom }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    return useContext(UserContext);
}