import type { ComponentProps } from 'react';
import { Icon } from '../Icon/Icon';
import './ActionButton.css';

interface ActionButtonProps extends ComponentProps<'button'> {
  icon: ComponentProps<typeof Icon>['name'];
  tone?: 'danger';
}

/** The text buttons with an icon on a card */
export function ActionButton({ icon, tone, children, ...buttonProps }: ActionButtonProps) {
  return (
    <button
      className={tone ? `action-button action-button--${tone}` : 'action-button'}
      type="button"
      {...buttonProps}
    >
      <Icon name={icon} />
      {children}
    </button>
  );
}
