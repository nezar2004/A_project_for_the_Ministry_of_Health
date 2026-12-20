// This small script runs before Firebase modules finish downloading.
(function () {
  const form = document.getElementById("doctorLoginForm");
  const button = form?.querySelector('[type="submit"]');
  const status = document.getElementById("doctorLoginStatus");
  if (!form || !button || !status) return;
  let ready = false;
  let timer;
  const text = (ar, en) => document.documentElement.lang === "en" ? en : ar;

  function setState(phase) {
    window.clearTimeout(timer);
    const busy = !["ready", "idle"].includes(phase);
    if (phase === "ready" || phase === "idle") ready = true;
    button.disabled = busy;
    status.hidden = !busy;
    form.setAttribute("aria-busy", String(busy));
    if (busy) button.setAttribute("aria-busy", "true");
    else button.removeAttribute("aria-busy");

    if (phase === "preparing") {
      button.textContent = text("جارٍ تجهيز الدخول…", "Preparing sign-in…");
      status.textContent = text("جارٍ تجهيز تسجيل الدخول، انتظر قليلًا…", "Preparing sign-in. Please wait…");
    } else if (phase === "signing-in") {
      button.textContent = text("جارٍ تسجيل الدخول…", "Signing in…");
      status.textContent = text("جارٍ التحقق من بيانات الدخول. يرجى الانتظار…", "Checking your sign-in details. Please wait…");
    } else if (phase === "opening") {
      button.textContent = text("جارٍ فتح اللوحة…", "Opening dashboard…");
      status.textContent = text("نجح تسجيل الدخول. جارٍ فتح لوحة الطبيب…", "Signed in successfully. Opening your dashboard…");
    } else {
      button.textContent = text("تسجيل الدخول", "Login");
      status.textContent = "";
    }
    if (busy) {
      timer = window.setTimeout(() => {
        status.textContent = phase === "preparing"
          ? text("تجهيز الدخول يتأخر. تحقق من الإنترنت، أو حدّث الصفحة إذا استمر الانتظار.", "Sign-in preparation is taking longer. Check your connection, or reload if it continues.")
          : text("الاتصال يستغرق وقتًا أطول من المعتاد. ما زالت المحاولة جارية، يرجى الانتظار…", "The connection is taking longer than usual. Your request is still in progress. Please wait…");
      }, 15000);
    }
  }

  form.addEventListener("submit", event => {
    if (!ready) event.preventDefault();
  });
  window.AmalDoctorLoginFeedback = { setState };
  setState("preparing");
})();
