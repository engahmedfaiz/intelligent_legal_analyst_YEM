"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Eye, EyeOff, User, UserCheck, Mail, Phone, Lock, Scale, Users } from "lucide-react"
import { authService, type RegisterData } from "@/lib/auth"

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [activeTab, setActiveTab] = useState("login")
  const [userType, setUserType] = useState<"citizen" | "lawyer">("citizen")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Login form state
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  })

  // Register form state
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    specialization: "",
    licenseNumber: "",
  })

  const descriptionId = "login-register-dialog-desc"

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!loginForm.email || !loginForm.password) {
        toast.error("يرجى ملء جميع الحقول المطلوبة")
        return
      }

      const result = await authService.login(loginForm.email, loginForm.password, userType)

      if (result && result.success && result.user) {
        toast.success(`مرحباً ${result.user.name}! تم تسجيل الدخول بنجاح`)
        onClose()
        // Reset form
        setLoginForm({ email: "", password: "" })
      } else {
        toast.error(result?.error || "بيانات الدخول غير صحيحة")
      }
    } catch (error) {
      console.error("Login error:", error)
      toast.error("حدث خطأ في تسجيل الدخول")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Validation
      if (!registerForm.name || !registerForm.email || !registerForm.password) {
        toast.error("يرجى ملء جميع الحقول المطلوبة")
        return
      }

      if (registerForm.password !== registerForm.confirmPassword) {
        toast.error("كلمات المرور غير متطابقة")
        return
      }

      if (registerForm.password.length < 6) {
        toast.error("كلمة المرور يجب أن تكون 6 أحرف على الأقل")
        return
      }

      if (userType === "lawyer" && (!registerForm.specialization || !registerForm.licenseNumber)) {
        toast.error("يرجى ملء جميع بيانات المحامي")
        return
      }

      const registerData: RegisterData = {
        name: registerForm.name,
        email: registerForm.email,
        password: registerForm.password,
        type: userType,
        phone: registerForm.phone,
        ...(userType === "lawyer" && {
          specialization: registerForm.specialization,
          licenseNumber: registerForm.licenseNumber,
        }),
      }

      const result = await authService.register(registerData)
      if (result && result.success && result.user) {
        toast.success(`مرحباً ${result.user.name}! تم إنشاء الحساب بنجاح`)
        onClose()
        setRegisterForm({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
          phone: "",
          specialization: "",
          licenseNumber: "",
        })
      } else {
        toast.error(result?.error || "فشل في إنشاء الحساب")
      }
    } catch (error) {
      console.error("Registration error:", error)
      toast.error("حدث خطأ في إنشاء الحساب")
    } finally {
      setIsLoading(false)
    }
  }

  const fillDemoCredentials = (type: "citizen" | "lawyer") => {
    setUserType(type)
    if (type === "citizen") {
      setLoginForm({
        email: "citizen@demo.com",
        password: "123456",
      })
    } else {
      setLoginForm({
        email: "lawyer@demo.com",
        password: "123456",
      })
    }
    toast.info(`تم ملء بيانات ${type === "citizen" ? "المواطن" : "المحامي"} التجريبي`)
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto"
        dir="rtl"
        aria-describedby={descriptionId}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Scale className="h-6 w-6 text-blue-600" />
            النظام القانوني الذكي
          </DialogTitle>
          <DialogDescription id={descriptionId}>
            سجل دخولك أو أنشئ حساباً جديداً للوصول إلى جميع الميزات
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              تسجيل الدخول
            </TabsTrigger>
            <TabsTrigger value="register" className="flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              إنشاء حساب
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">تسجيل الدخول</CardTitle>
                <CardDescription>أدخل بياناتك للوصول إلى حسابك</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Demo Accounts */}
                <div className="bg-blue-50 p-4 rounded-lg space-y-3">
                  <p className="text-sm font-medium text-blue-800">حسابات تجريبية:</p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fillDemoCredentials("citizen")}
                      className="flex items-center gap-2 text-xs"
                    >
                      <Users className="h-3 w-3" />
                      مواطن تجريبي
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fillDemoCredentials("lawyer")}
                      className="flex items-center gap-2 text-xs"
                    >
                      <Scale className="h-3 w-3" />
                      محامي تجريبي
                    </Button>
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="userType">نوع المستخدم</Label>
                    <Select value={userType} onValueChange={(value: "citizen" | "lawyer") => setUserType(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نوع المستخدم" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="citizen">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            مواطن
                          </div>
                        </SelectItem>
                        <SelectItem value="lawyer">
                          <div className="flex items-center gap-2">
                            <Scale className="h-4 w-4" />
                            محامي
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="example@email.com"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                        className="pr-10"
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">كلمة المرور</Label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="كلمة المرور"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        className="pr-10 pl-10"
                        required
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute left-3 top-3 text-gray-400 hover:text-gray-600"
                        aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        جاري تسجيل الدخول...
                      </div>
                    ) : (
                      "تسجيل الدخول"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="register" className="space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">إنشاء حساب جديد</CardTitle>
                <CardDescription>املأ البيانات التالية لإنشاء حسابك</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="registerUserType">نوع المستخدم</Label>
                    <Select value={userType} onValueChange={(value: "citizen" | "lawyer") => setUserType(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نوع المستخدم" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="citizen">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            مواطن
                            <Badge variant="secondary" className="mr-2">
                              مجاني
                            </Badge>
                          </div>
                        </SelectItem>
                        <SelectItem value="lawyer">
                          <div className="flex items-center gap-2">
                            <Scale className="h-4 w-4" />
                            محامي
                            <Badge variant="outline" className="mr-2">
                              محترف
                            </Badge>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">الاسم الكامل *</Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="الاسم الكامل"
                        value={registerForm.name}
                        onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                        required
                        autoComplete="name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الهاتف</Label>
                      <div className="relative">
                        <Phone className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="777123456"
                          value={registerForm.phone}
                          onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                          className="pr-10"
                          autoComplete="tel"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="registerEmail">البريد الإلكتروني *</Label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="registerEmail"
                        type="email"
                        placeholder="example@email.com"
                        value={registerForm.email}
                        onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                        className="pr-10"
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="registerPassword">كلمة المرور *</Label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="registerPassword"
                          type={showPassword ? "text" : "password"}
                          placeholder="كلمة المرور (6 أحرف على الأقل)"
                          value={registerForm.password}
                          onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                          className="pr-10 pl-10"
                          required
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute left-3 top-3 text-gray-400 hover:text-gray-600"
                          aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">تأكيد كلمة المرور *</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="تأكيد كلمة المرور"
                        value={registerForm.confirmPassword}
                        onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                        required
                        autoComplete="new-password"
                      />
                    </div>
                  </div>

                  {userType === "lawyer" && (
                    <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-800 flex items-center gap-2">
                        <Scale className="h-4 w-4" />
                        بيانات المحامي
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="specialization">التخصص *</Label>
                          <Select
                            value={registerForm.specialization}
                            onValueChange={(value) => setRegisterForm({ ...registerForm, specialization: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="اختر التخصص" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="مدني">القانون المدني</SelectItem>
                              <SelectItem value="تجاري">القانون التجاري</SelectItem>
                              <SelectItem value="جنائي">القانون الجنائي</SelectItem>
                              <SelectItem value="إداري">القانون الإداري</SelectItem>
                              <SelectItem value="عمالي">قانون العمل</SelectItem>
                              <SelectItem value="أحوال شخصية">الأحوال الشخصية</SelectItem>
                              <SelectItem value="عقاري">القانون العقاري</SelectItem>
                              <SelectItem value="دستوري">القانون الدستوري</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="licenseNumber">رقم الترخيص *</Label>
                          <Input
                            id="licenseNumber"
                            type="text"
                            placeholder="رقم ترخيص مزاولة المهنة"
                            value={registerForm.licenseNumber}
                            onChange={(e) => setRegisterForm({ ...registerForm, licenseNumber: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        جاري إنشاء الحساب...
                      </div>
                    ) : (
                      "إنشاء الحساب"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="text-center text-sm text-gray-500 mt-4">
          <p>بإنشاء حساب، أنت توافق على شروط الاستخدام وسياسة الخصوصية</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
