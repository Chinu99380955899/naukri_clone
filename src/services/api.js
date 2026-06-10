import { JOBS_DATA, COMPANIES_DATA, USER_APPLICATIONS, DEFAULT_USER } from '../data/mockData'

const delay = (ms = 300) => new Promise(r => setTimeout(r, ms + Math.random() * 200))

const stored = (key, fallback) => {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch { return fallback }
}
const persist = (key, value) => { localStorage.setItem(key, JSON.stringify(value)) }

export async function fetchJobs(filters = {}) {
  await delay(400)
  let jobs = [...JOBS_DATA]

  if (filters.query) {
    const q = filters.query.toLowerCase()
    jobs = jobs.filter(j =>
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.tags.some(t => t.toLowerCase().includes(q)) ||
      j.description.toLowerCase().includes(q)
    )
  }
  if (filters.workModes?.length) {
    jobs = jobs.filter(j => filters.workModes.includes(j.workMode))
  }
  if (filters.salaryRanges?.length) {
    jobs = jobs.filter(j =>
      filters.salaryRanges.some(r => j.salaryMin < r.max && j.salaryMax > r.min)
    )
  }
  if (filters.locations?.length) {
    jobs = jobs.filter(j =>
      j.locations.some(l => filters.locations.includes(l))
    )
  }
  if (filters.departments?.length) {
    jobs = jobs.filter(j => filters.departments.includes(j.department))
  }
  if (filters.expMin != null || filters.expMax != null) {
    const lo = filters.expMin ?? 0
    const hi = filters.expMax ?? 30
    jobs = jobs.filter(j => j.expMin <= hi && j.expMax >= lo)
  }

  if (filters.sortBy === 'Date posted') {
    jobs.sort((a, b) => a.postedDays - b.postedDays)
  } else if (filters.sortBy === 'Salary: High to Low') {
    jobs.sort((a, b) => b.salaryMax - a.salaryMax)
  } else if (filters.sortBy === 'Salary: Low to High') {
    jobs.sort((a, b) => a.salaryMin - b.salaryMin)
  }

  return { jobs, total: jobs.length }
}

export async function fetchJobById(id) {
  await delay(250)
  const job = JOBS_DATA.find(j => j.id === Number(id))
  if (!job) throw new Error('Job not found')
  const similar = JOBS_DATA.filter(j => j.id !== job.id && j.tags.some(t => job.tags.includes(t))).slice(0, 4)
  return { job, similarJobs: similar }
}

export async function fetchCompanies() {
  await delay(350)
  return COMPANIES_DATA
}

export async function fetchCompanyById(id) {
  await delay(250)
  const company = COMPANIES_DATA.find(c => c.id === id)
  if (!company) throw new Error('Company not found')
  const jobs = JOBS_DATA.filter(j => j.companyId === id)
  return { company, jobs }
}

export async function fetchUserProfile() {
  await delay(200)
  return stored('naukri_user', DEFAULT_USER)
}

export async function updateUserProfile(updates) {
  await delay(300)
  const current = stored('naukri_user', DEFAULT_USER)
  const updated = { ...current, ...updates }
  persist('naukri_user', updated)
  return updated
}

export async function fetchApplications() {
  await delay(300)
  const apps = stored('naukri_applications', USER_APPLICATIONS)
  return apps.map(app => {
    const job = JOBS_DATA.find(j => j.id === app.jobId)
    return { ...app, job }
  })
}

export async function applyToJob(jobId) {
  await delay(400)
  const apps = stored('naukri_applications', USER_APPLICATIONS)
  if (apps.find(a => a.jobId === jobId)) {
    throw new Error('Already applied to this job')
  }
  const newApp = {
    id: `app-${Date.now()}`,
    jobId,
    status: 'applied',
    appliedDate: new Date().toISOString().split('T')[0],
    lastUpdate: new Date().toISOString().split('T')[0],
  }
  const updated = [newApp, ...apps]
  persist('naukri_applications', updated)
  return newApp
}

export async function toggleSaveJob(jobId) {
  await delay(150)
  const user = stored('naukri_user', DEFAULT_USER)
  const saved = user.savedJobs || []
  const idx = saved.indexOf(jobId)
  if (idx > -1) saved.splice(idx, 1)
  else saved.push(jobId)
  user.savedJobs = saved
  persist('naukri_user', user)
  return saved
}

export async function loginUser(email, password) {
  await delay(500)
  if (!email || !password) throw new Error('Email and password are required')
  const user = { ...DEFAULT_USER, email }
  persist('naukri_user', user)
  persist('naukri_auth', { isLoggedIn: true, email })
  return user
}

export async function registerUser(data) {
  await delay(600)
  if (!data.email || !data.firstName) throw new Error('Required fields missing')
  const user = {
    ...DEFAULT_USER,
    name: `${data.firstName} ${data.lastName || ''}`.trim(),
    email: data.email,
    phone: data.phone || '',
  }
  persist('naukri_user', user)
  persist('naukri_auth', { isLoggedIn: true, email: data.email })
  return user
}

export async function logoutUser() {
  await delay(200)
  localStorage.removeItem('naukri_auth')
  return true
}

export function getAuthState() {
  return stored('naukri_auth', { isLoggedIn: false, email: null })
}
