import { getWindowObject } from "./global";

export function openExtensionInSameTab(
    url: string,
    params: any = {}
) {
    const appUrl = getExtensionAppUrl(url, params);
    window.open(appUrl.href, '_self');
    return;
}

export function openExtensionInNewTab(
    url: string,
    params: any = {}
) {
    const appUrl = getExtensionAppUrl(url, params);
    window.open(appUrl.href, '_blank');
    return;
}

export function getExtensionAppUrl(url: string,
    params: any = {}): URL {
    const urlObject = new URL(url);
    Object.keys(params).forEach((key) => {
        urlObject.searchParams.append(key, params[key]);
    });
    return urlObject;
}
export function removeExtraQPFromExtension() {
    let a = new URL(window.location.href);
    a.searchParams.delete('extToken');
    window.history.replaceState({}, '', a.href);
    return;
}


export enum InvocationPoint {
    LEARNER_ENROLL = 'LEARNER_ENROLL',
    LEARNER_OVERVIEW = 'LEARNER_OVERVIEW',
    LEARNER_INSTANCE_ROW = 'LEARNER_INSTANCE_ROW',
    LEARNER_MAIN_MENU = 'LEARNER_MAIN_MENU',
    LEARNER_FOOTER = 'LEARNER_FOOTER',
    ADMIN_AUTHOR_INSTANCE_ROW = 'ADMIN_AUTHOR_INSTANCE_ROW',
    PREVIEW_AS_LEARNER = 'PREVIEW_AS_LEARNER',
    SCHEDULING_ASSISTANT = 'SCHEDULING_ASSISTANT',
    ADMIN_MAIN_MENU = 'ADMIN_MAIN_MENU',
    ADMIN_REPORTS = 'ADMIN_REPORTS',
    ADMIN_USERS_ROW = 'ADMIN_USERS_ROW',
    AUTHOR_OVERVIEW = 'AUTHOR_OVERVIEW',
    AUTHOR_MAIN_MENU = 'AUTHOR_MAIN_MENU',
    MANAGER_MAIN_MENU = 'MANAGER_MAIN_MENU',
    INSTRUCTOR_MAIN_MENU = 'INSTRUCTOR_MAIN_MENU',
}

export function getParsedJwt(token: string) {
    try {
        return JSON.parse(atob(token.split('.')[1]))
    } catch (error) {
        return undefined
    }
}

export function openExtensionInIframe(
    props: any
) {
    const closeIframe = (event: MessageEvent) => {
        if (event.data === "status:close") {
            getWindowObject().removeEventListener("message", closeIframe);
            props.callBackFn && typeof props.callBackFn == "function" && props.callBackFn();
            cleanUp();
        }
    };
    getWindowObject().addEventListener("message", closeIframe, false);
    //   const playeURL: string = GetPlayerURl(props.trainingId, props.moduleId, props.instanceId, props.isMultienrolled, props.note_id, props.note_position);
    const iframeUrl = getExtensionAppUrl(props.url, props.params);
    cleanUp();
    const overlay = document.createElement("div");
    overlay.id = "primeOverlay";
    // overlay.style.display = "grid";
    // overlay.style.position = "fixed";
    // overlay.style.width = "100%";
    // overlay.style.height = "100%";
    // overlay.style.top = "0";
    // overlay.style.left = "0";
    // overlay.style.right = "0";
    // overlay.style.bottom = "0";
    // overlay.style.backgroundColor = "#0006";
    // overlay.style.zIndex = "100";
    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
    const iframe = document.createElement("iframe");
    iframe.style.display = "flex";
    iframe.src = iframeUrl.href;
    iframe.id = "extension_iframe";
    iframe.name = "extension_iframe";
    iframe.className = "extension_iframe";
    iframe.setAttribute("allowtransparency", "true");
    iframe.setAttribute("webkitallowfullscreen", "true");
    iframe.setAttribute("mozallowfullscreen", "true");
    iframe.setAttribute("msallowfullscreen", "true");
    iframe.setAttribute("allowfullscreen", "true");
    iframe.width = "50%";
    iframe.height = "50%";
    // iframe.style.margin = "auto";
    // iframe.style.border = "none";
    overlay.appendChild(iframe);
}


function cleanUp() {
    const overlay = document.getElementById("primeOverlay") as HTMLElement;
    const iframe = document.getElementById("extension_iframe") as HTMLIFrameElement;
    if (iframe) {
        iframe.src = "about:blank";
        iframe.remove();
    }
    if (overlay) {
        overlay.style.display = "none";
        overlay.remove();
    }
    document.body.style.overflow = "hidden scroll";
}
