import type { User } from '../../comments/discussion';
import './Avatar.css';

/** Decorative: the username is always in the text next to it */
export function Avatar({ user }: { user: User }) {
  return (
    <picture className="avatar">
      <source srcSet={user.image.webp} type="image/webp" />
      <img src={user.image.png} alt="" width="64" height="64" />
    </picture>
  );
}
