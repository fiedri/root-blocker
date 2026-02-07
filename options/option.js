const domainListElement = document.getElementById('domains-ul');
const keywordListElement = document.getElementById('keywords-ul');

domainListElement.addEventListener('click', eventListenerList)
keywordListElement.addEventListener('click', eventListenerList)

function eventListenerList(event){
    if (event.target.classList.contains('remove-btn')) {
        const li = event.target.closest('li');
        let keyword = li.firstChild.textContent.trim(); 
 
        if(confirm(`¿Estás seguro de que quieres dejar de bloquear ${keyword}?`)){
            li.remove();
            deleteFromStorage('blockedKeyword',keyword);
            alert(`${keyword} ha sido eliminado de la lista.`);
        }
    }
}
function deleteFromStorage(key, itemTodelete) {
    chrome.storage.local.get({ [key]: [] }, (data) => {
        const filteredList = data[key].filter((value) => value !== domain);
        
        chrome.storage.local.set({ [key]: filteredList }, () => {
            console.log(`${itemTodelete} eliminado de #ROOT.`);
            chrome.runtime.sendMessage({ action: "updateRules" });
        });
    });
}

function renderLists(key, list){
    chrome.storage.local.get({ [key]: [] }, (data) => {
    const items = data[key];
    
    list.innerHTML = ""; 
    
    items.forEach((value) => {
        let li = `<li class="list-element">${value} <button class="remove-btn">remove</button></li>`;
        list.insertAdjacentHTML("beforeend", li);
    });
});
}
renderLists('blockedDomains', domainListElement)
renderLists('blockedKeyword', keywordListElement)
function addItemtoList(input, key, list){
    const element = document.getElementById(input);
    const item = element.value.trim().toLowerCase()
    if(!item){
        alert("Por favor, ingresa un dominio válido.");
        return; 
    }
    chrome.storage.local.get({[key]: []}, (data)=>{
        if(data[key].includes(item)){
            alert("Este Item ya está bloqueado.");
            return;
        }
        const updatedList = [...data[key], item];
        chrome.storage.local.set({ [key] : updatedList}, ()=>{
            console.log("Lista de #ROOT actualizada.");
            element.value = "";
            
            let li = `<li class="list-element">${item} <button class="remove-btn">remove</button></li>`;
            list.insertAdjacentHTML("beforeend", li);
            
            chrome.runtime.sendMessage({ action: "updateRules" });
            alert(`${item} añadido correctamente a la lista negra.`);
        })
    })
}

document.getElementById('add-keyword-btn').addEventListener('click', ()=>{
    addItemtoList('keyword-input', 'blockedKeyword', keywordListElement)
})

document.getElementById('add-domain-btn').addEventListener('click', ()=>{
    addItemtoList('domain-input', 'blockedDomains', domainListElement)
})


// ver lista
document.getElementById('view-list-btn-domains').addEventListener('click', () => {
    const domainList = document.getElementById('domains-list');
    domainList.classList.toggle('hidden');
});

document.getElementById('view-list-btn-keyword').addEventListener('click', () => {
    const keywordList = document.getElementById('keywords-list');
    keywordList.classList.toggle('hidden');
});


document.getElementById('clear-list-btn-domains').addEventListener('click', ()=>{
    if(confirm("¿Estás seguro de que quieres vaciar TODA la lista de dominios bloqueados?")){
        domainListElement.innerHTML = ""
        chrome.storage.local.set({ blockedDomains: [] }, () => {
                console.log("Lista de #ROOT actualizada.");
                chrome.runtime.sendMessage({ action: "updateRules" });
                alert("La lista ha sido purgada completamente.");
        });
    }
})
