import { ReactNode, RefObject } from 'react';
import { ActionButton, Item, Menu, MenuTrigger } from '@adobe/react-spectrum';
import More from '@spectrum-icons/workflow/More';
import styles from './MobileTrainingActions.module.css';

interface MobileTrainingAction {
  id: string;
  label: string;
  element: ReactNode;
  onAction: () => void;
  disabled?: boolean;
}

interface MobileTrainingActionsProps {
  children: ReactNode;
  actions: MobileTrainingAction[];
  menuLabel: string;
  overflowTriggerRef?: RefObject<HTMLDivElement>;
}

export default function MobileTrainingActions({
  children,
  actions,
  menuLabel,
  overflowTriggerRef,
}: MobileTrainingActionsProps) {
  const visibleActions = actions.length > 3 ? actions.slice(0, 2) : actions;
  const overflowActions = actions.length > 3 ? actions.slice(2) : [];

  return (
    <div className={styles.mobileActionRow}>
      <div className={styles.mobilePrimaryAction}>{children}</div>
      {visibleActions.map(action => (
        <div key={action.id} className={styles.mobileSecondaryAction}>
          {action.element}
        </div>
      ))}
      {overflowActions.length > 0 && (
        <div ref={overflowTriggerRef} className={styles.mobileSecondaryAction}>
          <MenuTrigger direction="top" align="end">
            <ActionButton aria-label={menuLabel} UNSAFE_className={styles.mobileMoreButton}>
              <More size="S" />
            </ActionButton>
            <Menu
              id="alm-training-actions-menu"
              aria-label={menuLabel}
              items={overflowActions}
              disabledKeys={overflowActions
                .filter(action => action.disabled)
                .map(action => action.id)}
              onAction={key => overflowActions.find(action => action.id === key)?.onAction()}
            >
              {action => <Item key={action.id}>{action.label}</Item>}
            </Menu>
          </MenuTrigger>
        </div>
      )}
    </div>
  );
}
