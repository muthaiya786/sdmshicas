import {useState} from 'react';
import {GraduationCap} from 'lucide-react';

interface CollegeLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function CollegeLogo({size = 'md'}: CollegeLogoProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'h-9 w-9 p-0.5'
      : size === 'lg'
      ? 'h-16 w-16 p-1'
      : 'h-11 w-11 p-0.5';

  if (failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-lg bg-[#4361ee] text-white ${dims}`}
      >
        <GraduationCap className="h-5 w-5" />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#e0e6ed] bg-white shadow-2xs dark:border-[#1b2e4b] ${dims}`}
    >
      <img
        src="/assets/aistudio/image_42036943.png"
        alt="Hindustan Arts and Science College Logo"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
