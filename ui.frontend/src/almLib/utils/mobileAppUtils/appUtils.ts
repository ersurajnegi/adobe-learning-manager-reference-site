import {
  FLUTTER_BRIDGE,
} from "./appConstants";
import { getWindowObject } from "../global";
import { AppMode } from "./appConstants";
import { NativeAppEventBody } from "../../models/custom";

export function sendEventsToApp(action: string, params: NativeAppEventBody): void {
  console.log(`Sending event : [${action}] with params : ${JSON.stringify(params)}`);
  const windowObject = getWindowObject();
  windowObject.flutter_inappwebview &&
    typeof windowObject.flutter_inappwebview.callHandler === "function" &&
    windowObject.flutter_inappwebview.callHandler(FLUTTER_BRIDGE, {
      action,
      params,
    });
}

export function isLoadedInsideApp(appMode: string): boolean {
  return appMode === AppMode.INSIDEAPP;
}
