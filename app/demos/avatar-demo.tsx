'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount } from '@/components/ui/components/avatar';

const NOTIONIST = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

export function AvatarDemo() {
  const [extraCount, setExtraCount] = useState(3);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 p-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Avatar>
          <AvatarImage src={NOTIONIST('Avery')} alt="Avery" />
          <AvatarFallback>AV</AvatarFallback>
        </Avatar>

        <Avatar>
          <AvatarImage src={NOTIONIST('Maya')} alt="Maya" />
          <AvatarFallback>MY</AvatarFallback>
          <AvatarBadge aria-label="Online" />
        </Avatar>

        <Avatar>
          <AvatarImage src={NOTIONIST('Noah')} alt="Noah" />
          <AvatarFallback>NH</AvatarFallback>
          <AvatarBadge className="bg-sky-500" aria-label="Verified">
            <Check className="stroke-[2.5]" aria-hidden="true" />
          </AvatarBadge>
        </Avatar>

        <Avatar>
          <AvatarFallback>SC</AvatarFallback>
        </Avatar>
      </div>

      <AvatarGroup>
        <Avatar>
          <AvatarImage src={NOTIONIST('Elena')} alt="Elena" />
          <AvatarFallback>EL</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src={NOTIONIST('Kai')} alt="Kai" />
          <AvatarFallback>KA</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src={NOTIONIST('Sora')} alt="Sora" />
          <AvatarFallback>SR</AvatarFallback>
        </Avatar>
        <button
          type="button"
          onClick={() => setExtraCount((c) => c + 1)}
          aria-label="Add member to group"
          className="cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <AvatarGroupCount>+{extraCount}</AvatarGroupCount>
        </button>
      </AvatarGroup>
    </div>
  );
}

export default AvatarDemo;
