const BLOCK_RULE_ID = 1

function disableBlocking(){
    chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [BLOCK_RULE_ID],
    })
    console.log("CONTROL DESACTIVADO. Disfruta tu libertad, pero recuerda volver al entrenamiento.")
}

function updateBlockingRules() {
    chrome.storage.local.get({ blockedDomains: [] }, (data) => {
        const rules = data.blockedDomains.map((domain, index) => ({
            id: index + 100, // IDs únicos para cada regla
            priority: 1,
            action: { type: "block" },
            condition: {
                urlFilter: domain,
                resourceTypes: ["main_frame"]
            }
        }));

        // Primero eliminamos las reglas viejas y luego ponemos las nuevas
        chrome.declarativeNetRequest.getDynamicRules((oldRules) => {
            const oldIds = oldRules.map(r => r.id);
            chrome.declarativeNetRequest.updateDynamicRules({
                removeRuleIds: oldIds,
                addRules: rules
            });
        });
    });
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
    if (request.action === "updateRules") {
        updateBlockingRules();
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

