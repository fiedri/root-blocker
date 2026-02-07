const urlInput = document.getElementById('url');
const minutesInput = document.getElementById('minutes');
const statusContainer = document.getElementById('status-container');
const timerDisplay = document.getElementById('timer');
const inputsContainer = document.querySelectorAll('.input-group');

let timerInterval;

document.addEventListener('DOMContentLoaded', async () => {
    chrome.storage.local.get(['unlockTime', 'targetUrl'], async (data) => {
        const now = Date.now();

        if (data.unlockTime && data.unlockTime > now) {
            updateUIState(true); 
            startCountdownDisplay(data.unlockTime);
        } else {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tab && tab.url) {
                try {
                    const url = new URL(tab.url);
                    const hostname = url.hostname.replace('www.', '');
                    urlInput.value = hostname;
                } catch (e) {
                    console.log("URL inválida");
                }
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
        
        updateUIState(true);
        startCountdownDisplay(unlockTime);
    });
});

document.getElementById('reset-btn').addEventListener('click', () => {
    if(confirm("El tiempo se reiniciará y volverá el bloqueo.")) {
        clearInterval(timerInterval);
        
        chrome.storage.local.remove(['unlockTime', 'targetUrl'], () => {
            chrome.runtime.sendMessage({ action: "stopControl" });
            updateUIState(false); 
        });
    }
});

document.getElementById("config-btn").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
});

function updateUIState(isActive) {
    if (isActive) {
        inputsContainer.forEach(div => div.classList.add('hidden'));
        document.getElementById('start-btn').classList.add('hidden');
        statusContainer.classList.remove('hidden');
    } else {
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