import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import Header from './comp/Header';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import IncidentList from './pages/home/incidentsList';
import IncidentDetail from './pages/incidents/incidentsDetails';
import IncidentForm from './pages/Forms/incidentsForm';

function App() {
  return (
    <Router>
      <Header/>
        <Routes>
          <Route path="/" element={<IncidentList />}/>
          <Route path="/incidents/:id" element={<IncidentDetail/>}/>
          <Route path="/incidents/new" element={<IncidentForm />} />
          <Route path="/incidents/edit/:id" element={<IncidentForm />} />
        </Routes>
    </Router>
  );
}

export default App;