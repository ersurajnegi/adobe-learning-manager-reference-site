/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import React, { useEffect, useRef } from "react";
import { GetTranslation } from "../../../utils/translationService";
import styles from "./ALMIframeDialog.module.css";
/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import {
  ActionButton,
  Provider,
  lightTheme,
  Dialog,
  Heading,
  Divider,
  Content,
  DialogContainer,
} from "@adobe/react-spectrum";
import {
  InvocationType,
  getParsedJwt,
} from "../../../utils/native-extensibility";

const ALMIframeDialog: React.FC<{
  onClose: Function;
  href: string;
  classes: string;
  action: string;
  onProceed: Function;
  width?: string;
  height?: string;
}> = (props: any) => {
  const { onClose, href, classes, action, onProceed, width, height } = props;
  const showDialog = useRef(false);

  useEffect(() => {
    if (!showDialog.current) {
      const launchDialog = document.getElementById("showAlert") as HTMLElement;
      launchDialog.click();
      showDialog.current = true;
      const dialog = document.getElementsByClassName("extensionDialog")[0];
      const parentElement = (dialog as HTMLElement)
        .parentElement as HTMLElement;
      if (width && height && parentElement) {
        parentElement.style.width = `${width}%`;
        parentElement.style.maxWidth = `${width}%`;
        parentElement.style.height = `${height}%`;
        parentElement.style.maxHeight = `${height}%`;
      }
    }
  }, [showDialog, props]);

  useEffect(() => {
    const handleMessageFromIframe = (event: any) => {
      if (event.data && event.data.type === "ALM_EXTENSION_APP") {
        if (event.data.token) {
          const tokenObject = getParsedJwt(event.data.extToken);
          if (
            tokenObject &&
            tokenObject.invokePoint === InvocationType.LEARNER_ENROLL
          ) {
            if (tokenObject.extResult == 1) {
              showDialog.current = false;
              onProceed(event.data.extToken);
              return;
            }
            hideDialog(tokenObject.extError);
          }
        }
        hideDialog();
      }
    };

    window.addEventListener("message", handleMessageFromIframe);

    return () => {
      window.removeEventListener("message", handleMessageFromIframe);
    };
  }, []);

  const hideDialog = (message = "") => {
    showDialog.current = false;
    setTimeout(() => {
      typeof onClose === "function" && onClose(message);
    }, 0);
  };
  return (
    <Provider theme={lightTheme} colorScheme={"light"}>
      <ActionButton
        id="showAlert"
        UNSAFE_className={styles.primeAlertDialogButton}
      ></ActionButton>
      <DialogContainer onDismiss={hideDialog} isDismissable={true}>
        <Dialog UNSAFE_className={classes}>
          <Heading>Extension Name</Heading>
          <Divider />
          <Content>
            <iframe src={href} className={styles.iframe}></iframe>
          </Content>
        </Dialog>
      </DialogContainer>
    </Provider>
  );
};

export default ALMIframeDialog;
