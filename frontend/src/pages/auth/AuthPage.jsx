import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight, BookOpen, CircleAlert, CircleCheck, Eye, EyeOff, Globe2,
  GraduationCap, IdCard, LockKeyhole, Mail, UserRound
} from "lucide-react";
import { loginStudent, loginTeacher, registerTeacher } from "../../api/auth.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useI18n } from "../../context/I18nContext.jsx";

function Field({ id, title, icon: Icon, password, revealText, ...input }) {
  const [visible, setVisible] = useState(false);
  return <div className="auth-field">
    <label htmlFor={id}>{title}</label>
    <div className="auth-input">
      <Icon size={19} aria-hidden />
      <input {...input} id={id} name={id} required
        type={password ? visible ? "text" : "password" : input.type || "text"} />
      {password && <button type="button" className="auth-reveal" aria-label={revealText}
        aria-pressed={visible} onClick={() => setVisible(!visible)}>
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>}
    </div>
  </div>;
}

function strongPassword(value) {
  return value.length >= 8 && /[a-z]/.test(value) && /[A-Z]/.test(value)
    && /[0-9]/.test(value) && /[^a-zA-Z0-9]/.test(value);
}

export default function AuthPage({ audience, mode }) {
  const { signIn } = useAuth();
  const { t, locale, setLocale } = useI18n();
  const navigate = useNavigate();
  const { state } = useLocation();
  const zh = locale === "zh";
  const student = audience === "student";
  const register = mode === "register";
  const account = student ? "stuId" : "email";
  const rememberKey = student ? "prefill_stu_id" : "prefill_email";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);
  const [remember, setRemember] = useState(() => !!localStorage.getItem(rememberKey));
  const [form, setForm] = useState(() => ({
    name: "", email: "", stuId: "", password: "", confirm: "",
    [account]: register ? "" : state?.email || localStorage.getItem(rememberKey) || ""
  }));
  const title = register
    ? student ? (zh ? "获取学生账号" : "Student access") : (zh ? "创建教师账号" : "Create a teacher account")
    : (zh ? "欢迎回来" : "Welcome back");
  const subtitle = register
    ? student ? t("studentSignupDisabled") : (zh ? "注册后即可开始设计课程、管理班级。" : "Plan lessons and manage your classes in one place.")
    : student ? (zh ? "使用老师分配的学号和密码登录。" : "Use the ID and password from your teacher.")
      : (zh ? "登录教师账号，进入备课工作台。" : "Sign in to your teaching workspace.");
  useEffect(() => {
    document.title = title + " · AI Lesson Planner";
  }, [title]);
  function bind(field) {
    return {
      id: field,
      value: form[field],
      onChange: e => {
        setForm(prev => ({ ...prev, [field]: e.target.value }));
        setError("");
      }
    };
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || (student && register)) return;
    const name = form.name.trim();
    const email = form.email.trim();
    const stuId = form.stuId.trim();
    const password = form.password.trim();
    if (!(student ? stuId : email) || !password || (register && !name)) return setError("required");
    if (!student && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("invalidEmail");
    if (register && !strongPassword(password)) return setError("passwordTooShort");
    if (register && password !== form.confirm.trim()) return setError("passwordMismatch");
    setError("");
    setBusy(true);
    try {
      if (register) {
        await registerTeacher({ name, email, password });
        navigate("/login", { replace: true, state: { email, registered: true } });
        return;
      }
      const data = student ? await loginStudent({ stuId, password }) : await loginTeacher({ email, password });
      if (!data?.token || !data.user) return setError("loginFailed");
      if (data.user.role && data.user.role !== audience) return setError("role");
      ["last_lesson_plan", "last_exercise"].forEach(key => localStorage.removeItem(key));
      if (remember) localStorage.setItem(rememberKey, student ? stuId : email);
      else localStorage.removeItem(rememberKey);
      if (student && data.must_change_password) localStorage.setItem("must_change_password", "1");
      else localStorage.removeItem("must_change_password");
      signIn(data, audience);
      window.location.replace(student
        ? data.must_change_password ? "/student/settings.html?force_password=1" : "/student/index.html"
        : "/teacher/index.html");
    } catch (err) {
      if (err.status === 409) setError(student ? "duplicateStudent" : "duplicate");
      else if (!err.status || err.status >= 500) setError("networkError");
      else setError(register ? "registrationFailed" : "loginFailed");
    } finally {
      setBusy(false);
    }
  }

  const errors = {
    role: zh ? "此账号属于另一端，请切换登录身份。" : "Switch to the other sign-in tab for this account.",
    duplicate: zh ? "此邮箱已注册，请直接登录。" : "This email is registered. Please sign in.",
    duplicateStudent: zh ? "学号重复，请联系老师核对。" : "Please ask your teacher to verify this student ID.",
    registrationFailed: zh ? "注册失败，请检查填写的信息。" : "Could not register. Check your details."
  };
  const revealText = zh ? "显示密码" : "Show password";
  return <main className="auth">
    <header className="auth-bar">
      <div className="brand"><img src="/assets/brand.svg" alt="" />AI Lesson Planner</div>
      <button className="language" type="button" onClick={() => setLocale(zh ? "en" : "zh")}>
        <Globe2 size={17} />{zh ? "English" : "简体中文"}
      </button>
    </header>
    <section className="auth-art">
      <img src="/assets/lesson-art.svg" alt="" />
      <h2>{student ? (zh ? "每次练习，都有收获" : "Make every practice count")
        : (zh ? "从一个想法，到一堂好课" : "From an idea to a lesson")}</h2>
      <p>{student ? (zh ? "完成课堂练习，回顾错题，跟踪学习进度。" : "Practice, review mistakes and track your progress.")
        : (zh ? "AI 辅助备课、设计练习，跟进每个班级的学习进度。" : "Plan with AI, create exercises and follow class progress.")}</p>
    </section>
    <section className="auth-side" aria-labelledby="auth-title">
      <div className="auth-content">
        <h1 id="auth-title">{title}</h1>
        <p className="auth-sub">{subtitle}</p>
        {!register && <nav className="roles" aria-label={zh ? "登录身份" : "Sign in as"}>
          <Link to="/login" id="teacherLink" aria-current={!student ? "page" : undefined}><BookOpen size={18} />{t("teacherPortal")}</Link>
          <Link to="/student/login" id="studentLink" aria-current={student ? "page" : undefined}><GraduationCap size={20} />{t("studentPortal")}</Link>
        </nav>}
        {state?.registered && <p role="status" className="auth-message success"><CircleCheck size={18}/>{t("registerSuccess")}</p>}
        {student && register ? <Link className="auth-primary" to="/student/login">{t("goToLogin")} <ArrowRight size={18} /></Link>
          : <form id={register ? "registerForm" : "loginForm"} onSubmit={submit}>
            {register && <Field {...bind("name")} title={t("name")} icon={UserRound}
              placeholder={zh ? "请输入姓名" : "Your name"} autoComplete="name" maxLength={50} />}
            <Field {...bind(account)} title={t(student ? "studentId" : "email")} icon={student ? IdCard : Mail}
              type={student ? "text" : "email"} autoComplete="username" maxLength={120}
              placeholder={student ? (zh ? "请输入学号" : "Student ID") : (zh ? "请输入邮箱地址" : "name@example.com")} />
            <Field {...bind("password")} title={t("password")} icon={LockKeyhole} password revealText={revealText}
              placeholder={zh ? "请输入密码" : "Enter your password"} autoComplete={register ? "new-password" : "current-password"} />
            {register && <>
              <small className="auth-hint">{t("passwordTooShort")}</small>
              <Field {...bind("confirm")} title={t("confirmPassword")} icon={LockKeyhole} password
                revealText={zh ? "显示确认密码" : "Show confirmation password"}
                placeholder={zh ? "请再次输入密码" : "Repeat your password"} autoComplete="new-password" />
            </>}
            {!register && <div className="auth-row">
              <label><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
                {zh ? (student ? "记住学号" : "记住邮箱") : (student ? "Remember ID" : "Remember email")}
              </label>
              <button type="button" aria-expanded={help} onClick={() => setHelp(!help)}>{t("forgotPassword")}</button>
            </div>}
            {help && <p className="auth-message">{student
              ? (zh ? "请联系任课教师，核对学号并重置密码。" : "Ask your teacher to check your ID and reset your password.")
              : (zh ? "如已在其他设备登录，可在设置中修改密码。无法登录时，请联系系统管理员。" : "If signed in on another device, change your password in Settings. Otherwise contact your administrator.")}</p>}
            {error && <p id="error" role="alert" className="auth-message error"><CircleAlert size={18} />{errors[error] || t(error)}</p>}
            <button id="submitBtn" type="submit" className="auth-primary" disabled={busy}>
              {busy ? t("loading") + "…" : register ? t("goToRegister") : t("signIn")}<ArrowRight size={19} />
            </button>
          </form>}
        {!student && <p className="auth-switch">
          {register ? (zh ? "已有教师账号？" : "Already registered? ") : (zh ? "还没有教师账号？" : "New here? ")}
          <Link to={register ? "/login" : "/register"}>{register ? t("goToLogin") : (zh ? "立即注册" : "Create account")}</Link>
        </p>}
      </div>
    </section>
  </main>;
}
