
const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

let history = [];

function addMessage(text, sender) {
    const message = document.createElement("div");
    message.className = `message ${sender}`;

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = sender === "user" ? "You" : "✦";

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = text;

    message.appendChild(avatar);
    message.appendChild(content);

    chatBox.appendChild(message);
    chatBox.scrollTop = chatBox.scrollHeight;

    return message;
}

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || sendBtn.disabled) return;

    const welcome = document.getElementById("welcome");
    if (welcome) welcome.remove();

    addMessage(message, "user");

    userInput.value = "";
    userInput.style.height = "auto";
    sendBtn.disabled = true;

    const loading = addMessage("Thinking...", "bot");

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message,
                history: history
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Request failed");
        }

        loading.querySelector(".message-content").textContent =
            data.reply;

        history.push(
            { role: "user", text: message },
            { role: "model", text: data.reply }
        );

    } catch (error) {
        loading.querySelector(".message-content").textContent =
            "Sorry! " + error.message;
    }

    sendBtn.disabled = false;
    userInput.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
}

function useSuggestion(text) {
    userInput.value = text;
    sendMessage();
}

userInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

userInput.addEventListener("input", function () {
    this.style.height = "auto";
    this.style.height = this.scrollHeight + "px";
});

clearBtn.addEventListener("click", function () {
    history = [];

    chatBox.innerHTML = `
        <div class="welcome" id="welcome">
            <div class="welcome-icon">✦</div>
            <h1>How can I help you today?</h1>
            <p>Ask me anything. Let's get started!</p>
        </div>
    `;
});
