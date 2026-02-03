const STORAGE_KEY = 'promptLibrary';

const promptForm = document.getElementById('prompt-form');
const promptTitle = document.getElementById('prompt-title');
const promptContent = document.getElementById('prompt-content');
const promptsContainer = document.getElementById('prompts-container');
const emptyMessage = document.getElementById('empty-message');

function getPrompts() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function savePrompts(prompts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getPreview(content, wordCount = 12) {
    const words = content.trim().split(/\s+/);
    if (words.length <= wordCount) {
        return content;
    }
    return words.slice(0, wordCount).join(' ') + '...';
}

function createPromptCard(prompt) {
    const card = document.createElement('div');
    card.className = 'prompt-card';
    card.dataset.id = prompt.id;

    const title = document.createElement('h3');
    title.textContent = prompt.title;

    const ratingUI = renderStarRating(prompt);

    const preview = document.createElement('p');
    preview.className = 'preview';
    preview.textContent = getPreview(prompt.content);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deletePrompt(prompt.id));

    card.appendChild(title);
    card.appendChild(ratingUI);
    card.appendChild(preview);
    card.appendChild(deleteBtn);

    return card;
}

function renderStarRating(prompt) {
    const container = document.createElement('div');
    container.className = 'rating';
    container.setAttribute('role', 'radiogroup');
    container.setAttribute('aria-label', `Rate "${prompt.title}"`);

    for (let i = 1; i <= 5; i++) {
        const btn = document.createElement('button');
        btn.className = `rating-star ${i <= prompt.rating ? 'filled' : 'outlined'}`;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(i === prompt.rating));
        btn.setAttribute('aria-label', `${i} star${i > 1 ? 's' : ''}`);
        btn.dataset.star = String(i);
        btn.textContent = i <= prompt.rating ? '★' : '☆';
        btn.addEventListener('click', () => handleRate(prompt.id, i));
        btn.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' && i < 5) handleRate(prompt.id, i + 1);
            if (e.key === 'ArrowLeft' && i > 1) handleRate(prompt.id, i - 1);
            if (e.key === 'Home') handleRate(prompt.id, 1);
            if (e.key === 'End') handleRate(prompt.id, 5);
        });
        container.appendChild(btn);
    }

    const clear = document.createElement('button');
    clear.className = 'rating-clear';
    clear.textContent = 'Clear';
    clear.setAttribute('aria-label', `Clear rating for "${prompt.title}"`);
    clear.addEventListener('click', () => handleRate(prompt.id, 0));
    container.appendChild(clear);

    return container;
}

function renderPrompts() {
    const prompts = getPrompts();
    promptsContainer.innerHTML = '';

    if (prompts.length === 0) {
        emptyMessage.classList.add('visible');
    } else {
        emptyMessage.classList.remove('visible');
        prompts.forEach(prompt => {
            const card = createPromptCard(prompt);
            promptsContainer.appendChild(card);
        });
    }
}

function addPrompt(title, content) {
    const prompts = getPrompts();
    const newPrompt = {
        id: generateId(),
        title: title,
        content: content,
        rating: 0,
        ratedAt: null,
        createdAt: new Date().toISOString()
    };
    prompts.unshift(newPrompt);
    savePrompts(prompts);
    renderPrompts();
}

function deletePrompt(id) {
    const prompts = getPrompts();
    const filtered = prompts.filter(prompt => prompt.id !== id);
    savePrompts(filtered);
    renderPrompts();
}

function handleRate(promptId, value) {
    const prompts = getPrompts();
    const idx = prompts.findIndex(p => p.id === promptId);
    if (idx === -1) return;

    prompts[idx].rating = value;
    prompts[idx].ratedAt = value > 0 ? new Date().toISOString() : null;
    savePrompts(prompts);
    renderPrompts();
}

promptForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = promptTitle.value.trim();
    const content = promptContent.value.trim();

    if (title && content) {
        addPrompt(title, content);
        promptForm.reset();
        promptTitle.focus();
    }
});

renderPrompts();
