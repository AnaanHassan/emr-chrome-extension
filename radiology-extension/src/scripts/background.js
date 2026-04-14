var downloadUrlToWindows = {};
var windowsToDownloadUrls = {};

chrome.runtime.onMessage.addListener(
    function(request, sender, sendResponse) {
        if (request.action === "downloadStudy") {
            downloadStudy(request.studyUrl);
        }
    }
);

chrome.windows.onRemoved.addListener(
    function(windowId) {
        if (windowId in windowsToDownloadUrls) {
            delete downloadUrlToWindows[windowsToDownloadUrls[windowId]];
            delete windowsToDownloadUrls[windowId];
        }
        if (Object.keys(windowsToDownloadUrls).length < 1) {
            chrome.downloads.setUiOptions({
                enabled: true
            });
        }
    }
)

async function downloadStudy(studyUrl) {
    if (studyUrl in downloadUrlToWindows) {
        const windowId = downloadUrlToWindows[studyUrl];
        chrome.windows.update(windowId, { focused: true, drawAttention: true }, () => {});
        return;
    }

    chrome.windows.create({
        url: chrome.runtime.getURL(`downloader.html?studyurl=${encodeURIComponent(studyUrl)}`),
        width: 400,
        height: 170,
        type: "popup"
    }, (window) => {
        downloadUrlToWindows[studyUrl] = window.id;
        windowsToDownloadUrls[window.id] = studyUrl;
    });
}
