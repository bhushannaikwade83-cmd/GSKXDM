import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your_anon_key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/**
 * Sign up a new user
 */
export const signUp = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * Sign in with email and password
 */
export const signIn = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * Sign out the current user
 */
export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return { error: null }
  } catch (error) {
    return { error }
  }
}

/**
 * Get current user session
 */
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return { user, error: null }
  } catch (error) {
    return { user: null, error }
  }
}

/**
 * Subscribe to auth state changes
 */
export const onAuthStateChange = (callback) => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      callback(event, session)
    }
  )
  return subscription
}

/**
 * Update user password
 */
export const updatePassword = async (newPassword) => {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    })
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * Reset password via email
 */
export const resetPassword = async (email) => {
  try {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

/* ============================================
   PROJECT MANAGEMENT FUNCTIONS
   ============================================ */

/**
 * Create a new project for company
 */
export const createProject = async (projectData, company) => {
  try {
    console.log('📝 Creating Project for company:', company)
    console.log('Project Data:', projectData)

    const tableName = company === 'gsk_core_tech' ? 'gsk_projects' : 'digitrix_projects'
    console.log('Target Table:', tableName)

    // Convert type string to array format for Supabase
    // If type is "Website, Mobile App" → convert to array ["Website", "Mobile App"]
    const typeArray = projectData.type
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0)

    console.log('Type Array:', typeArray)

    const projectObject = {
      project_name: projectData.projectName,
      client_name: projectData.clientName,
      company_name: projectData.companyName,
      contact: projectData.contact,
      type: typeArray,  // Send as array, not string
      quotation: parseFloat(projectData.quotation),
      description: projectData.description,
      deadline: projectData.deadline,
      created_at: new Date().toISOString(),
    }

    console.log('Object to Insert:', projectObject)

    const { data, error } = await supabase
      .from(tableName)
      .insert([projectObject])
      .select()

    console.log('Supabase Response:', { data, error })

    if (error) {
      console.error('❌ Database Error:', error.message)
      throw error
    }

    console.log('✅ Project Created Successfully:', data)
    return { data, error: null }
  } catch (error) {
    console.error('❌ Create Project Error:', error)
    return { data: null, error }
  }
}

/**
 * Get all projects for company
 */
export const getProjects = async (company) => {
  try {
    console.log('📂 Fetching Projects for company:', company)

    const tableName = company === 'gsk_core_tech' ? 'gsk_projects' : 'digitrix_projects'
    console.log('Querying Table:', tableName)

    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .order('created_at', { ascending: false })

    console.log('Supabase Response:', { data, error })

    if (error) {
      console.error('❌ Fetch Error:', error.message)
      throw error
    }

    console.log('✅ Projects Fetched:', data?.length || 0, 'projects')
    return { data, error: null }
  } catch (error) {
    console.error('❌ Get Projects Error:', error)
    return { data: null, error }
  }
}

/**
 * Get project by ID for company
 */
export const getProjectById = async (id, company) => {
  try {
    const tableName = company === 'gsk_core_tech' ? 'gsk_projects' : 'digitrix_projects'

    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * Update project for company
 */
export const updateProject = async (id, projectData, company) => {
  try {
    const tableName = company === 'gsk_core_tech' ? 'gsk_projects' : 'digitrix_projects'

    const { data, error } = await supabase
      .from(tableName)
      .update({
        project_name: projectData.projectName,
        client_name: projectData.clientName,
        company_name: projectData.companyName,
        contact: projectData.contact,
        type: projectData.type,
        quotation: projectData.quotation,
        description: projectData.description,
        deadline: projectData.deadline,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * Delete project for company
 */
export const deleteProject = async (id, company) => {
  try {
    const tableName = company === 'gsk_core_tech' ? 'gsk_projects' : 'digitrix_projects'

    const { error } = await supabase
      .from(tableName)
      .delete()
      .eq('id', id)
    if (error) throw error
    return { error: null }
  } catch (error) {
    return { error }
  }
}
