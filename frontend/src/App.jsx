// Laget av Naga
import { pasient } from './data/testdata.js'
import {problemer} from './data/testdata.js'
function APP(){
  console.log(pasient)
  console.log(problemer)
  
  return(
    <div className="container mt-4">
      <h1>Problemorientert pasientjournal</h1>
      <p>Skoleprosjekt ved USN, ikke en ekte journalløsning</p>
      
      </div>
  )
}

export default APP