const urlInput = document.getElementById('url');
const minutesInput = document.getElementById('minutes');
const statusContainer = document.getElementById('status-container');
const timerDisplay = document.getElementById('timer');
const inputsContainer = document.querySelectorAll('.input-group');
const unblockedViewContainer = document.getElementById('unblocked-view')
const blockedView = document.getElementById('blocked-view')


let timerInterval;

document.addEventListener('DOMContentLoaded', async () => {
    const getCurrentDomain = async () =>{
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab && tab.url) {
            try {
                const url = new URL(tab.url);
                const hostname = url.hostname.replace('www.', '');
                return hostname 
            } catch (e) {
                return
            }
        }

    }

    const currentDomain = await getCurrentDomain()

    chrome.storage.local.get({'blockedDomains': []}, async(data)=>{
        const find = data.blockedDomains.find(domain => domain == currentDomain)
        if(!find){
            document.getElementById('display-domain').innerHTML = currentDomain
             unblockedViewContainer.classList.remove('hidden')
             blockedView.classList.add('hidden')
        }else{
            blockedView.classList.remove('hidden')
            unblockedViewContainer.classList.add('hidden')
        }

    })
    chrome.storage.local.get(['unlockTime', 'targetUrl'], async (data) => {
        const now = Date.now();

        if (data.unlockTime && data.unlockTime > now) {
            updateUIState(true); 
            startCountdownDisplay(data.unlockTime);
        } else {
            if(currentDomain){
                urlInput.value = currentDomain;

            }else{
                console.log("Url invalida")
            }
        }
    });
});

document.getElementById('start-btn').addEventListener('click', () => {
    const url = urlInput.value.trim(); 
    const minutes = parseInt(minutesInput.value);

    if (!url || isNaN(minutes) || minutes <= 0) {
        alert('DEFINE TU OBJETIVO CORRECTAMENTE.');
        return;
    }

    const now = Date.now();
    const unlockTime = now + (minutes * 60 * 1000); 

    chrome.storage.local.set({
        unlockTime: unlockTime,
        targetUrl: url
    }, () => {
        // Enviamos el dominio para crear la regla de excepción
        chrome.runtime.sendMessage({ 
            action: "startTimer", 
            duration: minutes, 
            domain: url 
        });
        
        reloadUrl(url)

        updateUIState(true);
        startCountdownDisplay(unlockTime);
    });
});

document.getElementById('reset-btn').addEventListener('click', () => {
    if(confirm("El tiempo se reiniciará y volverá el bloqueo.")) {
        clearInterval(timerInterval);
        let targetUrl
        chrome.storage.local.get(['targetUrl'], (data)=>{
            targetUrl = data.targetUrl
        })
        chrome.storage.local.remove(['unlockTime', 'targetUrl'], () => {
            chrome.runtime.sendMessage({ action: "stopControl" });
            updateUIState(false); 
            reloadUrl(targetUrl)
        });
    }
});

document.getElementById("config-btn").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
});

document.getElementById('quick-block-btn').addEventListener('click', ()=>{
    const newDomain = document.getElementById('display-domain').innerHTML
    chrome.storage.local.get({ 'blockedDomains': [] }, (data) => {
        if (data.blockedDomains.includes(newDomain)) {
            alert("Este Item ya está bloqueado.");
            return;
        }
        const updatedList = [...data.blockedDomains, newDomain];
        chrome.storage.local.set({ 'blockedDomains': updatedList }, () => {
            alert(`${newDomain} añadido correctamente.`);
            chrome.runtime.sendMessage({ 
                action: "updateRules"}, ()=>{

                    reloadUrl(newDomain)
                })

        });
    });
})

function updateUIState(isActive) {
    if (isActive) {
        inputsContainer.forEach(div => div.classList.add('hidden'));
        document.getElementById('start-btn').classList.add('hidden');
        statusContainer.classList.remove('hidden');
        document.getElementById('reset-btn').classList.remove('hidden')
    } else {
        document.getElementById('reset-btn').classList.add('hidden')
        inputsContainer.forEach(div => div.classList.remove('hidden'));
        document.getElementById('start-btn').classList.remove('hidden');
        statusContainer.classList.add('hidden');
        timerDisplay.innerText = "00:00";
    }
}

function startCountdownDisplay(endTime) {
    if (timerInterval) clearInterval(timerInterval);

    const update = () => {
        const now = Date.now();
        const diff = endTime - now;

        if (diff <= 0) {
            clearInterval(timerInterval);
            timerDisplay.innerText = "00:00";
            alert("TIEMPO CUMPLIDO. EL SISTEMA SE REINICIA.");
            
            // Limpiamos el storage local
            chrome.storage.local.remove(['unlockTime', 'targetUrl']);
            updateUIState(false);
            return;
        }

        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        timerDisplay.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    update();
    timerInterval = setInterval(update, 1000);
}

function reloadUrl(url){
    chrome.tabs.query({}, (tabs)=>{
        tabs.forEach(tab=>{
            if(tab.url && tab.url.includes(url)){
                chrome.tabs.reload(tab.id)
            }
        })
        })
}