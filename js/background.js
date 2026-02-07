const ALLOW_RULE_ID = 999;

chrome.runtime.onStartup.addListener(updateBlockingRules);
chrome.runtime.onInstalled.addListener(updateBlockingRules);

function updateBlockingRules() {
    chrome.storage.local.get({ blockedDomains: [] }, (data) => {
        const rules = data.blockedDomains.map((domain, index) => ({
            id: index + 100, 
            priority: 1, // Prioridad BAJA: Bloqueo por defecto
            action: { type: "block" },
            condition: {
                urlFilter: `||${domain}`, // Bloquea dominio y subdominios
                resourceTypes: ["main_frame"]
            }
        }));

        chrome.declarativeNetRequest.getDynamicRules((oldRules) => {
          
            const oldIds = oldRules
                .filter(r => r.id !== ALLOW_RULE_ID)
                .map(r => r.id);

            chrome.declarativeNetRequest.updateDynamicRules({
                removeRuleIds: oldIds,
                addRules: rules
            });
        });
    });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    
    if (request.action === "updateRules") {
        updateBlockingRules();
        return;
    }

    if (request.action === "startTimer") {
        const domain = request.domain;
        
     
        const allowRule = {
            id: ALLOW_RULE_ID,
            priority: 2,
            action: { type: "allow" },
            condition: { 
                urlFilter: `||${domain}`, 
                resourceTypes: ["main_frame"] 
            }
        }; 
        
    
        chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: [ALLOW_RULE_ID],
            addRules: [allowRule]
        }, () => {
            if (chrome.runtime.lastError) console.error(chrome.runtime.lastError);
            chrome.alarms.create("reblockAlarm", { delayInMinutes: request.duration });
        });
    }

    if (request.action === "stopControl") {
        chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: [ALLOW_RULE_ID]
        });
        chrome.alarms.clear("reblockAlarm");
        sendResponse({status: "stopped"});
    }
});

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "reblockAlarm") {
        chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: [ALLOW_RULE_ID]
        }, ()=>{
            chrome.notifications.create({
                type: "basic",
                iconUrl: "../images/icon48.png",
                title: "ROOT Blocker",
                message: "Tiempo agotado. Protocolos de bloqueo reactivados.",
                priority: 2
            });

            chrome.storage.local.get(['targetUrl'], (data)=>{
                if(data.targetUrl){
                    chrome.tabs.query({}, (tabs)=>{
                        tabs.forEach(tab=>{
                            if(tab.url && tab.url.includes(data.targetUrl)){
                                chrome.tabs.reload(tab.id)
                            }
                        })
                    })
                }
                chrome.storage.local.remove(['unlockTime', 'targetUrl']);
            })
        });
    }
});