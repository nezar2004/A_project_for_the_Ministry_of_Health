// Medical assistant and support panel controls.
	document.addEventListener("DOMContentLoaded", () => {
	  const chatToggle = document.getElementById("chat-toggle");
	  const chatWidget = document.getElementById("chat-widget");
	  const closeChat = document.getElementById("closeChat");

	  const openReminderPanel = document.getElementById("openReminderPanel");
	  const reminderPanel = document.getElementById("reminderPanel");
	  const closeReminderPanel = document.getElementById("closeReminderPanel");

	  const overlay = document.getElementById("overlay");

	  const sendBtn = document.getElementById("send-btn");
	  const userInput = document.getElementById("user-input");
	  const chatBody = document.getElementById("chat-body");

	  function closeAllPanels() {
		chatWidget.classList.remove("active");
		reminderPanel.classList.remove("active");
		overlay.classList.remove("active");
	  }

	  function openPanel(panel) {
        closeAllPanels();
        panel.classList.add("active");
        overlay.classList.add("active");
        const menu = document.getElementById("mainNav");
        if (menu?.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(menu, {toggle:false}).hide();
      }
      chatToggle?.addEventListener("click", () => openPanel(chatWidget));
      document.querySelector('[data-open-panel="chat"]')?.addEventListener("click", event => {
        event.preventDefault();
        openPanel(chatWidget);
      });
      document.querySelector('[data-open-panel="reminders"]')?.addEventListener("click", event => {
        event.preventDefault();
        openPanel(reminderPanel);
      });

	  if (closeChat) {
		closeChat.addEventListener("click", () => {
		  chatWidget.classList.remove("active");
		  if (!reminderPanel.classList.contains("active")) {
			overlay.classList.remove("active");
		  }
		});
	  }

	  if (openReminderPanel) {
		openReminderPanel.addEventListener("click", () => {
          openPanel(reminderPanel);
		});
	  }

	  if (closeReminderPanel) {
		closeReminderPanel.addEventListener("click", () => {
		  reminderPanel.classList.remove("active");
		  if (!chatWidget.classList.contains("active")) {
			overlay.classList.remove("active");
		  }
		});
	  }

	  if (overlay) {
		overlay.addEventListener("click", () => {
		  closeAllPanels();
		});
	  }

	  async function askGemini(question) {
		const response = await fetch("https://amal-medical-assistant.onrender.com/api/chat", {
          signal: AbortSignal.timeout(120000),
		  method: "POST",
		  headers: {
			"Content-Type": "application/json"
		  },
		  body: JSON.stringify({ question, language: Amal.language() })
		});

		const data = await response.json().catch(() => ({answer: Amal.text("الخدمة تتأخر بالاستجابة. حاول بعد قليل.", "The service is taking longer to respond. Please retry shortly.")}));

		if (!response.ok) {
		  throw new Error(data.answer || "حدث خطأ أثناء الاتصال بالسيرفر.");
		}

		return data.answer || "لم يصلني رد من السيرفر.";
	  }

	  function appendMessage(className, content) {
		const div = document.createElement("div");
		div.className = className;
		div.textContent = content;
		chatBody.appendChild(div);
		chatBody.scrollTop = chatBody.scrollHeight;
		return div;
	  }

	  async function handleSend() {
		const question = userInput.value.trim();
		if (!question || sendBtn.disabled) return;

		sendBtn.disabled = true;
		userInput.disabled = true;

		appendMessage("user-message", question);
		userInput.value = "";

		const typingEl = appendMessage("typing", Amal.text("جاري الاتصال بالمساعد... قد يتأخر أول رد بعد الخمول.", "Connecting to the assistant... the first reply after inactivity may take longer."));

		try {
		  const answer = await askGemini(question);
		  typingEl.remove();
		  appendMessage("bot-message", answer);
		} catch (err) {
		  typingEl.remove();
		  userInput.value = question;
          appendMessage("bot-message", ["AbortError","TimeoutError"].includes(err.name) ? Amal.text("تأخر الاتصال بالمساعد. سؤالك محفوظ؛ حاول الإرسال بعد قليل.", "The assistant timed out. Your question is preserved; retry shortly.") : (err.message || Amal.text("تعذر الاتصال بالمساعد.", "Unable to reach the assistant.")));
		  console.error("Chat error:", err);
		} finally {
		  sendBtn.disabled = false;
		  userInput.disabled = false;
		  userInput.focus();
		}
	  }

	  if (sendBtn) {
		sendBtn.addEventListener("click", handleSend);
	  }

	  if (userInput) {
		userInput.addEventListener("keydown", (e) => {
		  if (e.key === "Enter") {
			e.preventDefault();
			handleSend();
		  }
		});
	  }
	});

