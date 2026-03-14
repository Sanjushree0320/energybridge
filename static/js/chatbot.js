document.addEventListener('DOMContentLoaded', () => {
    const chatBtn = document.getElementById('chatbot-button');
    const chatWindow = document.getElementById('chatbot-window');
    const chatClose = document.getElementById('chatbot-close');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    console.log("Chatbot logic starting...");
    if (chatBtn && chatWindow && chatMessages) {
        console.log("All chatbot elements found");

        // Toggle Chat Window
        chatBtn.addEventListener('click', () => {
            console.log("Chat button clicked");
            chatWindow.classList.toggle('scale-0');
            chatWindow.classList.toggle('opacity-0');
            chatWindow.classList.toggle('pointer-events-none');
            if (!chatWindow.classList.contains('scale-0')) {
                chatInput.focus();
            }
        });

        chatClose.addEventListener('click', () => {
            chatWindow.classList.add('scale-0', 'opacity-0', 'pointer-events-none');
        });

        // Add User Message to UI
        const appendUserMsg = (text) => {
            console.log("Appending user msg:", text);
            const div = document.createElement('div');
            div.className = "flex items-start justify-end gap-3 mb-4 animate-fade-in-up";
            div.innerHTML = `
                <div class="bg-neon text-dark font-medium text-sm p-3 rounded-2xl rounded-tr-none shadow-[0_0_15px_rgba(0,255,156,0.2)]">
                    ${text}
                </div>
            `;
            chatMessages.appendChild(div);
            div.scrollIntoView({ behavior: 'smooth', block: 'end' });
        };

        // Add Bot Message to UI
        const appendBotMsg = (text) => {
            console.log("Appending bot msg:", text);
            const div = document.createElement('div');
            div.className = "flex items-start gap-3 mb-4 animate-fade-in-up";
            div.innerHTML = `
                <div class="w-8 h-8 bg-neon/10 border border-neon/30 text-neon rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <i class="fa-solid fa-robot text-xs"></i>
                </div>
                <div class="bg-dark-800 border border-white/5 text-slate-300 text-sm p-3 rounded-2xl rounded-tl-none shadow-sm">
                    ${text}
                </div>
            `;
            chatMessages.appendChild(div);
            div.scrollIntoView({ behavior: 'smooth', block: 'end' });
        };

        // Handle suggestion clicks
        document.querySelectorAll('.chat-sugg').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const query = e.target.textContent;
                console.log("Suggestion clicked:", query);
                chatInput.value = query;
                chatForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
            });
        });

        // Handle Form Submit
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            console.log("Form submitted with text:", text);
            if (!text) return;

            appendUserMsg(text);
            chatInput.value = '';

            // Add loading state
            const loadingId = 'loading-' + Date.now();
            const loadingDiv = document.createElement('div');
            loadingDiv.id = loadingId;
            loadingDiv.className = "flex items-start gap-3 mb-4 animate-pulse";
            loadingDiv.innerHTML = `
                <div class="w-8 h-8 bg-neon/10 border border-neon/30 text-neon rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <i class="fa-solid fa-spinner fa-spin text-xs"></i>
                </div>
                <div class="bg-dark-800 border border-white/5 text-slate-500 text-sm p-3 rounded-2xl rounded-tl-none">
                    AI is thinking...
                </div>
            `;
            chatMessages.appendChild(loadingDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;

            try {
                console.log("Fetching /api/chat...");
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: text })
                });
                
                const data = await response.json();
                console.log("API Response:", data);
                
                // Remove loading
                const loadingEl = document.getElementById(loadingId);
                if (loadingEl) loadingEl.remove();
                
                if (data.reply) {
                    appendBotMsg(data.reply);
                } else {
                    appendBotMsg("I'm sorry, I'm having trouble analyzing that right now. Try asking about solar or AC tips!");
                }
            } catch (err) {
                console.error("Chat error:", err);
                const loadingEl = document.getElementById(loadingId);
                if (loadingEl) loadingEl.remove();
                appendBotMsg("Connection error! Please make sure the server is running.");
            }
        });
    } else {
        console.error("Chatbot elements missing!", { chatBtn, chatWindow, chatMessages });
    }
});
