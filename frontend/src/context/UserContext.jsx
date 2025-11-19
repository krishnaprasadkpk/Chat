import { createContext, useContext, useState } from "react";

const UserContext = createContext();

export function UserProvider({children}){
    const[username, setusername]=useState("");
    const[room, setRoom] = useState("")
    return(
        <UserContext.Provider value={{username, setusername, room, setRoom}}>
            {children}
        </UserContext.Provider>    
    );
}

export function useUser(){
    return useContext(UserContext);
}