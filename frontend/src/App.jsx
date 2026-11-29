// Laget av Naga
import {Routes, Route, Link} from 'react-router-dom'
import Startside from './pages/Startside.jsx'
import Problemoversikt from './pages/Problemer.jsx'

function App (){
  return (
    <div className='container'>
<nav className="navbar navbar-expand bg-light px-3">
  <Link className="nav-link  me-3"  to='/'>Hjem siden</Link>  
  
  <Link className="nav-link me-3 " to='/Problemoversikt'>Problemoversikt</Link>
  </nav>

  <Routes>
    <Route path='/' element={<Startside/>}></Route>
    <Route path='/Problemoversikt' element={<Problemoversikt/>}></Route>
  </Routes>
  </div>
)
}

export default App