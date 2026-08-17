import { useEffect, useState } from 'react';

const ProfileAvatar = ({
  src = '',
  name = 'Creator',
  className = '',
}) => {
  const [hasImageError, setHasImageError] =
    useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [src]);

  const displayName =
    String(name || 'Creator').trim() || 'Creator';

  const firstLetter =
    displayName.charAt(0).toUpperCase();

  if (src && !hasImageError) {
    return (
      <img
        src={src}
        alt={`${displayName} profile`}
        className={className}
        onError={() => setHasImageError(true)}
      />
    );
  }

  return (
    <span
      className={className}
      aria-label={`${displayName} profile`}
    >
      {firstLetter}
    </span>
  );
};

export default ProfileAvatar;