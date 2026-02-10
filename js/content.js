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


chrome.storage.local.get({ blockedKeyword: [], unlockTime: 0 }, (data) => {
    const now = Date.now();
    if (data.unlockTime && data.unlockTime > now) return;

    const keywords = data.blockedKeyword;
    if (keywords.length > 0) {
        checkContent(keywords);

        const observer = new MutationObserver(() => checkContent(keywords));
        observer.observe(document.body, { childList: true, subtree: true });
    }
});

function checkContent(keywords) {
    if (document.getElementById('root-blocker-overlay')) return;

    const pageText = document.body.innerText.toLowerCase();
    const pageTitle = document.title.toLowerCase();

    const found = keywords.find((value) => {
        return pageTitle.includes(value.toLowerCase()) ||
               pageText.includes(value.toLowerCase());
    });
    

    if (found) {
        blockScreen(found);
    }
}

function blockScreen(word) {
    const overlay = document.createElement('div');
    overlay.id = 'root-blocker-overlay';
    overlay.innerHTML = `
        <div style="
            background: radial-gradient(circle, #1a1a1a 0%, #000000 100%);
            color: #ffffff;
            height: 100vh;
            width: 100vw;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: 'Segoe UI', sans-serif;
            position: fixed;
            top: 0;
            left: 0;
            z-index: 2147483647;
        ">
            <div style="text-align: center; border: 1px solid #333; padding: 3rem; border-radius: 12px; background: rgba(0,0,0,0.5); backdrop-filter: blur(10px);">
                <h1 style="font-size: 2.5rem; margin-bottom: 1rem; color: #ff4d4d;">#ROOT_BLOCKER</h1>
                <p style="font-size: 1.2rem; color: #ccc; margin-bottom: 2rem;">
                    Restringido por: <strong style="color: #fff;">${word}</strong>
                </p>
                <button onclick="history.back()" style="
                    background: transparent;
                    color: white;
                    border: 1px solid white;
                    padding: 12px 30px;
                    cursor: pointer;
                ">Volver al Enfoque</button>
            </div>
        </div>
    `;
    document.documentElement.appendChild(overlay);
    document.body.style.overflow = 'hidden';
}
