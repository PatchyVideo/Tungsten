import type { LoginData } from './type/user'
import type { UserStore } from '@/stores/user'

export function getSession(type: 'LOGIN' | 'SIGNUP') {
  return request<string>('/auth/get_session.do', { type })
}

/**
 * Log in. The JWT is issued via both the `Authorization` header and
 * `data.auth_token`; callers persist it with `setToken()`.
 */
export function userLogin(username: string, password: string, session: string) {
  return request<LoginData>('/login.do', { username, password, session })
}

export function refetchProfile() {
  return request<UserStore>('/user/myprofile.do')
}

export function checkUsername(username: string) {
  return request<boolean>('/user/exists.do', { username })
}

export function checkEmail(email: string) {
  return request<boolean>('/user/email_avail.do', { email })
}

export function userSignup(username: string, password: string, session: string, email: string) {
  return request<{ uid: string }>('/signup.do', { username, password, session, email })
}

export function changeUsername(username: string) {
  return request('/user/changename.do', { name: username })
}

export function changeDesc(desc: string) {
  return request('/user/changedesc.do', { desc })
}

export function changePassword(old_pass: string, new_pass: string) {
  return request('/user/changepass.do', { old_pass, new_pass })
}

export function userLogout() {
  return request('/logout.do')
}

export function rateVideo(vid: string, stars: number) {
  return request<object>('/rating/video.do', { vid, stars })
}

export function ratePlaylist(pid: string, stars: number) {
  return request<object>('/rating/playlist.do', { pid, stars })
}

export function requestResetPassword(email: string) {
  return request<string>('/user/request_resetpass.do', { email, lang: 'CHS' })
}
