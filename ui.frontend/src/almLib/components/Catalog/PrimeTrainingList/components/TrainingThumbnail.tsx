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
import React from 'react';
import styles from '../PrimeTrainingList.module.css';

interface TrainingThumbnailProps {
  listThumbnailBgStyle: React.CSSProperties;
  priceHtml: React.ReactNode | null;
  completionStatusHtml: { icon: JSX.Element; title: string } | null;
  name: string;
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const TrainingThumbnail: React.FC<TrainingThumbnailProps> = ({
  listThumbnailBgStyle,
  priceHtml,
  completionStatusHtml,
  name,
  onClick,
}) => {
  return (
    <a
      className={styles.imageContainer}
      style={{ ...listThumbnailBgStyle }}
      href="javascript:void(0)"
      onClick={onClick}
      tabIndex={0}
      aria-label={name}
    >
      {priceHtml}
      {completionStatusHtml && (
        <div className={styles.completionStatus} title={completionStatusHtml.title}>
          {completionStatusHtml.icon}
        </div>
      )}
    </a>
  );
};

