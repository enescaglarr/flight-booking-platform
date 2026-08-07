import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import UserDashboard from "./pages/UserDashboard";
import BookFlight from "./pages/BookFlight";
import BookFlightDetails from "./pages/BookFlightDetails";
import AllViews from "./pages/AllViews";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route index element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/all-views" element={<AllViews />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/book" element={<BookFlight />} />
          <Route path="/book/details" element={<BookFlightDetails />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
