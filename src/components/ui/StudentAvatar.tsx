import {useEffect, useState} from 'react';
import {StudentRecord} from '../../types/sdms';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface StudentAvatarProps {
  student: Pick<StudentRecord, 'name' | 'registerNumber' | 'profilePhoto'>;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 rounded-md text-[10px]',
  sm: 'h-8 w-8 rounded-lg text-xs',
  md: 'h-10 w-10 rounded-lg text-sm',
  lg: 'h-16 w-16 rounded-xl text-lg',
  xl: 'h-20 w-20 rounded-xl text-xl',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function StudentAvatar({student, size = 'md', className = ''}: StudentAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = student.profilePhoto?.dataUrl;

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const sizeClass = SIZE_CLASSES[size];

  if (src && !imgFailed) {
    return (
      <div
        className={`shrink-0 overflow-hidden border border-[#e0e6ed] bg-slate-100 dark:border-[#1b2e4b] dark:bg-[#060818] ${sizeClass} ${className}`}
      >
        <img
          src={src}
          alt={`${student.name} (${student.registerNumber})`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[#4361ee]/25 bg-[#4361ee]/12 font-bold text-[#4361ee] dark:border-[#4361ee]/40 dark:bg-[#4361ee]/20 dark:text-[#8fa5ff] ${sizeClass} ${className}`}
      aria-label={student.name}
    >
      {getInitials(student.name)}
    </div>
  );
}
