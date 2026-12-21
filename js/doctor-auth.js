import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

const doctorFirebaseConfig = {
    apiKey: "AIzaSyClPA_4ZjzUrnERb_k-6yBtgb9AB7QIryA",
    authDomain: "dataofhosp.firebaseapp.com",
    projectId: "dataofhosp",
    storageBucket: "dataofhosp.firebasestorage.app",
    messagingSenderId: "908860921572",
    appId: "1:908860921572:web:1fce145520ef5ecd7b7ef1"
  };

const auth = getAuth(initializeApp(doctorFirebaseConfig));
const form = document.getElementById("doctorLoginForm");
const button = form?.querySelector('[type="submit"]');
const loginError = document.getElementById("loginError");
const loginSuccess = document.getElementById("loginSuccess");
let signingIn = false;
let redirected = false;

// Wake the existing API while the user enters credentials, without delaying sign-in.
if (typeof fetch === "function" && typeof AbortSignal !== "undefined") {
  fetch("https://amal-medical-assistant.onrender.com/health", {
    cache: "no-store", signal: AbortSignal.timeout(60000)
  }).catch(() => {});
}

function showError(message) {
  window.AmalDoctorLoginFeedback?.setState("idle");
  loginError.textContent = message;
  loginError.style.display = "block";
  loginSuccess.style.display = "none";
}

function openDashboard() {
  if (redirected) return;
  redirected = true;
  window.AmalDoctorLoginFeedback?.setState("opening");
  // Session metadata is not an authorization source. The dashboard verifies
  // the signed-in UID, email, project and enabled doctorAccess record via the API.
  window.sessionStorage.removeItem("doctorAuth");
  window.location.replace("doctor_dashboard.html");
}

const notice = window.sessionStorage.getItem("doctorLoginNotice");
if (notice === "access-denied") {
  window.sessionStorage.removeItem("doctorLoginNotice");
  showError(Amal.text("هذا الحساب غير مخوّل للدخول كطبيب. تواصل مع مسؤول النظام.", "This account is not authorized as a doctor. Contact the administrator."));
}

onAuthStateChanged(auth, user => {
  if (user && !signingIn) openDashboard();
});

form?.addEventListener("submit", async event => {
  event.preventDefault();
  if (signingIn || redirected) return;
  const email = document.getElementById("doctorEmail").value.trim().toLowerCase();
  const password = document.getElementById("doctorPassword").value;
  loginError.style.display = "none";
  loginSuccess.style.display = "none";
  if (!email || !password) {
    showError(Amal.text("يرجى إدخال البريد الإلكتروني وكلمة المرور.", "Enter your email and password."));
    return;
  }
  signingIn = true;
  const originalLabel = button.textContent;
  window.AmalDoctorLoginFeedback?.setState("signing-in");
  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  button.textContent = Amal.text("جارٍ تسجيل الدخول…", "Signing in…");
  try {
    await signInWithEmailAndPassword(auth, email, password);
    openDashboard();
  } catch (error) {
    const invalid = ["auth/invalid-credential", "auth/user-not-found", "auth/wrong-password"].includes(error.code);
    showError(invalid ? Amal.text("البريد الإلكتروني أو كلمة المرور غير صحيحة.", "Incorrect email or password.") :
      error.code === "auth/invalid-email" ? Amal.text("صيغة البريد الإلكتروني غير صحيحة.", "Enter a valid email address.") :
      error.code === "auth/too-many-requests" ? Amal.text("محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.", "Too many attempts. Please wait and retry.") :
      Amal.text("تعذر تسجيل الدخول. تحقق من اتصالك وأعد المحاولة.", "Could not sign in. Check your connection and retry."));
  } finally {
    signingIn = false;
    if (!redirected) {
      button.disabled = false;
      button.removeAttribute("aria-busy");
      button.textContent = originalLabel;
    }
  }
});

window.togglePassword = (inputId, toggle) => {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = input.type === "password" ? "text" : "password";
  if (toggle) toggle.textContent = input.type === "password" ? Amal.text("إظهار", "Show") : Amal.text("إخفاء", "Hide");
};
document.getElementById("goHomeBtn")?.addEventListener("click", () => {
  window.location.href = "index.html";
});
window.AmalDoctorLoginFeedback?.setState("ready");
