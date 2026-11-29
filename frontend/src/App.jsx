// Laget av Naga
import {Routes, Route, Link} from 'react-router-dom'
import Startside from './pages/Startside.jsx'
import Problemoversikt from './pages/Problemoversikt.jsx'
import Problemdetalje from './pages/ProblemDetalj.jsx'
import {useState} from 'react'

function App (){
  const [rolle, setRolle] = useState('lege')
  
  return (
    <div className='container'>
<nav className="navbar navbar-expand bg-light px-3">
  <Link className="nav-link  me-3"  to='/'>Hjem siden</Link>  
  
  <Link className="nav-link me-3 " to='/Problemoversikt'>Problemoversikt</Link>
  <span className="ms-auto">Rolle: {rolle}</span>
  <button className="btn btn-outline-primary btn-sm ms-2" onClick={() => setRolle('lege')}>
  Lege
</button>
<button className="btn btn-outline-primary btn-sm ms-2" onClick={() => setRolle('pasient')}>
  Pasient
</button>
  </nav>

  <Routes>
    <Route path='/' element={<Startside/>}></Route>
    <Route path="/Problemoversikt" element={<Problemoversikt rolle={rolle} />} />
    <Route path="/problem/:id" element={<Problemdetalje rolle={rolle} />} />
  </Routes>
  </div>
)
}

export default App