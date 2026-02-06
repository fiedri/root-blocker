document.addEventListener('DOMContentLoaded', async() => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if(tab && tab.url) {
        try{
            const url = new URL(tab.url);
            const hostname = url.hostname.replace('www.', '');
            document.getElementById('url').value = hostname;
        }catch(e){
            console.error('Error parsing URL:', e);
        }
    }
    
})


const statusContainer = document.getElementById('status-container');
document.getElementById('start-btn').addEventListener('click', () => {
    const url = document.getElementById('url').value.trim();
    const minutes = parseInt(document.getElementById('minutes').value);
    if( !url || isNaN(minutes) || minutes <= 0 ) {
        alert('Please enter a valid URL and time duration.');
        return;
    }
    statusContainer.classList.remove('hidden');

    if (minutes > 0) {
        // Guardamos la configuración en el storage del navegador
        chrome.storage.local.set({
            unlockTime: Date.now() + (minutes * 60000),
            targetUrl: url
        }, () => {
            // Enviamos un mensaje al background para que active el temporizador
            chrome.runtime.sendMessage({ action: "startTimer", duration: minutes });
            
            alert(`MODO EGOÍSTA: ${url} desbloqueado por ${minutes} minutos. Luego, será ELIMINADO.`);
            window.close(); // Cerramos el popup para volver al enfoque
        });
    } else {
        alert("¡ERROR! Define un objetivo y un tiempo válidos.");
    }
})

document.getElementById('reset-btn').addEventListener('click', () => {
    chrome.storage.local.remove(['unlockTime', 'targetUrl'], () => {
        chrome.runtime.sendMessage({action: "stopControl"}, (response)=>{
            if(chrome.runtime.lastError){
                console.error("Error comunicándose con el background:", chrome.runtime.lastError);
                return
            }
            if(response && response.status){
                console.log("Reporte del background:", response.status);
                alert("CONTROL DESACTIVADO. Disfruta tu libertad, pero recuerda volver al entrenamiento.");
                statusContainer.classList.add('hidden'); // Ocultamos el estado al resetear
            }
        })
    });
    window.close();
})