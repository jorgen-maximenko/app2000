import {pasient, problemer} from '../data/testdata.js'
import {Link} from 'react-router-dom'
function Problemoversikt({ rolle }){
    const pasientensProblemer = problemer.filter((problem) => problem.pasientId===pasient.id)
    return(
        <div className='container'>
            <h1>{rolle === 'lege' ? 'Problemoversikt' : 'Mine helseproblemer'}</h1>
            <h2> {pasient.navn}</h2>
            
        {rolle === 'lege' && <button className="btn btn-primary mb-3">Registrer nytt problem</button>}
         <table className="table"> 
            <thead>
            <tr>
             <th>Problem</th>
             <th> ICD-10</th>
             <th> Status </th>
             <th> Startdato</th>
             <th> Sluttdato</th>
            </tr>
            </thead>
            <tbody>
            {pasientensProblemer.map((problem)=> 
            <tr key={problem.id}>
                 <td>
                    <Link to ={`/problem/${problem.id}`}>{problem.tittel} </Link>
                    
                </td>
                 <td>{problem.icd10}</td>
                
                 <td>
                    <span className={problem.status==='aktiv'? 'badge text-bg-success': 'badge text-bg-secondary'}>
                        {problem.status}
                        
                    </span>
                </td>

                 <td>{problem.startdato}</td>
                 <td>{problem.sluttdato}</td>
            
            </tr>
      
        )}
        </tbody>
        </table>
      
        

         </div>
    )

}




export default Problemoversikt
