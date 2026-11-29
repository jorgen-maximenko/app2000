import { useParams } from "react-router-dom"
import {problemer,notater,medisiner,dokumenter,pasient} from "../data/testdata.js"


function Problemdetalje({ rolle }){
    const {id} = useParams()
    const problemMatch = problemer.find((problem) => problem.id === Number(id))
    const pasientNotater = notater.filter((notat)=> notat.problemId === problemMatch.id)
 
    const pasientMedisiner = medisiner.filter((medisin) => medisin.problemId === problemMatch.id)
    const pasientDokument = dokumenter.filter((document)=> document.problemId === problemMatch.id)
   
    return (
  <div className="container">
    <h1>{problemMatch.tittel}</h1>
    <p>
      {problemMatch.icd10}
      <span className={problemMatch.status === 'aktiv' ? 'badge text-bg-success ms-2' : 'badge text-bg-secondary ms-2'}>
        {problemMatch.status}
      </span>
    </p>
    {rolle === 'lege' && <button className="btn btn-primary btn-sm mb-3">Skriv nytt notat</button>}
    {rolle === 'pasient' && <p className="text-muted">Dette er din egen journal. Kontakt legen din hvis noe er feil.</p>}

    <h3 className="mt-4">Notater</h3>
    <table className="table">
      <thead>
        <tr>
          <th>Dato</th>
          <th>Forfatter</th>
          <th>Notat</th>
        </tr>
      </thead>
      <tbody>
        {pasientNotater.map((notat) => (
          <tr key={notat.id}>
            <td>{notat.dato}</td>
            <td>{notat.forfatter}</td>
            <td>{notat.tekst}</td>
          </tr>
        ))}
      </tbody>
    </table>

    <h3 className="mt-4">Medisiner</h3>
    <table className="table">
      <thead>
        <tr>
          <th>Navn</th>
          <th>Dose</th>
          <th>Administrasjon</th>
          <th>Startdato</th>
          <th>Sluttdato</th>
        </tr>
      </thead>
      <tbody>
        {pasientMedisiner.map((medisin) => (
          <tr key={medisin.id}>
            <td>{medisin.navn}</td>
            <td>{medisin.dose}</td>
            <td>{medisin.administrasjon}</td>
            <td>{medisin.startdato}</td>
            <td>{medisin.sluttdato}</td>
          </tr>
        ))}
      </tbody>
    </table>

    <h3 className="mt-4">Dokumenter</h3>
    <table className="table">
      <thead>
        <tr>
          <th>Tittel</th>
          <th>Type</th>
          <th>Dato</th>
          <th>Sammendrag</th>
        </tr>
      </thead>
      <tbody>
        {pasientDokument.map((dokument) => (
          <tr key={dokument.id}>
            <td>{dokument.tittel}</td>
            <td>{dokument.type}</td>
            <td>{dokument.dato}</td>
            <td>{dokument.sammendrag}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

export default Problemdetalje