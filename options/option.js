// --- CONSTANTS & DOM ELEMENTS ---
const domainListElement = document.getElementById('domains-ul');
const keywordListElement = document.getElementById('keywords-ul');

// --- INITIALIZATION ---
renderLists('blockedDomains', domainListElement);
renderLists('blockedKeyword', keywordListElement);

// --- MAIN FUNCTIONS ---
function renderLists(key, list) {
    chrome.storage.local.get({ [key]: [] }, (data) => {
        const items = data[key];
        list.innerHTML = "";
        items.forEach((value) => {
            let li = `<li class="list-element">${value} <button class="remove-btn">remove</button></li>`;
            list.insertAdjacentHTML("beforeend", li);
        });
    });
}

function addItemtoList(input, key, list) {
    const element = document.getElementById(input);
    const item = element.value.trim().toLowerCase();
    if (!item) {
        alert("Por favor, ingresa un valor válido.");
        return;
    }
    chrome.storage.local.get({ [key]: [] }, (data) => {
        if (data[key].includes(item)) {
            alert("Este Item ya está bloqueado.");
            return;
        }
        const updatedList = [...data[key], item];
        chrome.storage.local.set({ [key]: updatedList }, () => {
            element.value = "";
            let li = `<li class="list-element">${item} <button class="remove-btn">remove</button></li>`;
            list.insertAdjacentHTML("beforeend", li);
            chrome.runtime.sendMessage({ action: "updateRules" });
            alert(`${item} añadido correctamente.`);
        });
    });
}

function deleteFromStorage(key, itemTodelete) {
    chrome.storage.local.get({ [key]: [] }, (data) => {
        const filteredList = data[key].filter((value) => value !== itemTodelete);
        chrome.storage.local.set({ [key]: filteredList }, () => {
            chrome.runtime.sendMessage({ action: "updateRules" });
        });
    });
}

function clearlIst(list, key) {
    if (confirm(`¿Estás seguro de que quieres vaciar TODA la lista?`)) {
        list.innerHTML = "";
        chrome.storage.local.set({ [key]: [] }, () => {
            chrome.runtime.sendMessage({ action: "updateRules" });
            alert("La lista ha sido purgada completamente.");
        });
    }
}

function eventListenerList(event, key) {
    if (event.target.classList.contains('remove-btn')) {
        const li = event.target.closest('li');
        let item = li.firstChild.textContent.trim();
        if (confirm(`¿Estás seguro de que quieres dejar de bloquear ${item}?`)) {
            li.remove();
            deleteFromStorage(key, item);
            alert(`${item} ha sido eliminado de la lista.`);
        }
    }
}

// --- EVENT LISTENERS ---

// Removal Listeners
domainListElement.addEventListener('click', (e) => eventListenerList(e, 'blockedDomains'));
keywordListElement.addEventListener('click', (e) => eventListenerList(e, 'blockedKeyword'));

// Addition Listeners
document.getElementById('add-domain-btn').addEventListener('click', () => {
    addItemtoList('domain-input', 'blockedDomains', domainListElement);
});

document.getElementById('add-keyword-btn').addEventListener('click', () => {
    addItemtoList('keyword-input', 'blockedKeyword', keywordListElement);
});

// View Toggle Listeners
document.getElementById('view-list-btn-domains').addEventListener('click', () => {
    document.getElementById('domains-list').classList.toggle('hidden');
});

document.getElementById('view-list-btn-keyword').addEventListener('click', () => {
    document.getElementById('keywords-list').classList.toggle('hidden');
});

// Clear List Listeners
document.getElementById('clear-list-btn-domains').addEventListener('click', () => {
    clearlIst(domainListElement, 'blockedDomains');
});

document.getElementById('clear-list-btn-keywords').addEventListener('click', () => {
    clearlIst(keywordListElement, 'blockedKeyword');
});
