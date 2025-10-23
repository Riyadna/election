import ForgotPassword from './Pages/ForgotPassword';
import Login from './Pages/Login';
import Signup from './Pages/Signup';
import SelectCountry from './SeatAllocate/SelectCountry';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import StartPage from './SeatAllocate/StartPage';
import NumberOfDistrict from './SeatAllocate/NumberOfDistrict';
import DistrictName from './SeatAllocate/DistrictName';
import SeatCount from './SeatAllocate/SeatCount';
import PartyCount from './SeatAllocate/PartyCount';
import SelectDistrict from './SeatAllocate/SelectDistrict';
import ValidVote from './SeatAllocate/ValidVote';
import PartyVote from './SeatAllocate/PartyVote';
import FinalSeat from './SeatAllocate/FinalSeat';
import Summary from './SeatAllocate/Summary';

function App() {
  return (
    <Router>
      <Routes>
        <Route path='/' element={<Login />} />
        <Route path='/signup' element={<Signup />} />
        <Route path='/forgotPassword' element={<ForgotPassword />} />
        <Route path='/SelectCountry' element={<SelectCountry />} />
        <Route path='/startPage' element={<StartPage />} />
        <Route path='/numberOfDistrict' element={<NumberOfDistrict />} />
        <Route path='/districtName' element={<DistrictName />} />
        <Route path='/seatCount' element={<SeatCount/>}/>
        <Route path='/partyCount' element={<PartyCount/>}/>
        <Route path='/selectDistrict' element={<SelectDistrict/>}/>
        <Route path='/validVote' element={<ValidVote/>}/>
        <Route path='/partyVote' element={<PartyVote/>}/>
        <Route path='/finalSeat' element={<FinalSeat/>}/>
        <Route path='/summary' element={<Summary/>}/>
    
      </Routes>
    </Router>
  )
}

export default App