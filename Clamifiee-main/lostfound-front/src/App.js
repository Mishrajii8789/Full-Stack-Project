import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css';
import CustomCursor from './Components/CustomCursor';
import LandingPage from './Components/Landing/LandingPage';
import LoginPage from './Components/LoginComponents/LoginPage';
import RegisterUser from './Components/LoginComponents/RegisterUser';
import AdminMenu from './Components/LoginComponents/AdminMenu';
import StudentMenu from './Components/LoginComponents/StudentMenu';
import LostItemEntry from './Components/ItemComponent/LostItemEntry';
import LostItemReport from './Components/ItemComponent/LostItemReport';
import FoundItemEntry from './Components/ItemComponent/FoundItemEntry';
import FoundItemReport from './Components/ItemComponent/FoundItemReport';
import ChatMessage from "./Components/MessageComponents/ChatMessage";
import StudentList from './Components/LoginComponents/StudentList';
import Dummys from './Components/ItemComponent/Dummy';
import MatchItemSearch from "./Components/ItemComponent/MatchItemSearch";
import MatchItemList from "./Components/ItemComponent/MatchItemList";
import AdminDashboard from './Components/Admin/AdminDashboard';

function App() {
  return (
    <div className="App custom-cursor-active">
      <CustomCursor />
      <BrowserRouter>
        <Routes>
          <Route path="/"                    element={<LandingPage />} />
          <Route path='/login'               element={<LoginPage />} />
          <Route path='/Register'            element={<RegisterUser />} />
          <Route path='/AdminMenu'           element={<AdminMenu />} />
          <Route path='/StudentMenu'         element={<StudentMenu />} />
          <Route path='/LostItemEntry'       element={<LostItemEntry />} />
          <Route path='/LostItemReport'      element={<LostItemReport />} />
          <Route path='/FoundItemEntry'      element={<FoundItemEntry />} />
          <Route path='/FoundItemReport'     element={<FoundItemReport />} />
          <Route path='/ChatMessage'         element={<ChatMessage />} />
          <Route path='/StudentList'         element={<StudentList />} />
          <Route path='/AdminDashboard'      element={<AdminDashboard />} />
          <Route path='/Dummy/:pid'          element={<Dummys />} />
          <Route path="/MatchItemSearch/:id" element={<MatchItemSearch />} />
          <Route path="/MatchItemList"       element={<MatchItemList />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
