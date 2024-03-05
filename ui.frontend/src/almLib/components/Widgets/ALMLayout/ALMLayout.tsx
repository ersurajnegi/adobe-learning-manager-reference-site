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
  Button,
  lightTheme,
  ProgressBar,
  Provider,
} from "@adobe/react-spectrum";
import Edit from "@spectrum-icons/workflow/Edit";
import { useRef, useState } from "react";
import { useIntl } from "react-intl";
import store from "../../../../store/APIStore";
import { useProfile } from "../../../hooks";
import { SOCIAL_CANCEL_SVG } from "../../../utils/inline_svg";
import { cancelUploadFile } from "../../../utils/uploadUtils";
import ALMBackButton from "../../Common/ALMBackButton/ALMBackButton";
import { ALMErrorBoundary } from "../../Common/ALMErrorBoundary";
import styles from "./ALMLayout.module.css";

const ALMLayout = () => {
  const { formatMessage } = useIntl();
  const [test, setTest] = useState(0);

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={"light"}>
        <div className={styles.pageContainer}>Hello from Layout {test}</div>
        <button onClick={() => setTest(Math.random())}>Click</button>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default ALMLayout;
