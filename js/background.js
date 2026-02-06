const BLOCK_RULE_ID = 1

function disableBlocking(){
    chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [BLOCK_RULE_ID],
    })
    console.log("CONTROL DESACTIVADO. Disfruta tu libertad, pero recuerda volver al entrenamiento.")
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse)=>{
    if(request.action === "startTimer"){
        chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: [BLOCK_RULE_ID],
        })

        chrome.alarms.create("reblockAlarm", { delayInMinutes: request.duration })
    }
    if(request.action === "stopControl"){
        disableBlocking();
        chrome.alarms.clear("reblockAlarm");
        sendResponse({ status: "Normalidad restaurada" });
    }
})

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "reblockAlarm") {
        chrome.storage.local.get(["targetUrl"], (data) => {
            if (data.targetUrl) {
                chrome.declarativeNetRequest.updateDynamicRules({
                    addRules: [{
                        "id": BLOCK_RULE_ID,
                        "priority": 1,
                        "action": { "type": "block" },
                        "condition": {
                            // Usamos un filtro más agresivo para asegurar el bloqueo
                            "urlFilter": data.targetUrl, 
                            "resourceTypes": ["main_frame"]
                        }
                    }],
                    removeRuleIds: [BLOCK_RULE_ID]
                });
                console.log(`DOMINIO ${data.targetUrl} BLOQUEADO. Regresa a tu entrenamiento.`);
            }
        });
    }
});
