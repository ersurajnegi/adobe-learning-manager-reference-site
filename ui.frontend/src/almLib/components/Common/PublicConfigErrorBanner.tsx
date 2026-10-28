/**
Copyright 2026 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { useEffect, useState } from 'react';
import { GetTranslation } from '../../utils/translationService';
import styles from './PublicConfigErrorBanner.module.css';

export default function PublicConfigErrorBanner() {
  const [showMessage, setShowMessage] = useState(false);
  useEffect(() => {
    setShowMessage(true);
  }, []);

  return (
    <div role="alert" className={styles.banner}>
      {showMessage && (
        <>
          <span>{GetTranslation('prl.error.text')}</span>
          <button type="button" onClick={() => window.location.reload()}>
            {GetTranslation('alm.retry')}
          </button>
        </>
      )}
    </div>
  );
}
