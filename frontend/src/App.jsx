import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import {AuthProvider,useAuth} from "./Context/AuthContext";
import Search from "./components/dashboard/Search";
import ExplorePost from "./components/explore/ExplorePost";



function ProtectedRoute({ children }) {

    const { token } = useAuth();

    console.log("PROTECTED TOKEN:", token);

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
}


function App() {

    return (

        <AuthProvider>

            <BrowserRouter>

                <Routes>

                    <Route
                        path="/"
                        element={<Login />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/signup"
                        element={<Signup />}
                    />
                    
                    <Route path="/search" 
                    element={ <ProtectedRoute> 
                        <Search />
                     </ProtectedRoute> }/>
                      
                      <Route
    path="/explore/:postId"
    element={
        <ProtectedRoute>
            <ExplorePost />
        </ProtectedRoute>
    }
/>

                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
    path="/profile/:userId"
    element={
        <ProtectedRoute>
            <Profile />
        </ProtectedRoute>
    }
/>

                </Routes>

            </BrowserRouter>

        </AuthProvider>

    );
}


export default App;