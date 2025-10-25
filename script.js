document.addEventListener('DOMContentLoaded', () => {
    // CHAT POPUP: safe wiring (create a toggle button if missing)
    const chatPopup = document.getElementById('chatPopup');
    const chatBody = document.getElementById('chatBody');
    const chatInput = document.getElementById('chatInput');
    const closeButton = document.querySelector('.chat-header span');
    const CHAT_WEBHOOK = 'https://assistant-72f31e.zapier.app';

    let chatButton = document.querySelector('.chat-support-button');

    if (chatPopup) {
        // ensure hidden initially
        chatPopup.style.display = 'none';

        // if there's no explicit chat button in the page, create one
        if (!chatButton) {
            chatButton = document.createElement('button');
            chatButton.className = 'chat-support-button';
            chatButton.textContent = 'Chat';
            // minimal styling to float at bottom-right
            chatButton.style.position = 'fixed';
            chatButton.style.right = '20px';
            chatButton.style.bottom = '20px';
            chatButton.style.zIndex = '9999';
            chatButton.style.padding = '10px 14px';
            chatButton.style.borderRadius = '8px';
            chatButton.style.background = '#e50914';
            chatButton.style.color = 'white';
            chatButton.style.border = 'none';
            chatButton.style.cursor = 'pointer';
            document.body.appendChild(chatButton);
        }

        const toggleChat = () => {
            chatPopup.style.display = (chatPopup.style.display === 'none' || chatPopup.style.display === '') ? 'block' : 'none';
        };

        chatButton.addEventListener('click', toggleChat);
        if (closeButton) closeButton.addEventListener('click', () => { chatPopup.style.display = 'none'; });

        // Send message wiring
        const sendBtn = chatPopup.querySelector('.chat-footer button');
        const sendMessage = () => {
            if (!chatInput || !chatBody) return;
            const msg = chatInput.value.trim();
            if (!msg) return;
            // append user message
            const userEl = document.createElement('p');
            userEl.innerHTML = `<strong>You:</strong> ${escapeHtml(msg)}`;
            chatBody.appendChild(userEl);
            chatInput.value = '';
            chatBody.scrollTop = chatBody.scrollHeight;

            // POST to webhook (best-effort)
            fetch(CHAT_WEBHOOK, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: msg })
            }).then(r => r.json()).then(data => {
                const bot = document.createElement('p');
                const botText = data && data.response ? data.response : "I'm sorry, I couldn't understand that.";
                bot.innerHTML = `<strong>Support Bot:</strong> ${escapeHtml(botText)}`;
                chatBody.appendChild(bot);
                chatBody.scrollTop = chatBody.scrollHeight;
            }).catch(err => {
                console.error('Chat webhook error', err);
                const bot = document.createElement('p');
                bot.innerHTML = `<strong>Support Bot:</strong> There was an error connecting to support.`;
                chatBody.appendChild(bot);
                chatBody.scrollTop = chatBody.scrollHeight;
            });
        };

        if (sendBtn) sendBtn.addEventListener('click', sendMessage);
        if (chatInput) chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendMessage(); } });
    }

    // LEVEL / PROGRESS HELPERS: safe wiring
    // Unlock levels based on localStorage keys used elsewhere in the project
    try {
        const levelsNodes = document.querySelectorAll('.level');
        const completedLevels = parseInt(localStorage.getItem('completedLevels')) || 1;
        levelsNodes.forEach(level => {
            const levelNumber = parseInt(level.getAttribute('data-level')) || NaN;
            if (!isNaN(levelNumber) && levelNumber <= completedLevels) {
                level.classList.remove('locked');
                level.classList.add('unlocked');
                // ensure navigation works if href present
                level.addEventListener('click', () => {
                    const href = level.getAttribute('href');
                    if (href) window.location.href = href;
                });
            } else {
                level.classList.remove('unlocked');
                level.classList.add('locked');
                level.addEventListener('click', (e) => {
                    e.preventDefault();
                    alert(`Complete Level ${completedLevels} to unlock this!`);
                });
            }
        });

        const markCompletionButton = document.getElementById('completeLesson');
        if (markCompletionButton) {
            markCompletionButton.addEventListener('click', () => {
                const next = completedLevels + 1;
                localStorage.setItem('completedLevels', next);
                alert(`Level ${completedLevels} completed! Level ${next} is now unlocked.`);
                window.location.href = 'levels.html';
            });
        }
    } catch (e) {
        console.error('Error binding level UI', e);
    }

    // Simple helper to escape HTML inserted into chat
    function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // Helper: exercise button redirect
    const exerciseBtn = document.getElementById('exerciseBtn');
    if (exerciseBtn) exerciseBtn.addEventListener('click', () => { window.location.href = 'levels.html'; });
});
