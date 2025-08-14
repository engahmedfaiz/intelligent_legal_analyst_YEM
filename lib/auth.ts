export interface User {
  id: string
  name: string
  email: string
  type: "citizen" | "lawyer"
  phone?: string
  licenseNumber?: string
  specialization?: string
  experience?: string
  createdAt?: Date
  rating?: number
  avatar?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
  phone?: string
  type: "citizen" | "lawyer"
  licenseNumber?: string
  specialization?: string
  experience?: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  accessToken?: string | null
}

type AuthListener = (state: AuthState) => void

class AuthService {
  private state: AuthState = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    accessToken: null,
  }

  private listeners: AuthListener[] = []

  constructor() {
    this.loadSavedAuthState()
  }

  private loadSavedAuthState() {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("auth_state_v1")
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as AuthState
          this.state = {
            ...parsed,
            isLoading: false,
          }
        } catch {
          localStorage.removeItem("auth_state_v1")
        }
      }
    }
  }

  private save() {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "auth_state_v1",
        JSON.stringify({
          user: this.state.user,
          isAuthenticated: this.state.isAuthenticated,
          accessToken: this.state.accessToken,
        }),
      )
    }
  }

  subscribe(listener: AuthListener): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private notify() {
    this.listeners.forEach((l) => l(this.state))
  }

  getCurrentUser(): User | null {
    return this.state.user
  }

  isLoggedIn(): boolean {
    return !!this.state.isAuthenticated
  }

  getAccessToken(): string | null | undefined {
    return this.state.accessToken
  }

  getAuthState(): AuthState {
    return this.state
  }

  async login(
    email: string,
    password: string,
    _userType?: "citizen" | "lawyer",
  ): Promise<{ success: boolean; error?: string; user?: User }> {
    this.state.isLoading = true
    this.notify()

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok || !data?.success) {
        this.state.isLoading = false
        this.notify()
        return { success: false, error: data?.error || "فشل تسجيل الدخول" }
      }

      const user: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        type: data.user.type,
        phone: data.user.phone,
        licenseNumber: data.user.licenseNumber,
        specialization: data.user.specialization,
      }

      this.state = {
        user,
        isAuthenticated: true,
        isLoading: false,
        accessToken: data.accessToken,
      }
      this.save()
      this.notify()
      return { success: true, user }
    } catch (e: any) {
      this.state.isLoading = false
      this.notify()
      return { success: false, error: e?.message || "خطأ غير متوقع" }
    }
  }

  async register(data: RegisterData): Promise<{ success: boolean; error?: string; user?: User }> {
    this.state.isLoading = true
    this.notify()

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const result = await res.json()

      if (!res.ok || !result?.success) {
        this.state.isLoading = false
        this.notify()
        return { success: false, error: result?.error || "فشل إنشاء الحساب" }
      }

      const user: User = {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        type: result.user.type,
        phone: result.user.phone,
        licenseNumber: result.user.licenseNumber,
        specialization: result.user.specialization,
      }

      this.state = {
        user,
        isAuthenticated: true,
        isLoading: false,
        accessToken: result.accessToken ?? null,
      }
      this.save()
      this.notify()
      return { success: true, user }
    } catch (e: any) {
      this.state.isLoading = false
      this.notify()
      return { success: false, error: e?.message || "خطأ غير متوقع" }
    }
  }

  logout() {
    this.state = {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      accessToken: null,
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_state_v1")
    }
    this.notify()
  }
}

export const authService = new AuthService()
export type { RegisterData as RegisterPayload }
