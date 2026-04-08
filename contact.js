function sendMessage(event) {
  event.preventDefault();

  const status = document.getElementById("status");
  const form = document.getElementById("contactForm");
  const button = form.querySelector("button");

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  // ===== VALIDATION =====
  if (!name || !email || !message) {
    status.innerText = "⚠️ Please fill all fields.";
    status.style.color = "orange";
    return;
  }

  if (!email.includes("@")) {
    status.innerText = "⚠️ Please enter a valid email.";
    status.style.color = "orange";
    return;
  }

  // ===== UI LOCK =====
  button.disabled = true;
  status.innerText = "Sending...";
  status.style.color = "white";

  const params = { name, email, message };

  emailjs.send(
    "service_a7ayyfv",
    "template_4acypww",
    params
  )
  .then(() => {
    status.innerText = "✅ Message sent successfully!";
    status.style.color = "lightgreen";
    form.reset();
  })
  .catch((error) => {
    status.innerText = "❌ Failed to send message. Try again.";
    status.style.color = "red";
    console.error(error);
  })
  .finally(() => {
    button.disabled = false;
  });
}

// ===== ATTACH EVENT =====
document.getElementById("contactForm").addEventListener("submit", sendMessage);