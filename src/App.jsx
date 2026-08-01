import { useState, useEffect } from 'react'
import CompanySelector from './components/CompanySelector'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import NewProjectPage from './components/NewProjectPage'
import ProjectsListPage from './components/ProjectsListPage'
import UserProfile from './components/UserProfile'
import CompanyRevenue from './components/CompanyRevenue'
import DocumentsPage from './components/DocumentsPage'
import ExpensesPage from './components/ExpensesPage'
import { createProject, getProjects } from './lib/supabase'
import { getUserCompany, signOut } from './lib/supabaseAuth'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('companySelector')
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)

  // Restore session on page load
  useEffect(() => {
    const restoreSession = async () => {
      console.log('🔄 Restoring session from localStorage...')

      // Check for GSK session
      const gskSession = localStorage.getItem('gsk_session')
      if (gskSession) {
        try {
          const session = JSON.parse(gskSession)
          console.log('✅ GSK Session Found:', session.email)
          setSelectedCompany('gsk_core_tech')
          setUser({
            email: session.email,
            id: session.userId,
            user_metadata: { company: 'gsk_core_tech', company_name: 'GSK Core Tech LLP' }
          })
          setIsAuthenticated(true)

          // Restore page
          const savedPage = sessionStorage.getItem('currentPage')
          if (savedPage && (savedPage === 'projectsList' || savedPage === 'newProject' || savedPage === 'documents' || savedPage === 'expenses')) {
            setCurrentPage(savedPage)
          } else {
            setCurrentPage('dashboard')
          }

          setIsInitialized(true)
          return
        } catch (error) {
          console.error('Error restoring GSK session:', error)
        }
      }

      // Check for Digitrix session
      const digitrixSession = localStorage.getItem('digitrix_session')
      if (digitrixSession) {
        try {
          const session = JSON.parse(digitrixSession)
          console.log('✅ Digitrix Session Found:', session.email)
          setSelectedCompany('digitrix_media')
          setUser({
            email: session.email,
            id: session.userId,
            user_metadata: { company: 'digitrix_media', company_name: 'Digitrix Media PVT LTD' }
          })
          setIsAuthenticated(true)

          // Restore page
          const savedPage = sessionStorage.getItem('currentPage')
          if (savedPage && (savedPage === 'projectsList' || savedPage === 'newProject' || savedPage === 'documents' || savedPage === 'expenses')) {
            setCurrentPage(savedPage)
          } else {
            setCurrentPage('dashboard')
          }

          setIsInitialized(true)
          return
        } catch (error) {
          console.error('Error restoring Digitrix session:', error)
        }
      }

      console.log('No session found, showing company selector')
      setIsInitialized(true)
    }

    restoreSession()
  }, [])

  const handleSelectCompany = (company) => {
    setSelectedCompany(company)
    setCurrentPage('login')
  }

  const handleLoginSuccess = (userData) => {
    const userCompany = getUserCompany(userData)
    setUser(userData)
    setSelectedCompany(userCompany)
    setIsAuthenticated(true)
    setCurrentPage('dashboard')
  }

  const handleLogout = async () => {
    // Call signOut with company parameter
    await signOut(selectedCompany)

    // Clear session storage
    sessionStorage.removeItem('currentPage')

    setUser(null)
    setSelectedCompany(null)
    setIsAuthenticated(false)
    setCurrentPage('companySelector')
  }

  // Fetch projects from Supabase
  const fetchProjects = async () => {
    if (!selectedCompany) return
    setLoading(true)
    const { data, error } = await getProjects(selectedCompany)
    if (error) {
      console.error('Error fetching projects:', error)
      // If Supabase not configured, use empty array
      setProjects([])
    } else {
      setProjects(data || [])
    }
    setLoading(false)
  }

  // Load projects when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects()
    }
  }, [isAuthenticated])

  const handleCreateProject = async (projectData) => {
    console.log('🚀 handleCreateProject called')
    console.log('Selected Company:', selectedCompany)
    console.log('Project Data:', projectData)

    setLoading(true)
    const { data, error } = await createProject(projectData, selectedCompany)

    if (error) {
      console.error('❌ Error creating project:', error)
      // Fallback: add to local state if Supabase fails
      const newProject = {
        id: Math.random().toString(36).substr(2, 9),
        ...projectData,
        created_at: new Date().toISOString(),
      }
      console.log('⚠️ Using fallback local storage, project:', newProject)
      setProjects([...projects, newProject])
    } else {
      console.log('✅ Project created in Supabase, refreshing list')
      // Refresh projects list
      await fetchProjects()
    }

    setLoading(false)
    setCurrentPage('dashboard')
  }

  const handleGoToNewProject = () => {
    setCurrentPage('newProject')
    sessionStorage.setItem('currentPage', 'newProject')
  }

  const handleGoToProjectsList = () => {
    setCurrentPage('projectsList')
    sessionStorage.setItem('currentPage', 'projectsList')
  }

  const handleBackToDashboard = () => {
    setCurrentPage('dashboard')
    sessionStorage.setItem('currentPage', 'dashboard')
  }

  const handleGoToProfile = () => {
    setCurrentPage('profile')
    sessionStorage.setItem('currentPage', 'profile')
  }

  const handleGoToRevenue = () => {
    setCurrentPage('revenue')
    sessionStorage.setItem('currentPage', 'revenue')
  }

  const handleGoToDocuments = () => {
    setCurrentPage('documents')
    sessionStorage.setItem('currentPage', 'documents')
  }

  const handleGoToExpenses = () => {
    setCurrentPage('expenses')
    sessionStorage.setItem('currentPage', 'expenses')
  }

  // Show loading screen while restoring session
  if (!isInitialized) {
    return (
      <div style={{
        width: '100%',
        height: '100vh',
        background: 'linear-gradient(135deg, #0F1419 0%, #1A2635 50%, #0F2540 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Poppins', sans-serif"
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px', animation: 'spin 2s linear infinite' }}>
            ⏳
          </div>
          <h2 style={{ color: 'white', marginBottom: '10px' }}>Restoring Session...</h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Please wait while we load your data</p>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  if (currentPage === 'companySelector') {
    return (
      <CompanySelector
        onSelectGSK={() => handleSelectCompany('gsk_core_tech')}
        onSelectDigitrix={() => handleSelectCompany('digitrix_media')}
      />
    )
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} selectedCompany={selectedCompany} />
  }

  if (currentPage === 'newProject') {
    return (
      <NewProjectPage
        onSubmit={handleCreateProject}
        onBack={handleBackToDashboard}
      />
    )
  }

  if (currentPage === 'projectsList') {
    return (
      <ProjectsListPage
        projects={projects}
        onBack={handleBackToDashboard}
        selectedCompany={selectedCompany}
      />
    )
  }

  if (currentPage === 'profile') {
    return (
      <UserProfile
        user={user}
        selectedCompany={selectedCompany}
      />
    )
  }

  if (currentPage === 'revenue') {
    return (
      <CompanyRevenue
        user={user}
        onBack={handleBackToDashboard}
        selectedCompany={selectedCompany}
      />
    )
  }

  if (currentPage === 'documents') {
    return (
      <DocumentsPage
        selectedCompany={selectedCompany}
        onBack={handleBackToDashboard}
      />
    )
  }

  if (currentPage === 'expenses') {
    return (
      <ExpensesPage
        user={user}
        selectedCompany={selectedCompany}
        onBack={handleBackToDashboard}
      />
    )
  }

  return (
    <Dashboard
      user={user}
      onLogout={handleLogout}
      onCreateProject={handleGoToNewProject}
      onViewProjects={handleGoToProjectsList}
      onViewProfile={handleGoToProfile}
      onViewRevenue={handleGoToRevenue}
      onViewDocuments={handleGoToDocuments}
      onViewExpenses={handleGoToExpenses}
      projects={projects}
    />
  )
}

export default App
