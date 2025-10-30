document.addEventListener('DOMContentLoaded', () => {
    const saveBtn = document.getElementById('save-btn');
    const promptText = document.getElementById('prompt-text');
    const promptTag = document.getElementById('prompt-tag');
    const promptsList = document.getElementById('prompts-list');

    // Load saved prompts when the popup is opened
    loadPrompts();

    // Save a new prompt
    saveBtn.addEventListener('click', () => {
        const text = promptText.value.trim();
        const tag = promptTag.value.trim();

        if (text) {
            savePrompt(text, tag);
            promptText.value = '';
            promptTag.value = '';
        }
    });

    // Function to save a prompt
    function savePrompt(text, tag) {
        chrome.storage.local.get({ prompts: [] }, (result) => {
            const prompts = result.prompts;
            const newPrompt = {
                id: `prompt_${Date.now()}`,
                text,
                tag,
                date: new Date().toISOString()
            };
            prompts.unshift(newPrompt);
            chrome.storage.local.set({ prompts }, () => {
                loadPrompts();
            });
        });
    }

    // Function to load and display prompts
    function loadPrompts() {
        chrome.storage.local.get({ prompts: [] }, (result) => {
            const prompts = result.prompts;
            promptsList.innerHTML = ''; // Clear the list

            if (prompts.length === 0) {
                promptsList.innerHTML = '<p class="text-gray-500 text-center">No prompts saved yet.</p>';
                return;
            }

            prompts.forEach(prompt => {
                const promptCard = document.createElement('div');
                promptCard.className = 'prompt-card bg-gray-700 p-3 rounded-lg flex flex-col hover:bg-gray-600 transition-colors';
                promptCard.dataset.id = prompt.id;

                const textDiv = document.createElement('div');
                textDiv.className = 'text text-gray-300 mb-2 overflow-hidden text-ellipsis whitespace-nowrap';
                textDiv.textContent = prompt.text.split('\n')[0];
                promptCard.appendChild(textDiv);

                if (prompt.tag) {
                    const tagDiv = document.createElement('div');
                    tagDiv.className = 'tag text-xs italic text-gray-400 mb-3';
                    tagDiv.textContent = `#${prompt.tag}`;
                    promptCard.appendChild(tagDiv);
                }

                const actionsDiv = document.createElement('div');
                actionsDiv.className = 'actions flex gap-2 mt-auto';

                const copyBtn = document.createElement('button');
                copyBtn.className = 'copy-btn bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded-md text-sm flex-grow';
                copyBtn.textContent = 'Copy';
                copyBtn.addEventListener('click', () => {
                    copyPrompt(prompt.text);
                });

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded-md text-sm flex-grow';
                deleteBtn.textContent = 'Delete';
                deleteBtn.addEventListener('click', () => {
                    deletePrompt(prompt.id);
                });

                actionsDiv.appendChild(copyBtn);
                actionsDiv.appendChild(deleteBtn);
                promptCard.appendChild(actionsDiv);

                promptsList.appendChild(promptCard);
            });
        });
    }

    // Function to copy a prompt
    function copyPrompt(text) {
        navigator.clipboard.writeText(text).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    }

    // Function to delete a prompt
    function deletePrompt(id) {
        chrome.storage.local.get({ prompts: [] }, (result) => {
            let prompts = result.prompts;
            prompts = prompts.filter(prompt => prompt.id !== id);
            chrome.storage.local.set({ prompts }, () => {
                loadPrompts();
            });
        });
    }
});
