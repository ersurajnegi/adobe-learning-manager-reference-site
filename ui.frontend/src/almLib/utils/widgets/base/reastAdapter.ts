import { Auth } from '../common';
import { GetPrimeAuth, GetPrimeApiBasePath, GetPrimeHostName } from '../windowWrapper';
//import { SetBrowserLocale } from "./translationService";

export type QueryParams = Record<string, string | number | boolean | Array<string | number>>;

export interface IRestAdapterGetOptions {
    url: string;
    headers?: Record<string, string>;
    params?: QueryParams;
    withCredentials?: boolean;
}

export interface IRestAdapterAjaxOptions extends IRestAdapterGetOptions {
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: string;
}

// let browserLocale: string | null;
// function setBrowserLocaleIfNotSet(xhr: XMLHttpRequest) {
//     if (!browserLocale) {
//         browserLocale = xhr.getResponseHeader("Requested-Accept-Language");
//         browserLocale = browserLocale ? browserLocale.split(",")[0] : "";
//         SetBrowserLocale(browserLocale);
//     }
// }

function getUrl(urlStr: string, method: string, params?: QueryParams) {
    const url = new URL(urlStr);
    for (const param in params) {
        url.searchParams.append(param, params[param].toString());
    }
    const auth: Auth = GetPrimeAuth();
    const accessToken = auth.accessToken;
    if (accessToken && method == 'GET') {
        url.searchParams.append('access_token', accessToken);
    }
    return url.toString();
}

export class RestAdapter {
    public static get(options: IRestAdapterGetOptions): Promise<unknown> {
        (options as IRestAdapterAjaxOptions).method = 'GET';
        return this.ajax(options as IRestAdapterAjaxOptions);
    }

    public static post(options: IRestAdapterAjaxOptions): Promise<unknown> {
        (options as IRestAdapterAjaxOptions).method = 'POST';
        return this.ajax(options as IRestAdapterAjaxOptions);
    }

    public static delete(options: IRestAdapterAjaxOptions): Promise<unknown> {
        (options as IRestAdapterAjaxOptions).method = 'DELETE';
        return this.ajax(options as IRestAdapterAjaxOptions);
    }

    public static ajax(options: IRestAdapterAjaxOptions): Promise<unknown> {
        const auth: Auth = GetPrimeAuth();
        if (options.url.startsWith(GetPrimeApiBasePath())) {
            //prefix captivateprime api url
            options.url = GetPrimeHostName() + options.url;
            options.params = options.params || {};
            options.params['omitDeprecated'] = true;
            if (auth.csrfToken) {
                options.params['csrf_token'] = auth.csrfToken;
            }
        }

        return new Promise(function (resolve, reject) {
            const xhr = new XMLHttpRequest();

            xhr.open(options.method, getUrl(options.url, options.method, options.params));
            xhr.withCredentials = options.withCredentials === undefined ? true : options.withCredentials;
            if (
                options.method != 'GET' &&
                auth.accessToken &&
                options.url.startsWith(GetPrimeHostName())
            ) {
                //TODO:r check if embedding as param works for cors
                xhr.setRequestHeader('Authorization', `oauth ${auth.accessToken}`);
            }
            for (const header in options.headers) {
                xhr.setRequestHeader(header, options.headers[header]);
            }
            xhr.onload = function () {
                if ((this.status >= 200 && this.status < 300) || this.status == 304) {
                    //setBrowserLocaleIfNotSet(xhr);
                    resolve(xhr.response);
                } else {
                    reject({
                        status: this.status,
                        statusText: xhr.statusText,
                        responseText: this.responseText,
                    });
                }
            };
            xhr.onerror = function () {
                reject({
                    status: this.status,
                    statusText: xhr.statusText,
                    responseText: this.responseText,
                });
            };
            xhr.send(options.body ? options.body : null);
        });
    }
}
