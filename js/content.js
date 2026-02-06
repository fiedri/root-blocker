// Este script vive en la página web, NO en el popup
let widget = document.createElement('div');
widget.id = 'root-blocker-widget';
widget.innerText = '--:--';
document.body.appendChild(widget);

function updateWidget() {
    const hideWidget = ()=>{
        if(widget.classList.contains('active')){
            widget.classList.remove('active');
        }
    }
    // Protección contra el error de "context invalidated"
    if (!chrome.runtime?.id){
        hideWidget()
        return; 
    } 

    try {
        chrome.storage.local.get(["unlockTime"], (data) => {
            if (chrome.runtime.lastError || !data.unlockTime) {
                // widget.style.display = 'none';
                hideWidget()
                return;
            }

            const now = Date.now();
            const diff = data.unlockTime - now;

            if (diff <= 0) {
                // widget.style.display = 'none';
                hideWidget()
                return
            } else {
                const mins = Math.floor(diff / 60000);
                const secs = Math.floor((diff % 60000) / 1000);
                widget.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
                widget.classList.add('active');
            }
        });
    } catch (e) {
        // El sistema se ha actualizado, dejamos de molestar
    }
}

setInterval(updateWidget, 1000);

// Lógica de movimiento (Draggable)
widget.onmousedown = function(event) {
    event.preventDefault(); 

    
    const rect = widget.getBoundingClientRect();
    
    let shiftX = event.clientX - rect.left;
    let shiftY = event.clientY - rect.top;


    widget.style.position = 'fixed';
    widget.style.margin = '0';      
    widget.style.right = 'auto';    
    widget.style.bottom = 'auto';   

    function moveAt(clientX, clientY) {

        widget.style.left = (clientX - shiftX) + 'px';
        widget.style.top = (clientY - shiftY) + 'px';
    }

    function onMouseMove(event) {
        moveAt(event.clientX, event.clientY);
    }

    document.addEventListener('mousemove', onMouseMove);

    document.onmouseup = function() {
        document.removeEventListener('mousemove', onMouseMove);
        document.onmouseup = null;
    };
};