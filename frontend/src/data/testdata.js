export const pasient = {
  id: 1,
  navn: "Kari Nordmann",
  fodselsdato: "1968-04-12",
  telefon: "912 34 567",
  epost: "kari.nordmann@example.com",
  allergier: ["Penicillin"]
}

export const problemer = [
  { id: 1, pasientId: 1, tittel: "Diabetes type 2", icd10: "E11", status: "aktiv", startdato: "2021-03-15", sluttdato: null },
  { id: 2, pasientId: 1, tittel: "Høyt blodtrykk", icd10: "I10", status: "aktiv", startdato: "2022-09-01", sluttdato: null },
  { id: 3, pasientId: 1, tittel: "Astma", icd10: "J45", status: "aktiv", startdato: "2015-05-20", sluttdato: null },
  { id: 4, pasientId: 1, tittel: "Korsryggsmerter", icd10: "M54.5", status: "inaktiv", startdato: "2023-01-10", sluttdato: "2023-04-02" }
]

export const notater = [
  { id: 1, problemId: 1, dato: "2021-03-15", forfatter: "Dr. Hansen", rolle: "Lege", tekst: "Forhøyet blodsukker. Starter med Metformin." },
  { id: 2, problemId: 1, dato: "2024-10-02", forfatter: "Dr. Hansen", rolle: "Lege", tekst: "Stabilt blodsukker. Fortsetter samme behandling." },
  { id: 3, problemId: 2, dato: "2022-09-01", forfatter: "Dr. Hansen", rolle: "Lege", tekst: "Blodtrykk 155/95 ved tre målinger. Starter med Amlodipin." },
  { id: 4, problemId: 3, dato: "2015-05-20", forfatter: "Dr. Berg", rolle: "Lege", tekst: "Pustebesvær ved anstrengelse. Får inhalator ved behov." },
  { id: 5, problemId: 4, dato: "2023-04-02", forfatter: "Dr. Hansen", rolle: "Lege", tekst: "Smertene er borte. Problemet avsluttes." }
]

export const medisiner = [
  { id: 1, problemId: 1, navn: "Metformin", dose: "500 mg", administrasjon: "Tablett, 2 ganger daglig", startdato: "2021-03-15", sluttdato: null },
  { id: 2, problemId: 2, navn: "Amlodipin", dose: "5 mg", administrasjon: "Tablett, 1 gang daglig", startdato: "2022-09-01", sluttdato: null },
  { id: 3, problemId: 3, navn: "Salbutamol", dose: "0,1 mg", administrasjon: "Inhalasjon ved behov", startdato: "2015-05-20", sluttdato: null },
  { id: 4, problemId: 4, navn: "Ibuprofen", dose: "400 mg", administrasjon: "Tablett ved behov", startdato: "2023-01-10", sluttdato: "2023-04-02" }
]

export const dokumenter = [
  { id: 1, problemId: 1, tittel: "Epikrise fra diabetespoliklinikk", type: "Epikrise", dato: "2021-04-20", sammendrag: "Nyoppdaget diabetes type 2. Opplæring gitt." },
  { id: 2, problemId: 3, tittel: "Lungefunksjonstest", type: "Prøvesvar", dato: "2015-06-03", sammendrag: "Funn forenlig med lett astma." }
]
