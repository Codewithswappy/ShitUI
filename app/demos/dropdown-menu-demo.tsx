'use client';

import { useState } from 'react';
import {
  ChevronDown,
  Copy,
  CreditCard,
  LogOut,
  Mail,
  MessageSquare,
  MoreHorizontal,
  PanelBottom,
  PanelLeft,
  PanelTop,
  Settings,
  Trash2,
  User,
  UserPlus,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/components/avatar';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/components/dropdown-menu';

const NOTIONIST = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

export function DropdownMenuDemo() {
  const [panels, setPanels] = useState<string[]>(['status', 'panel']);
  const [position, setPosition] = useState('bottom');
  const [lastAction, setLastAction] = useState<string | null>(null);

  const triggerCls =
    'inline-flex min-h-8 sm:min-h-7 [@media(pointer:coarse)]:min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border-[0.5px] border-border/80 bg-background px-2.5 py-1 text-xs text-foreground transition-[background-color,transform] duration-150 hover:bg-muted/70 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <div className="flex w-full max-w-md flex-col items-center justify-center gap-4 p-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {/* Basic + Icons + Shortcuts + Submenu + Destructive */}
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center gap-2 rounded-full border-[0.5px] border-border/80 bg-background py-1 pr-2.5 pl-1 text-xs text-foreground transition-[background-color,transform] duration-150 hover:bg-muted/70 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Avatar size="sm" className="h-5 w-5">
              <AvatarImage src={NOTIONIST('Avery')} alt="Avery" />
              <AvatarFallback>AV</AvatarFallback>
            </Avatar>
            <span>Account</span>
            <ChevronDown className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuItem
                onSelect={() => setLastAction('Profile')}
                trailing={<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>}
              >
                <User className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => setLastAction('Billing')}
                trailing={<DropdownMenuShortcut>⌘B</DropdownMenuShortcut>}
              >
                <CreditCard className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Billing</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => setLastAction('Settings')}
                trailing={<DropdownMenuShortcut>⌘S</DropdownMenuShortcut>}
              >
                <Settings className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Settings</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <UserPlus className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Invite team</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onSelect={() => setLastAction('Invited via Email')}>
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>Email</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLastAction('Invited via Message')}>
                  <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>Message</span>
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => setLastAction('Signed out')}
              trailing={<DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Checkboxes (Multiple) */}
        <DropdownMenu
          selectionMode="multiple"
          selectedValues={panels}
          onSelectedValuesChange={setPanels}
        >
          <DropdownMenuTrigger className={triggerCls}>
            <span>Panels ({panels.length})</span>
            <ChevronDown className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Appearance</DropdownMenuLabel>
            <DropdownMenuItem id="status">Status Bar</DropdownMenuItem>
            <DropdownMenuItem id="activity" disabled>
              Activity Bar
            </DropdownMenuItem>
            <DropdownMenuItem id="panel">Bottom Panel</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Radio Group (Single + Icons) */}
        <DropdownMenu selectionMode="single" value={position} onValueChange={setPosition}>
          <DropdownMenuTrigger className={triggerCls}>
            <span className="capitalize">Position: {position}</span>
            <ChevronDown className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Panel Position</DropdownMenuLabel>
            <DropdownMenuItem id="top">
              <PanelTop className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <span>Top</span>
            </DropdownMenuItem>
            <DropdownMenuItem id="bottom">
              <PanelBottom className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <span>Bottom</span>
            </DropdownMenuItem>
            <DropdownMenuItem id="left">
              <PanelLeft className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <span>Left</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Actions / Destructive */}
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="More actions" className={triggerCls}>
            <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Actions</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => setLastAction('Duplicated')}>
              <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <span>Duplicate</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => setLastAction('Deleted')}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {lastAction && (
        <span className="text-[11px] text-muted-foreground">
          Selected: <span className="font-medium text-foreground">{lastAction}</span>
        </span>
      )}
    </div>
  );
}

export default DropdownMenuDemo;
