import type { ComponentProps } from 'react';
import { Icon } from '../Icon/Icon';
import './ActionButton.css';

interface ActionButtonProps extends ComponentProps<'button'> {
  icon: ComponentProps<typeof Icon>['name'];
}

/** The text buttons with an icon on a card */
export function ActionButton({ icon, children, ...buttonProps }: ActionButtonProps) {
  return (
    <button className="action-button" type="button" {...buttonProps}>
      <Icon name={icon} />
      {children}
    </button>
  );
}
