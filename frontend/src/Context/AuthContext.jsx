import { createContext, useContext, useState } from "react";

import {
    loginUser,
    setAuthToken,
    clearAuthToken,
} from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);

    const [token, setToken] = useState(
        localStorage.getItem("token")
    );

    const login = async (email, password) => {

        const response = await loginUser(
            email,
            password
        );

        const { token, user } = response.data;

        console.log("LOGIN TOKEN:", token);

        setToken(token);
        setUser(user);

        setAuthToken(token);

        return response.data;
    };

    const logout = () => {

        setToken(null);
        setUser(null);

        clearAuthToken();
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};