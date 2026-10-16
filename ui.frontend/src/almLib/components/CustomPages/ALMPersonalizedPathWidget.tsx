import React from 'react';
import { CustomWidget } from '../../models';
import { useUserContext } from '../../contextProviders/userContextProvider';
import { GetTranslation } from '../../utils/translationService';
import { ALMPrimeStrip } from '../Widgets/ALMPrimeStrip';

const ALMPersonalizedPathWidget: React.FC<{ widget: CustomWidget }> = ({ widget }) => {
  const { user } = useUserContext() || {};
  const stripWidget = {
    ...widget,
    attributes: {
      ...widget.attributes,
      title: GetTranslation(`${widget.id}.title`),
      description: GetTranslation(`${widget.id}.description`),
    },
  };

  return <ALMPrimeStrip widget={stripWidget} account={user?.account} user={user} />;
};

export default ALMPersonalizedPathWidget;
