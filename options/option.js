const domainListElement = document.getElementById('domains-ul');

domainListElement.addEventListener('click', (event) => {
    if (event.target.classList.contains('remove-btn')) {
        const li = event.target.closest('li');
        let domain = li.firstChild.textContent.trim(); 
 
        if(confirm(`¿Estás seguro de que quieres dejar de bloquear ${domain}?`)){
            li.remove();
            deleteFromStorage(domain);
            alert(`El dominio ${domain} ha sido eliminado de la lista.`);
        }
    }
});

function deleteFromStorage(domain) {
    chrome.storage.local.get({ blockedDomains: [] }, (data) => {
        const domains = data.blockedDomains.filter((value) => value !== domain);
        
        chrome.storage.local.set({ blockedDomains: domains }, () => {
            console.log(`Dominio ${domain} eliminado de #ROOT.`);
            chrome.runtime.sendMessage({ action: "updateRules" });
        });
    });
}

chrome.storage.local.get({ blockedDomains: [] }, (data) => {
    const domains = data.blockedDomains;
    
    domainListElement.innerHTML = ""; 
    
    domains.forEach((value) => {
        let li = `<li class="list-element">${value} <button class="remove-btn">remove</button></li>`;
        domainListElement.insertAdjacentHTML("beforeend", li);
    });
});

document.getElementById('add-domain-btn').addEventListener('click', () => {
    const domainInput = document.getElementById('domain-input');
    const newDomain = domainInput.value.trim().toLowerCase();

    if (!newDomain) {
        alert("Por favor, ingresa un dominio válido.");
        return; 
    }

    chrome.storage.local.get({ blockedDomains: [] }, (data) => {
        if (data.blockedDomains.includes(newDomain)) {
            alert("Este dominio ya está bloqueado.");
            return;
        }

        const updatedList = [...data.blockedDomains, newDomain];

        chrome.storage.local.set({ blockedDomains: updatedList }, () => {
            console.log("Lista de #ROOT actualizada.");
            domainInput.value = "";
            
            let li = `<li class="list-element">${newDomain} <button class="remove-btn">remove</button></li>`;
            domainListElement.insertAdjacentHTML("beforeend", li);
            
            chrome.runtime.sendMessage({ action: "updateRules" });
            alert(`Dominio ${newDomain} añadido correctamente a la lista negra.`);
        });
    });
});

document.getElementById('view-list-btn').addEventListener('click', () => {
    const domainList = document.getElementById('domains-list');
    domainList.classList.toggle('hidden');
});

document.getElementById('clear-list-btn').addEventListener('click', ()=>{
    if(confirm("¿Estás seguro de que quieres vaciar TODA la lista de dominios bloqueados?")){
        domainListElement.innerHTML = ""
        chrome.storage.local.set({ blockedDomains: [] }, () => {
                console.log("Lista de #ROOT actualizada.");
                chrome.runtime.sendMessage({ action: "updateRules" });
                alert("La lista ha sido purgada completamente.");
        });
    }
})