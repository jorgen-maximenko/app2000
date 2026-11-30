import { useEffect, useMemo, useRef, useState } from 'react'
import mockData from './data/mockData.json'

const roles = [
  { id: 'doctor', label: 'Lege' },
  { id: 'patient', label: 'Pasient' },
  { id: 'nurse', label: 'Sykepleier' },
  { id: 'admin', label: 'Administrator' },
]

const patientsStorageKey = 'app2000-prototype-patients'
const usersStorageKey = 'app2000-prototype-users'
const appointmentsStorageKey = 'app2000-prototype-appointments'

const demoMedicationDiagnosis = {
  'p-1001': { 'Metformin 500 mg': 'd-1', 'Amlodipin 5 mg': 'd-2' },
  'p-1002': { 'Salbutamol inhalator': 'd-4' },
}

const demoPatientDocuments = {
  'p-1001': [
    { id: 'doc-1', title: 'Sammendrag fra fastlege', date: '2025-10-08', fileType: 'PDF' },
    { id: 'doc-2', title: 'Blodprøvesvar', date: '2025-08-19', fileType: 'PDF' },
  ],
  'p-1002': [
    { id: 'doc-3', title: 'Røntgenrapport', date: '2025-06-12', fileType: 'PDF' },
  ],
}

function migratePatient(patient) {
  const problems = (patient.problems ?? []).map((problem) => ({
    ...problem,
    medications: (problem.medications ?? []).map((medication, index) => typeof medication === 'string'
      ? { id: `med-${problem.id}-${index}`, text: medication, status: 'Aktiv' }
      : { ...medication, id: medication.id ?? `med-${problem.id}-${index}`, status: medication.status ?? 'Aktiv' }),
  }))
  const unassignedMedications = [...(patient.unassignedMedications ?? [])]
  for (const medication of patient.medications ?? []) {
    const diagnosisId = demoMedicationDiagnosis[patient.id]?.[medication]
    const diagnosis = problems.find((problem) => problem.id === diagnosisId)
    if (diagnosis) diagnosis.medications.push({ id: `med-${diagnosis.id}-${diagnosis.medications.length}`, text: medication, status: 'Aktiv' })
    else unassignedMedications.push(medication)
  }
  const documents = Array.isArray(patient.documents)
    ? patient.documents
    : (demoPatientDocuments[patient.id] ?? []).map((document) => ({ ...document }))
  return { ...patient, problems, unassignedMedications, documents, medications: undefined }
}

function loadPatients() {
  try {
    const savedPatients = window.localStorage.getItem(patientsStorageKey)
    if (savedPatients) {
      const parsedPatients = JSON.parse(savedPatients)
      if (Array.isArray(parsedPatients)) return parsedPatients.map(migratePatient)
    }
  } catch {
    // Use the bundled demo data when local storage is unavailable or invalid.
  }

  return JSON.parse(JSON.stringify(mockData.patients)).map(migratePatient)
}

function loadUsers() {
  try {
    const savedUsers = window.localStorage.getItem(usersStorageKey)
    if (savedUsers) {
      const parsedUsers = JSON.parse(savedUsers)
      if (Array.isArray(parsedUsers)) return parsedUsers.map((user) => ({ ...user, isActive: user.isActive !== false }))
    }
  } catch {
    // Start with an empty mock user list when local storage is unavailable or invalid.
  }

  return []
}

function loadAppointments() {
  try {
    const savedAppointments = window.localStorage.getItem(appointmentsStorageKey)
    if (savedAppointments) {
      const parsedAppointments = JSON.parse(savedAppointments)
      if (Array.isArray(parsedAppointments)) return parsedAppointments
    }
  } catch {
    // Use the bundled demo appointments when local storage is unavailable or invalid.
  }

  return JSON.parse(JSON.stringify(mockData.appointments))
}

function formatDate(value) {
  if (!value) return 'Ikke oppgitt'
  return new Intl.DateTimeFormat('no-NO', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00`))
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat('no-NO', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(value))
}

function todayISO() {
  return new Intl.DateTimeFormat('sv-SE').format(new Date())
}

function formatShortDate(value) {
  return new Intl.DateTimeFormat('no-NO', { day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00`))
}

function PencilIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8" />
    <path d="m10 14 9.2-9.2a2 2 0 0 1 2.8 2.8L12.8 16.8 9 18z" />
  </svg>
}

function TrashIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="m19 6-1 14H6L5 6" />
    <path d="M10 11v5M14 11v5" />
  </svg>
}

function App() {
  const [role, setRole] = useState('doctor')
  const [activePage, setActivePage] = useState('patients')
  const [patients, setPatients] = useState(loadPatients)
  const [appointments, setAppointments] = useState(loadAppointments)
  const [users, setUsers] = useState(loadUsers)
  const [selectedPatientId, setSelectedPatientId] = useState(() => patients[0]?.id)
  const [search, setSearch] = useState('')
  const [showUserForm, setShowUserForm] = useState(false)
  const [userNotice, setUserNotice] = useState('')
  const [userRoleDraft, setUserRoleDraft] = useState('doctor')
  const [showPatientForm, setShowPatientForm] = useState(false)
  const [patientNotice, setPatientNotice] = useState('')
  const [showProblemForm, setShowProblemForm] = useState(false)
  const [problemNotice, setProblemNotice] = useState('')
  const [endingProblemId, setEndingProblemId] = useState(null)
  const [addingMedicationProblemId, setAddingMedicationProblemId] = useState(null)
  const [editingMedication, setEditingMedication] = useState(null)
  const [medicationDraft, setMedicationDraft] = useState('')
  const [notingProblemId, setNotingProblemId] = useState(null)
  const [editingJournalNoteId, setEditingJournalNoteId] = useState(null)
  const [previewDocument, setPreviewDocument] = useState(null)
  const [documentNotice, setDocumentNotice] = useState('')
  const [editingDocumentId, setEditingDocumentId] = useState(null)
  const [documentTitleDraft, setDocumentTitleDraft] = useState('')
  const [editingContactInfo, setEditingContactInfo] = useState(false)
  const [contactInfoNotice, setContactInfoNotice] = useState('')
  const [showAppointmentForm, setShowAppointmentForm] = useState(false)
  const [appointmentNotice, setAppointmentNotice] = useState('')
  const previewDialogRef = useRef(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(patientsStorageKey, JSON.stringify(patients))
    } catch {
      // The prototype remains usable for this session if local storage is unavailable.
    }
  }, [patients])

  useEffect(() => {
    try {
      window.localStorage.setItem(usersStorageKey, JSON.stringify(users))
    } catch {
      // The prototype remains usable for this session if local storage is unavailable.
    }
  }, [users])

  useEffect(() => {
    try {
      window.localStorage.setItem(appointmentsStorageKey, JSON.stringify(appointments))
    } catch {
      // The prototype remains usable for this session if local storage is unavailable.
    }
  }, [appointments])

  useEffect(() => {
    const dialog = previewDialogRef.current
    if (!dialog) return

    function handleDialogClose() {
      setPreviewDocument(null)
    }

    dialog.addEventListener('close', handleDialogClose)
    if (!dialog.open) dialog.showModal()
    return () => dialog.removeEventListener('close', handleDialogClose)
  }, [previewDocument])

  const visiblePatients = useMemo(() => {
    const rolePatients = role === 'patient' ? patients.slice(0, 1) : patients
    const query = search.trim().toLocaleLowerCase('no-NO')
    return rolePatients.filter((patient) => patient.name.toLocaleLowerCase('no-NO').includes(query))
  }, [patients, role, search])

  const selectedPatient = visiblePatients.find((patient) => patient.id === selectedPatientId) ?? visiblePatients[0]
  const roleName = roles.find((item) => item.id === role)?.label ?? 'Lege'

  function changeRole(nextRole) {
    setRole(nextRole)
    setActivePage('patients')
    setShowAppointmentForm(false)
    setAppointmentNotice('')
    setSearch('')
    setShowUserForm(false)
    setUserNotice('')
    setUserRoleDraft('doctor')
    setShowPatientForm(false)
    setPatientNotice('')
    setEndingProblemId(null)
    setAddingMedicationProblemId(null)
    setEditingMedication(null)
    setMedicationDraft('')
    setNotingProblemId(null)
    setEditingJournalNoteId(null)
    setDocumentNotice('')
    setEditingDocumentId(null)
    setDocumentTitleDraft('')
    setEditingContactInfo(false)
    setContactInfoNotice('')
    if (nextRole === 'patient') setSelectedPatientId(patients[0]?.id)
  }

  function addAppointment(event) {
    event.preventDefault()
    if (!['doctor', 'admin'].includes(role)) return

    const formData = new FormData(event.currentTarget)
    const patientId = String(formData.get('appointment-patient') ?? '')
    const date = String(formData.get('appointment-date') ?? '')
    const time = String(formData.get('appointment-time') ?? '')
    const reason = String(formData.get('appointment-reason') ?? '').trim()
    if (!patients.some((patient) => patient.id === patientId) || !date || !time || !reason) return

    const newAppointment = { id: `appointment-${Date.now()}`, date, time, patientId, reason }
    setAppointments((currentAppointments) => [...currentAppointments, newAppointment]
      .sort((first, second) => `${first.date}T${first.time}`.localeCompare(`${second.date}T${second.time}`)))
    setAppointmentNotice('Avtalen er lagt til.')
    event.currentTarget.reset()
  }

  function addPatient(event) {
    event.preventDefault()
    if (role !== 'admin') return

    const formData = new FormData(event.currentTarget)
    const newPatient = {
      id: `p-${Date.now()}`,
      name: String(formData.get('patient-name') ?? '').trim(),
      birthDate: String(formData.get('patient-birth-date') ?? ''),
      phone: String(formData.get('patient-phone') ?? '').trim(),
      email: String(formData.get('patient-email') ?? '').trim(),
      allergies: [],
      problems: [],
      unassignedMedications: [],
      documents: [],
      history: [],
    }

    setPatients((currentPatients) => [...currentPatients, newPatient])
    setSelectedPatientId(newPatient.id)
    setSearch('')
    setShowPatientForm(false)
    setPatientNotice(`${newPatient.name} er lagt til.`)
    event.currentTarget.reset()
  }

  function addUser(event) {
    event.preventDefault()
    if (role !== 'admin') return

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('user-name') ?? '').trim()
    const email = String(formData.get('user-email') ?? '').trim()
    const userRole = String(formData.get('user-role') ?? '')
    if (!name || !email || !roles.some((item) => item.id === userRole)) return

    const birthDate = userRole === 'patient' ? String(formData.get('user-birth-date') ?? '') : ''
    const phone = userRole === 'patient' ? String(formData.get('user-phone') ?? '').trim() : ''
    if (userRole === 'patient' && (!birthDate || !phone)) return

    if (users.some((user) => String(user.email ?? '').toLocaleLowerCase('no-NO') === email.toLocaleLowerCase('no-NO'))) {
      setUserNotice('En bruker med denne e-postadressen finnes allerede.')
      return
    }

    const createdAt = Date.now()
    const patientId = userRole === 'patient' ? `p-${createdAt}` : undefined
    setUsers((currentUsers) => [...currentUsers, { id: `u-${createdAt}`, name, email, role: userRole, isActive: true, ...(patientId && { patientId }) }])
    if (patientId) {
      const newPatient = {
        id: patientId,
        name,
        birthDate,
        phone,
        email,
        allergies: [],
        problems: [],
        unassignedMedications: [],
        documents: [],
        history: [],
      }
      setPatients((currentPatients) => [...currentPatients, newPatient])
      setSelectedPatientId(patientId)
    }
    setUserNotice(patientId ? `${name} er lagt til som bruker og pasient.` : `${name} er lagt til.`)
    setUserRoleDraft('doctor')
    event.currentTarget.reset()
  }

  function deactivateUser(userId) {
    if (role !== 'admin') return
    setUsers((currentUsers) => currentUsers.map((user) => (
      user.id === userId ? { ...user, isActive: false } : user
    )))
  }

  function saveContactInfo(event) {
    event.preventDefault()
    if (!selectedPatient || !['doctor', 'patient'].includes(role)) return

    const formData = new FormData(event.currentTarget)
    const phone = String(formData.get('contact-phone') ?? '').trim()
    const email = String(formData.get('contact-email') ?? '').trim()
    if (!phone || !email) return

    setPatients((currentPatients) => currentPatients.map((patient) => (
      patient.id === selectedPatient.id ? { ...patient, phone, email } : patient
    )))
    setEditingContactInfo(false)
    setContactInfoNotice('Kontaktinformasjonen er lagret.')
  }

  function addPatientDocument(event) {
    event.preventDefault()
    if (!selectedPatient || role !== 'doctor') return

    const formData = new FormData(event.currentTarget)
    const title = String(formData.get('document-title') ?? '').trim()
    if (!title) {
      setDocumentNotice('Skriv inn et dokumentnavn før du lagrer.')
      return
    }

    const newDocument = {
      id: `doc-${Date.now()}`,
      title,
      date: todayISO(),
      fileType: 'PDF',
    }
    const historyEvent = {
      id: `h-${Date.now()}`,
      type: 'patient-document-added',
      occurredAt: new Date().toISOString(),
      actor: roleName,
      documentTitle: title,
    }
    setPatients((currentPatients) => currentPatients.map((patient) => (
      patient.id === selectedPatient.id
        ? {
            ...patient,
            documents: [...(patient.documents ?? []), newDocument],
            history: [...(patient.history ?? []), historyEvent],
          }
        : patient
    )))
    setDocumentNotice(`${title} er registrert.`)
    event.currentTarget.reset()
  }

  function startEditingDocument(document) {
    if (role !== 'doctor') return
    setEditingDocumentId(document.id)
    setDocumentTitleDraft(document.title)
    setDocumentNotice('')
  }

  function cancelEditingDocument() {
    setEditingDocumentId(null)
    setDocumentTitleDraft('')
    setDocumentNotice('')
  }

  function saveDocumentTitle(event, patient, document) {
    event.preventDefault()
    if (role !== 'doctor') return

    const title = documentTitleDraft.trim()
    if (!title) {
      setDocumentNotice('Dokumentnavnet kan ikke være tomt.')
      return
    }

    const historyEvent = title === document.title ? null : {
      id: `h-${Date.now()}`,
      type: 'patient-document-renamed',
      occurredAt: new Date().toISOString(),
      actor: roleName,
      oldTitle: document.title,
      newTitle: title,
    }
    setPatients((currentPatients) => currentPatients.map((currentPatient) => (
      currentPatient.id === patient.id
        ? {
            ...currentPatient,
            documents: (currentPatient.documents ?? []).map((currentDocument) => (
              currentDocument.id === document.id ? { ...currentDocument, title } : currentDocument
            )),
            ...(historyEvent && { history: [...(currentPatient.history ?? []), historyEvent] }),
          }
        : currentPatient
    )))
    setPreviewDocument((currentDocument) => (
      currentDocument?.id === document.id ? { ...currentDocument, title } : currentDocument
    ))
    setDocumentNotice(`${title} er lagret.`)
    setEditingDocumentId(null)
    setDocumentTitleDraft('')
  }

  function addProblem(event) {
    event.preventDefault()
    if (!selectedPatient) return

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('problem-name') ?? '').trim()
    const since = String(formData.get('problem-date') ?? '')
    if (!name || !since) return

    const newProblem = {
      id: `d-${Date.now()}`,
      name,
      status: 'Aktiv',
      since,
    }
    const historyEvent = {
      id: `h-${Date.now()}`,
      type: 'diagnosis-created',
      occurredAt: new Date().toISOString(),
      actor: roleName,
      diagnosisId: newProblem.id,
      diagnosisName: newProblem.name,
      startDate: since,
    }

    setPatients((currentPatients) => currentPatients.map((patient) => (
      patient.id === selectedPatient.id
        ? { ...patient, problems: [...patient.problems, newProblem], history: [...(patient.history ?? []), historyEvent] }
        : patient
    )))
    setProblemNotice(`${name} er registrert.`)
    setShowProblemForm(false)
  }

  function endProblem(event, patient, problem) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const ended = String(formData.get('problem-end-date') ?? '')
    if (!ended) return
    if (ended < problem.since) {
      setProblemNotice('Sluttdato kan ikke være før startdato.')
      return
    }
    const historyEvent = {
      id: `h-${Date.now()}`,
      type: 'diagnosis-status-changed',
      occurredAt: new Date().toISOString(),
      actor: roleName,
      diagnosisId: problem.id,
      diagnosisName: problem.name,
      oldStatus: problem.status,
      newStatus: 'Avsluttet',
      endDate: ended,
    }

    setPatients((currentPatients) => currentPatients.map((currentPatient) => (
      currentPatient.id === patient.id
        ? {
            ...currentPatient,
            history: [...(currentPatient.history ?? []), historyEvent],
            problems: currentPatient.problems.map((currentProblem) => (
              currentProblem.id === problem.id
                ? { ...currentProblem, status: 'Avsluttet', ended }
                : currentProblem
            )),
          }
        : currentPatient
    )))
    setEndingProblemId(null)
    setProblemNotice(`${problem.name} er avsluttet.`)
  }

  function addJournalNote(event, patient, problem) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const text = String(formData.get('journal-note') ?? '').trim()
    if (!text) return

    const note = {
      id: `n-${Date.now()}`,
      text,
      createdAt: todayISO(),
    }
    const historyEvent = {
      id: `h-${Date.now()}`,
      type: 'journal-note-added',
      occurredAt: new Date().toISOString(),
      actor: roleName,
      diagnosisId: problem.id,
      diagnosisName: problem.name,
      noteId: note.id,
      text,
    }

    setPatients((currentPatients) => currentPatients.map((currentPatient) => (
      currentPatient.id === patient.id
        ? {
            ...currentPatient,
            history: [...(currentPatient.history ?? []), historyEvent],
            problems: currentPatient.problems.map((currentProblem) => (
              currentProblem.id === problem.id
                ? { ...currentProblem, notes: [...(currentProblem.notes ?? []), note] }
                : currentProblem
            )),
          }
        : currentPatient
    )))
    setNotingProblemId(null)
    setProblemNotice('Journalnotat lagret.')
  }

  function addMedication(event, patient, problem) {
    event.preventDefault()
    if (role !== 'doctor') return
    const formData = new FormData(event.currentTarget)
    const text = String(formData.get('medication') ?? '').trim()
    if (!text) {
      setProblemNotice('Legemiddeloppføringen kan ikke være tom.')
      return
    }

    const occurredAt = new Date().toISOString()
    const historyEvent = {
      id: `h-${Date.now()}`,
      type: 'medication-added',
      occurredAt,
      actor: roleName,
      medicationText: text,
      diagnosisId: problem.id,
      diagnosisName: problem.name,
    }

    setPatients((currentPatients) => currentPatients.map((currentPatient) => (
      currentPatient.id === patient.id
        ? {
            ...currentPatient,
            history: [...(currentPatient.history ?? []), historyEvent],
            problems: currentPatient.problems.map((currentProblem) => (
              currentProblem.id === problem.id
                ? { ...currentProblem, medications: [...(currentProblem.medications ?? []), { id: `med-${Date.now()}`, text, status: 'Aktiv' }] }
                : currentProblem
            )),
          }
        : currentPatient
    )))
    setAddingMedicationProblemId(null)
    setProblemNotice('Legemiddeloppføring lagret.')
  }

  function startEditingMedication(problem, index, medication) {
    if (role !== 'doctor') return
    setProblemNotice('')
    setEditingMedication({ problemId: problem.id, index })
    setMedicationDraft(medication)
  }

  function cancelEditingMedication() {
    setEditingMedication(null)
    setMedicationDraft('')
    setProblemNotice('')
  }

  function saveMedication(event, patient, problem, index, oldText) {
    event.preventDefault()
    if (role !== 'doctor') return

    const newText = medicationDraft.trim()
    if (!newText) {
      setProblemNotice('Legemiddeloppføringen kan ikke være tom.')
      return
    }

    const historyEvent = newText === oldText ? null : {
      id: `h-${Date.now()}`,
      type: 'medication-corrected',
      occurredAt: new Date().toISOString(),
      actor: roleName,
      diagnosisId: problem.id,
      diagnosisName: problem.name,
      oldMedicationText: oldText,
      newMedicationText: newText,
    }
    setPatients((currentPatients) => currentPatients.map((currentPatient) => (
      currentPatient.id === patient.id
        ? {
            ...currentPatient,
            ...(historyEvent && { history: [...(currentPatient.history ?? []), historyEvent] }),
            problems: currentPatient.problems.map((currentProblem) => (
              currentProblem.id === problem.id
                ? { ...currentProblem, medications: (currentProblem.medications ?? []).map((medication, medicationIndex) => medicationIndex === index ? { ...medication, text: newText } : medication) }
                : currentProblem
            )),
          }
        : currentPatient
    )))
    setEditingMedication(null)
    setMedicationDraft('')
    setProblemNotice(newText === oldText ? '' : 'Legemiddeloppføringen er rettet.')
  }

  function withdrawMedication(patient, problem, medication) {
    if (role !== 'doctor' || medication.status === 'Tilbaketrukket') return

    const occurredAt = new Date().toISOString()
    const historyEvent = {
      id: `h-${Date.now()}`,
      type: 'medication-withdrawn',
      occurredAt,
      actor: roleName,
      medicationText: medication.text,
      diagnosisId: problem.id,
      diagnosisName: problem.name,
    }

    setPatients((currentPatients) => currentPatients.map((currentPatient) => (
      currentPatient.id === patient.id
        ? {
            ...currentPatient,
            history: [...(currentPatient.history ?? []), historyEvent],
            problems: currentPatient.problems.map((currentProblem) => (
              currentProblem.id === problem.id
                ? { ...currentProblem, medications: (currentProblem.medications ?? []).map((currentMedication) => currentMedication.id === medication.id ? { ...currentMedication, status: 'Tilbaketrukket' } : currentMedication) }
                : currentProblem
            )),
          }
        : currentPatient
    )))
    setProblemNotice(`${medication.text} er trukket tilbake.`)
  }

  function editJournalNote(event, patient, problem, note) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const text = String(formData.get('journal-note-edit') ?? '').trim()
    if (!text) {
      setProblemNotice('Journalnotat kan ikke være tomt.')
      return
    }

    if (text === note.text) {
      setEditingJournalNoteId(null)
      return
    }

    const occurredAt = new Date().toISOString()
    const changedAt = todayISO()
    const revision = {
      id: `r-${Date.now()}`,
      oldText: note.text,
      newText: text,
      changedAt,
      occurredAt,
    }
    const historyEvent = {
      id: `h-${Date.now()}`,
      type: 'journal-note-corrected',
      occurredAt,
      actor: roleName,
      diagnosisId: problem.id,
      diagnosisName: problem.name,
      noteId: note.id,
      oldText: note.text,
      newText: text,
    }

    setPatients((currentPatients) => currentPatients.map((currentPatient) => (
      currentPatient.id === patient.id
        ? {
            ...currentPatient,
            history: [...(currentPatient.history ?? []), historyEvent],
            problems: currentPatient.problems.map((currentProblem) => (
              currentProblem.id === problem.id
                ? {
                    ...currentProblem,
                    notes: currentProblem.notes.map((currentNote) => (
                      currentNote.id === note.id
                        ? { ...currentNote, text, updatedAt: changedAt, revisions: [...(currentNote.revisions ?? []), revision] }
                        : currentNote
                    )),
                  }
                : currentProblem
            )),
          }
        : currentPatient
    )))
    setEditingJournalNoteId(null)
    setProblemNotice('Journalnotat rettet. Tidligere tekst er bevart i historikken.')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="App2000, til forsiden">
          <span className="brand-mark" aria-hidden="true">A</span>
          <span><strong>App2000</strong><small>Pasientjournal</small></span>
        </a>
        <div className="topbar-actions">
          <label className="role-control" htmlFor="role-select">
            <span>Vis som</span>
            <select id="role-select" className="form-select form-select-lg" value={role} onChange={(event) => changeRole(event.target.value)}>
              {roles.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </header>

      <div className="page-layout" id="top">
        <aside className="side-panel" aria-label="Hovedmeny">
          <p className="menu-heading">MENY</p>
          <button className={`side-link ${activePage === 'patients' ? 'active' : ''}`} type="button" onClick={() => setActivePage('patients')}>
            <span className="side-icon" aria-hidden="true">▦</span>
            {role === 'patient' ? 'Min journal' : 'Pasientoversikt'}
          </button>
          {['doctor', 'admin'].includes(role) && <button className={`side-link ${activePage === 'calendar' ? 'active' : ''}`} type="button" onClick={() => setActivePage('calendar')}>
            <span className="side-icon" aria-hidden="true">▤</span>
            {role === 'admin' ? 'Timebestilling' : 'Legekalender'}
          </button>}
        </aside>

        <main className="main-content">
          <div className={`page-heading ${role === 'patient' ? 'patient-page-heading' : ''}`}>
            <div>
              <h1>{role === 'admin' && activePage !== 'calendar' ? 'Administrasjon' : role === 'patient' ? 'Min journal' : activePage === 'calendar' && role === 'admin' ? 'Timebestilling' : activePage === 'calendar' ? 'Legekalender' : 'Pasientoversikt'}</h1>
            </div>
          </div>

          {['doctor', 'admin'].includes(role) && activePage === 'calendar' && <section className="appointments-panel card-panel" aria-labelledby="appointments-heading">
            <div className="section-heading">
              <div><h2 id="appointments-heading">Avtaler</h2><span className="muted">Demodata</span></div>
              <button className="btn btn-primary" type="button" onClick={() => { setShowAppointmentForm((visible) => !visible); setAppointmentNotice('') }} aria-expanded={showAppointmentForm}>+ Legg til avtale</button>
            </div>
            {appointmentNotice && <p className="appointment-notice" role="status" aria-live="polite">{appointmentNotice}</p>}
            {showAppointmentForm && <form className="appointment-form" onSubmit={addAppointment}>
              <div>
                <label className="form-label" htmlFor="appointment-patient">Pasient</label>
                <select className="form-select" id="appointment-patient" name="appointment-patient" defaultValue="" required>
                  <option value="" disabled>Velg pasient</option>
                  {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="appointment-date">Dato</label>
                <input className="form-control" id="appointment-date" name="appointment-date" type="date" required />
              </div>
              <div>
                <label className="form-label" htmlFor="appointment-time">Klokkeslett</label>
                <input className="form-control" id="appointment-time" name="appointment-time" type="time" required />
              </div>
              <div className="appointment-reason-field">
                <label className="form-label" htmlFor="appointment-reason">Årsak for legebesøk</label>
                <input className="form-control" id="appointment-reason" name="appointment-reason" type="text" required maxLength="200" placeholder="Hva gjelder timen?" />
              </div>
              <div className="appointment-form-actions">
                <button className="btn btn-primary" type="submit">Lagre avtale</button>
                <button className="btn btn-outline-secondary" type="button" onClick={() => { setShowAppointmentForm(false); setAppointmentNotice('') }}>Avbryt</button>
              </div>
            </form>}
            <div className="appointments-table-wrap">
              <table className="appointments-table">
                <thead><tr><th scope="col">Dato</th><th scope="col">Kl.</th><th scope="col">Pasient</th><th scope="col">Årsak for legebesøk</th></tr></thead>
                <tbody>
                  {appointments.map((appointment) => {
                    const patient = patients.find((item) => item.id === appointment.patientId)
                    return <tr key={appointment.id}>
                      <td><time dateTime={appointment.date}>{formatShortDate(appointment.date)}</time></td>
                      <td><time dateTime={`${appointment.date}T${appointment.time}`}>{appointment.time}</time></td>
                      <td>{patient?.name ?? 'Ukjent pasient'}</td>
                      <td>{appointment.reason || 'Ikke oppgitt'}</td>
                    </tr>
                  })}
                </tbody>
              </table>
            </div>
          </section>}

          {activePage !== 'calendar' && role === 'admin' && <section className="admin-users-panel card-panel" aria-labelledby="admin-users-heading">
            <div className="section-heading">
              <div><h2 id="admin-users-heading">Brukere</h2><span className="muted">{users.length} brukere</span></div>
              <button className="btn btn-primary" type="button" onClick={() => { setShowUserForm((visible) => !visible); setUserNotice('') }} aria-expanded={showUserForm}>+ Opprett bruker</button>
            </div>
            {userNotice && <p className="user-notice" role="status" aria-live="polite">{userNotice}</p>}
            {showUserForm && <form className="user-form" onSubmit={addUser}>
              <div>
                <label className="form-label" htmlFor="user-name">Navn</label>
                <input className="form-control" id="user-name" name="user-name" type="text" autoComplete="name" required maxLength="120" autoFocus />
              </div>
              <div>
                <label className="form-label" htmlFor="user-email">E-post</label>
                <input className="form-control" id="user-email" name="user-email" type="email" autoComplete="email" required maxLength="254" />
              </div>
              <div>
                <label className="form-label" htmlFor="user-role">Rolle</label>
                <select className="form-select" id="user-role" name="user-role" value={userRoleDraft} onChange={(event) => { setUserRoleDraft(event.target.value); setUserNotice('') }} required>
                  {roles.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </div>
              {userRoleDraft === 'patient' && <>
                <div>
                  <label className="form-label" htmlFor="user-birth-date">Fødselsdato</label>
                  <input className="form-control" id="user-birth-date" name="user-birth-date" type="date" required />
                </div>
                <div>
                  <label className="form-label" htmlFor="user-phone">Telefon</label>
                  <input className="form-control" id="user-phone" name="user-phone" type="tel" required maxLength="30" />
                </div>
                <p className="user-form-hint">Et pasientkort opprettes også i pasientlisten.</p>
              </>}
              <div className="user-form-actions">
                <button className="btn btn-primary" type="submit">Lagre bruker</button>
                <button className="btn btn-outline-secondary" type="button" onClick={() => { setShowUserForm(false); setUserNotice(''); setUserRoleDraft('doctor') }}>Avbryt</button>
              </div>
            </form>}
            {users.length > 0 ? <ul className="admin-user-list">
              {users.map((user) => <li className="admin-user-row" key={user.id}>
                <div><strong>{user.name}</strong><span>{user.email}</span></div>
                <div className="admin-user-actions">
                  <span className="admin-user-role">{roles.find((item) => item.id === user.role)?.label ?? user.role}</span>
                  <span className={`admin-user-status ${user.isActive ? '' : 'is-deactivated'}`}>{user.isActive ? 'Aktiv' : 'Deaktivert'}</span>
                  {user.isActive && <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => deactivateUser(user.id)} aria-label={`Deaktiver ${user.name}`}>Deaktiver</button>}
                </div>
              </li>)}
            </ul> : <p className="admin-users-empty">Ingen brukere registrert ennå.</p>}
          </section>}

          {activePage !== 'calendar' && <section className={`content-grid ${role === 'patient' ? 'patient-journal-layout' : ''}`} aria-label="Pasientoversikt">
            {role !== 'patient' && <div className="patient-list-card card-panel">
              <div className="section-heading">
                <div><h2>Pasienter</h2><span className="muted">{visiblePatients.length} personer</span></div>
                {role === 'admin' && <button className="btn btn-primary" type="button" onClick={() => { setShowPatientForm((visible) => !visible); setPatientNotice('') }} aria-expanded={showPatientForm}>+ Legg til pasient</button>}
              </div>
              {patientNotice && <p className="patient-notice" role="status" aria-live="polite">{patientNotice}</p>}
              {showPatientForm && role === 'admin' && <form className="patient-form" onSubmit={addPatient}>
                <div>
                  <label className="form-label" htmlFor="patient-name">Navn</label>
                  <input className="form-control" id="patient-name" name="patient-name" type="text" required maxLength="120" autoFocus />
                </div>
                <div>
                  <label className="form-label" htmlFor="patient-birth-date">Fødselsdato</label>
                  <input className="form-control" id="patient-birth-date" name="patient-birth-date" type="date" required />
                </div>
                <div>
                  <label className="form-label" htmlFor="patient-phone">Telefon</label>
                  <input className="form-control" id="patient-phone" name="patient-phone" type="tel" required maxLength="30" />
                </div>
                <div>
                  <label className="form-label" htmlFor="patient-email">E-post</label>
                  <input className="form-control" id="patient-email" name="patient-email" type="email" required maxLength="254" />
                </div>
                <div className="patient-form-actions">
                  <button className="btn btn-primary" type="submit">Lagre pasient</button>
                  <button className="btn btn-outline-secondary" type="button" onClick={() => setShowPatientForm(false)}>Avbryt</button>
                </div>
              </form>}
              <label className="visually-hidden" htmlFor="patient-search">Søk etter pasient</label>
              <input id="patient-search" className="form-control form-control-lg search-input" type="search" placeholder="Søk på navn" value={search} onChange={(event) => setSearch(event.target.value)} />
              <div className="patient-list" role="list">
                {visiblePatients.map((patient) => (
                  <button key={patient.id} className={`patient-row ${selectedPatient?.id === patient.id ? 'selected' : ''}`} type="button" onClick={() => { setSelectedPatientId(patient.id); setEditingContactInfo(false); setContactInfoNotice(''); setPatientNotice('') }}>
                    <span className="avatar" aria-hidden="true">{patient.name.split(' ').map((part) => part[0]).join('')}</span>
                    <span className="patient-row-copy"><strong>{patient.name}</strong><small>Født {formatDate(patient.birthDate)}</small></span>
                    <span className="row-arrow" aria-hidden="true">›</span>
                  </button>
                ))}
                {visiblePatients.length === 0 && <p className="empty-state">Ingen pasienter funnet. Prøv et annet navn.</p>}
              </div>
            </div>}

            {selectedPatient ? <div className="record-column">
              <section className="patient-summary card-panel">
                <div className="patient-identity">
                  <span className="avatar avatar-large" aria-hidden="true">{selectedPatient.name.split(' ').map((part) => part[0]).join('')}</span>
                  <div><p className="eyebrow">PASIENTPROFIL</p><h2>{selectedPatient.name}</h2><p className="muted">Født {formatDate(selectedPatient.birthDate)}</p></div>
                </div>
                {editingContactInfo ? <form className="contact-edit-form" onSubmit={saveContactInfo}>
                  <div className="contact-edit-fields">
                    <div>
                      <label className="form-label" htmlFor="contact-phone">Telefon</label>
                      <input className="form-control form-control-lg" id="contact-phone" name="contact-phone" type="tel" required maxLength="30" defaultValue={selectedPatient.phone} />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="contact-email">E-post</label>
                      <input className="form-control form-control-lg" id="contact-email" name="contact-email" type="email" required maxLength="254" defaultValue={selectedPatient.email} />
                    </div>
                  </div>
                  <div className="contact-edit-actions">
                    <button className="btn btn-primary" type="submit">Lagre</button>
                    <button className="btn btn-outline-secondary" type="button" onClick={() => { setEditingContactInfo(false); setContactInfoNotice('') }}>Avbryt</button>
                  </div>
                </form> : <>
                  <div className="contact-grid">
                    <div><span>Telefon</span><strong>{selectedPatient.phone}</strong></div>
                    <div><span>E-post</span><strong>{selectedPatient.email}</strong></div>
                  </div>
                  {['doctor', 'patient'].includes(role) && <div className="contact-edit-toolbar">
                    <button className="icon-button icon-button-edit" type="button" title="Endre kontaktinformasjon" aria-label="Endre kontaktinformasjon" onClick={() => { setEditingContactInfo(true); setContactInfoNotice('') }}><PencilIcon /></button>
                  </div>}
                  {contactInfoNotice && <p className="contact-info-notice" role="status" aria-live="polite">{contactInfoNotice}</p>}
                </>}
              </section>

              <section className={`allergy-card ${selectedPatient.allergies.length ? 'has-allergy' : ''}`} aria-label="Allergier">
                <span className="alert-icon" aria-hidden="true">!</span>
                <div><h2>Allergier</h2><p>{selectedPatient.allergies.length ? selectedPatient.allergies.join(', ') : 'Ingen registrerte allergier'}</p></div>
              </section>

              <section className="card-panel problems-panel">
                <div className="section-heading">
                  <div><h2>Helseproblemer</h2><span className="muted">Sortert etter problem</span></div>
                  {role === 'doctor' && <button className="btn btn-primary btn-lg" type="button" onClick={() => { setShowProblemForm((visible) => !visible); setProblemNotice('') }} aria-expanded={showProblemForm}>+ Registrer diagnose</button>}
                </div>
                {role === 'doctor' && showProblemForm && <form className="problem-form" onSubmit={addProblem}>
                  <div className="problem-form-fields">
                    <div>
                      <label className="form-label" htmlFor="problem-name">Diagnose</label>
                      <input className="form-control form-control-lg" id="problem-name" name="problem-name" required maxLength="100" autoFocus />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="problem-date">Startdato</label>
                      <input className="form-control form-control-lg" id="problem-date" name="problem-date" type="date" required defaultValue={new Intl.DateTimeFormat('sv-SE').format(new Date())} />
                    </div>
                  </div>
                  <div className="problem-form-actions">
                    <button className="btn btn-primary btn-lg" type="submit">Lagre diagnose</button>
                    <button className="btn btn-outline-secondary btn-lg" type="button" onClick={() => setShowProblemForm(false)}>Avbryt</button>
                  </div>
                </form>}
                {problemNotice && <p className="problem-notice" id="problem-notice" role="status" aria-live="polite">{problemNotice}</p>}
                <div className="problem-list">
                  {selectedPatient.problems.map((problem) => (
                    <article className="problem-row" key={problem.id}>
                      <span className={`problem-indicator ${problem.status === 'Aktiv' ? 'is-active' : ''}`} aria-hidden="true" />
                      <div className="problem-copy">
                        <h3>{problem.name}</h3>
                        <p>Startet {formatDate(problem.since)}{problem.ended ? ` · Avsluttet ${formatDate(problem.ended)}` : ''}</p>
                        <section className="problem-medications" aria-label={`Legemidler for ${problem.name}`}>
                          <h4>Legemidler</h4>
                          {(problem.medications ?? []).length > 0 ? (
                            <ul className="medication-list">
                              {problem.medications.map((medication, index) => <li className={medication.status === 'Tilbaketrukket' ? 'medication-item is-withdrawn' : 'medication-item'} key={medication.id ?? `${problem.id}-medication-${index}`}>
                                {role === 'doctor' && editingMedication?.problemId === problem.id && editingMedication.index === index ? (
                                  <form className="medication-form medication-edit-form" onSubmit={(event) => saveMedication(event, selectedPatient, problem, index, medication.text)}>
                                    <label className="form-label" htmlFor={`medication-edit-${problem.id}-${index}`}>Rediger legemiddeloppføring for {problem.name}</label>
                                    <input className="form-control" id={`medication-edit-${problem.id}-${index}`} type="text" value={medicationDraft} onChange={(event) => setMedicationDraft(event.target.value)} required maxLength="300" aria-describedby="problem-notice" autoFocus />
                                    <div className="problem-end-actions">
                                      <button className="btn btn-primary" type="submit">Lagre rettelse</button>
                                      <button className="btn btn-outline-secondary" type="button" onClick={cancelEditingMedication}>Avbryt</button>
                                    </div>
                                  </form>
                                ) : <>
                                  <span className="medication-item-name">{medication.text}</span>
                                  {medication.status === 'Tilbaketrukket' ? <span className="medication-status-withdrawn">Tilbaketrukket</span> : role === 'doctor' && <>
                                    <button className="icon-button icon-button-edit medication-edit-button" type="button" title={`Rediger ${medication.text}`} aria-label={`Rediger legemiddeloppføring ${medication.text} for ${problem.name}`} onClick={() => startEditingMedication(problem, index, medication.text)}><PencilIcon /></button>
                                    <button className="icon-button icon-button-danger medication-withdraw-button" type="button" title={`Trekk tilbake ${medication.text}`} aria-label={`Trekk tilbake ${medication.text}`} onClick={() => withdrawMedication(selectedPatient, problem, medication)}><TrashIcon /></button>
                                  </>}
                                </>}
                              </li>)}
                            </ul>
                          ) : <p className="medication-empty">Ingen legemidler registrert for dette problemet.</p>}
                          {role === 'doctor' && (addingMedicationProblemId === problem.id ? (
                            <form className="medication-form" onSubmit={(event) => addMedication(event, selectedPatient, problem)}>
                              <label className="form-label" htmlFor={`medication-${problem.id}`}>Legemiddeloppføring</label>
                              <input className="form-control" id={`medication-${problem.id}`} name="medication" type="text" required maxLength="300" autoFocus />
                              <div className="problem-end-actions">
                                <button className="btn btn-primary" type="submit">Lagre legemiddel</button>
                                <button className="btn btn-outline-secondary" type="button" onClick={() => setAddingMedicationProblemId(null)}>Avbryt</button>
                              </div>
                            </form>
                          ) : (
                            <button className="btn btn-outline-secondary btn-sm medication-add-button" type="button" aria-label={`Legg til legemiddel for ${problem.name}`} onClick={() => { setProblemNotice(''); setAddingMedicationProblemId(problem.id) }}>Legg til legemiddel</button>
                          ))}
                        </section>
                        {(problem.notes ?? []).length > 0 && <section className="problem-notes" aria-label={`Journalnotater for ${problem.name}`}>
                          <h4>Journalnotater</h4>
                          {problem.notes.map((note) => (
                            <article className="journal-note" key={note.id}>
                              {role === 'doctor' && editingJournalNoteId === note.id ? (
                                <form className="journal-note-form" onSubmit={(event) => editJournalNote(event, selectedPatient, problem, note)}>
                                  <label className="form-label" htmlFor={`journal-note-edit-${note.id}`}>Endre journalnotat</label>
                                  <textarea className="form-control" id={`journal-note-edit-${note.id}`} name="journal-note-edit" rows="3" required maxLength="2000" defaultValue={note.text} autoFocus />
                                  <div className="problem-end-actions">
                                    <button className="btn btn-primary" type="submit">Lagre rettelse</button>
                                    <button className="btn btn-outline-secondary" type="button" onClick={() => setEditingJournalNoteId(null)}>Avbryt</button>
                                  </div>
                                </form>
                              ) : <>
                                <p>{note.text}</p>
                                <div className="journal-note-meta">
                                  <time dateTime={note.createdAt}>Opprettet {formatDate(note.createdAt)}</time>
                                  {note.updatedAt && <time dateTime={note.updatedAt}> · Endret {formatDate(note.updatedAt)}</time>}
                                </div>
                                {role === 'doctor' && <button className="icon-button icon-button-edit journal-note-edit-button" type="button" title="Rediger journalnotat" aria-label={`Rediger journalnotat for ${problem.name}`} onClick={() => { setProblemNotice(''); setEditingJournalNoteId(note.id) }}><PencilIcon /></button>}
                              </>}
                            </article>
                          ))}
                        </section>}
                        {role === 'doctor' && (notingProblemId === problem.id ? (
                          <form className="journal-note-form" onSubmit={(event) => addJournalNote(event, selectedPatient, problem)}>
                            <label className="form-label" htmlFor={`journal-note-${problem.id}`}>Journalnotat</label>
                            <textarea className="form-control" id={`journal-note-${problem.id}`} name="journal-note" rows="3" required maxLength="2000" autoFocus />
                            <div className="problem-end-actions">
                              <button className="btn btn-primary" type="submit">Lagre notat</button>
                              <button className="btn btn-outline-secondary" type="button" onClick={() => setNotingProblemId(null)}>Avbryt</button>
                            </div>
                          </form>
                        ) : (
                          <button className="btn btn-outline-secondary btn-sm journal-note-button" type="button" aria-label={`Legg til journalnotat for ${problem.name}`} onClick={() => { setProblemNotice(''); setNotingProblemId(problem.id) }}>Legg til journalnotat</button>
                        ))}
                        {role === 'doctor' && problem.status === 'Aktiv' && (endingProblemId === problem.id ? (
                          <form className="problem-end-form" onSubmit={(event) => endProblem(event, selectedPatient, problem)}>
                            <label className="form-label" htmlFor={`problem-end-date-${problem.id}`}>Sluttdato</label>
                            <input className="form-control" id={`problem-end-date-${problem.id}`} name="problem-end-date" type="date" min={problem.since} required defaultValue={todayISO() < problem.since ? problem.since : todayISO()} />
                            <div className="problem-end-actions">
                              <button className="btn btn-primary" type="submit">Lagre status</button>
                              <button className="btn btn-outline-secondary" type="button" onClick={() => setEndingProblemId(null)}>Avbryt</button>
                            </div>
                          </form>
                        ) : (
                          <button className="btn btn-outline-secondary btn-sm problem-end-button" type="button" aria-label={`Avslutt diagnose: ${problem.name}`} onClick={() => { setProblemNotice(''); setEndingProblemId(problem.id) }}>Avslutt diagnose</button>
                        ))}
                      </div>
                      <span className={`badge rounded-pill ${problem.status === 'Aktiv' ? 'text-bg-success' : 'text-bg-secondary'}`}>{problem.status}</span>
                    </article>
                  ))}
                </div>
                {selectedPatient.unassignedMedications?.length > 0 && <section className="unassigned-medications" aria-labelledby="unassigned-medications-heading">
                  <h3 id="unassigned-medications-heading">Legemidler uten tilknyttet diagnose</h3>
                  <ul className="medication-list">
                    {selectedPatient.unassignedMedications.map((medication, index) => <li key={`unassigned-medication-${index}`}>{medication}</li>)}
                  </ul>
                  <p className="medication-empty">Disse oppføringene hadde ingen tydelig diagnosekobling i demodataene.</p>
                </section>}
              </section>

              <section className="card-panel documents-panel" aria-labelledby="documents-heading">
                <div className="section-heading">
                  <div><h2 id="documents-heading">Dokumenter</h2><span className="muted">Dokumenter tilknyttet pasientprofilen</span></div>
                </div>
                {role === 'doctor' && <form className="document-form" onSubmit={addPatientDocument}>
                  <label className="form-label" htmlFor="document-title">Dokumentnavn</label>
                  <div className="document-form-controls">
                    <input className="form-control" id="document-title" name="document-title" type="text" required maxLength="120" aria-describedby="document-notice" />
                    <button className="btn btn-primary" type="submit">Lagre dokument</button>
                  </div>
                  <p className="document-form-hint">Demodokument registreres med dagens dato som PDF.</p>
                  <p className="document-notice" id="document-notice" role="status" aria-live="polite">{documentNotice}</p>
                </form>}
                {(selectedPatient.documents ?? []).length === 0 ? (
                  <p className="documents-empty">Ingen dokumenter registrert for denne pasienten.</p>
                ) : (
                  <ul className="documents-list">
                    {selectedPatient.documents.map((document) => (
                      <li className="document-list-item" key={document.id}>
                        <div className="document-list-row">
                          <button className="document-row" type="button" aria-label={`Forhåndsvis ${document.title}`} onClick={() => setPreviewDocument(document)}>
                            <span className="document-icon" aria-hidden="true">▤</span>
                            <div className="document-copy">
                              <strong>{document.title}</strong>
                              <span><time dateTime={document.date}>{formatDate(document.date)}</time><span aria-hidden="true"> · </span>{document.fileType}</span>
                            </div>
                            <span className="document-open-hint" aria-hidden="true">Forhåndsvis</span>
                          </button>
                          {role === 'doctor' && <button className="icon-button icon-button-edit document-edit-button" type="button" title="Rediger navn" aria-label={`Rediger navn på ${document.title}`} onClick={() => startEditingDocument(document)}><PencilIcon /></button>}
                        </div>
                        {role === 'doctor' && editingDocumentId === document.id && <form className="document-edit-form" onSubmit={(event) => saveDocumentTitle(event, selectedPatient, document)}>
                          <label className="visually-hidden" htmlFor={`document-title-${document.id}`}>Nytt navn for {document.title}</label>
                          <input className="form-control" id={`document-title-${document.id}`} type="text" value={documentTitleDraft} onChange={(event) => setDocumentTitleDraft(event.target.value)} maxLength="120" aria-describedby="document-notice" autoFocus />
                          <button className="btn btn-primary" type="submit">Lagre navn</button>
                          <button className="btn btn-outline-secondary" type="button" onClick={cancelEditingDocument}>Avbryt</button>
                        </form>}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="card-panel history-panel" aria-labelledby="history-heading">
                <div className="section-heading">
                  <div><h2 id="history-heading">Endringshistorikk</h2><span className="muted">Nyeste hendelser først</span></div>
                </div>
                {(selectedPatient.history ?? []).length === 0 ? (
                  <p className="history-empty">Ingen endringer registrert ennå.</p>
                ) : (
                  <ol className="history-list">
                    {[...(selectedPatient.history ?? [])]
                      .sort((first, second) => new Date(second.occurredAt) - new Date(first.occurredAt))
                      .map((item) => {
                        const eventLabels = {
                          'diagnosis-created': 'Diagnose registrert',
                          'diagnosis-status-changed': 'Diagnosestatus endret',
                          'journal-note-added': 'Journalnotat lagt til',
                          'journal-note-corrected': 'Journalnotat rettet',
                          'medication-added': 'Legemiddel lagt til',
                          'medication-corrected': 'Legemiddeloppføring rettet',
                          'medication-withdrawn': 'Legemiddel trukket tilbake',
                          'patient-document-added': 'Dokument lagt til',
                          'patient-document-renamed': 'Dokumentnavn endret',
                        }
                        const isDocumentEvent = item.type === 'patient-document-added' || item.type === 'patient-document-renamed'
                        const isMedicationEvent = item.type === 'medication-added' || item.type === 'medication-corrected' || item.type === 'medication-withdrawn'
                        return <li className="history-event" key={item.id}>
                          <span className="history-marker" aria-hidden="true" />
                          <div className="history-event-content">
                            <div className="history-event-heading">
                              <strong>{eventLabels[item.type] ?? 'Endring registrert'}</strong>
                              <time dateTime={item.occurredAt}>{formatDateTime(item.occurredAt)}</time>
                            </div>
                            <p className="history-context">{isDocumentEvent || isMedicationEvent ? `Utført av: ${item.actor}` : `Diagnose: ${item.diagnosisName} · Utført av: ${item.actor}`}</p>
                            {item.type === 'diagnosis-created' && <p className="history-detail">Startdato: {formatDate(item.startDate)}</p>}
                            {item.type === 'diagnosis-status-changed' && <p className="history-detail">{item.oldStatus} → {item.newStatus} · Sluttdato: {formatDate(item.endDate)}</p>}
                            {isMedicationEvent && <>
                              {item.type === 'medication-added' || item.type === 'medication-withdrawn' ? <p className="history-detail">Legemiddel: {item.medicationText}</p> : <div className="history-revision">
                                <p><span>Før</span>{item.oldMedicationText}</p>
                                <p><span>Etter</span>{item.newMedicationText}</p>
                              </div>}
                              <p className="history-detail">Diagnose: {item.diagnosisName}</p>
                            </>}
                            {item.type === 'patient-document-added' && <p className="history-detail">Dokument: {item.documentTitle}</p>}
                            {item.type === 'patient-document-renamed' && <p className="history-detail">Dokumentnavn: {item.oldTitle} → {item.newTitle}</p>}
                            {item.type === 'journal-note-added' && <blockquote className="history-note">{item.text}</blockquote>}
                            {item.type === 'journal-note-corrected' && <div className="history-revision">
                              <p><span>Før</span>{item.oldText}</p>
                              <p><span>Etter</span>{item.newText}</p>
                            </div>}
                          </div>
                        </li>
                      })}
                  </ol>
                )}
              </section>
            </div> : <div className="card-panel no-selection"><h2>Velg en pasient</h2><p>Velg en person fra listen for å se profilen.</p></div>}
          </section>}
        </main>
      </div>

      {previewDocument && <dialog className="document-preview-dialog" ref={previewDialogRef} aria-labelledby="document-preview-title">
        <div className="document-preview-header">
          <div>
            <p className="eyebrow">DOKUMENTFORHÅNDSVISNING</p>
            <h2 id="document-preview-title">{previewDocument.title}</h2>
          </div>
          <span className="document-preview-type">{previewDocument.fileType}</span>
        </div>
        <p className="document-preview-date">Dato: <time dateTime={previewDocument.date}>{formatDate(previewDocument.date)}</time></p>
        <section className="document-preview-content" aria-label="Demoinnhold">
          <span className="demo-content-label">Mock forhåndsvisning</span>
          <h3>Demoinnhold</h3>
          <p>Dette er eksempelinnhold for App2000. Ingen faktisk dokumentfil er åpnet eller vist.</p>
          <div className="demo-content-placeholder" aria-hidden="true"><span /><span /><span /></div>
        </section>
        <div className="document-preview-actions">
          <button className="btn btn-primary btn-lg" type="button" onClick={() => previewDialogRef.current?.close()}>Lukk</button>
        </div>
      </dialog>}
    </div>
  )
}

export default App
