'use client';

import React, { useState, useRef, useEffect, useId, useMemo } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { cn } from '@/lib/utils';
import { IconCheck, IconX, IconChevronDown, IconPlus, IconUserCheck } from '@tabler/icons-react';

export type MemberRole = 'Admin' | 'Member' | 'Viewer' | string;

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role?: MemberRole;
  initials?: string;
  gradient?: string;
}

export interface InviteFieldLabels {
  trigger?: string;
  placeholder?: string;
  send?: string;
  sending?: string;
  overflowLabel?: (count: number) => string;
}

export interface InviteFieldProps {
  members?: TeamMember[];
  onInvite?: (email: string, role: MemberRole) => Promise<boolean | void> | boolean | void;
  maxVisible?: number;
  roles?: MemberRole[];
  defaultRole?: MemberRole;
  labels?: InviteFieldLabels;
  disabled?: boolean;
  className?: string;
}

export const DIVERSE_GRADIENTS = [
  'linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)',
  'linear-gradient(135deg, #34d399 0%, #059669 100%)',
  'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)',
  'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
  'linear-gradient(135deg, #22d3ee 0%, #0284c7 100%)',
  'linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)',
  'linear-gradient(135deg, #c084fc 0%, #7c3aed 100%)',
  'linear-gradient(135deg, #f472b6 0%, #db2777 100%)',
];

export function getAvatarGradient(member: TeamMember, index?: number): string {
  if (member.gradient) return member.gradient;
  if (typeof index === 'number') {
    return DIVERSE_GRADIENTS[Math.abs(index) % DIVERSE_GRADIENTS.length];
  }
  let hash = 0;
  const seed = (member.id || '') + (member.email || '') + (member.name || '');
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return DIVERSE_GRADIENTS[Math.abs(hash) % DIVERSE_GRADIENTS.length];
}

export function getInitials(nameOrEmail: string): string {
  if (!nameOrEmail) return '?';
  const clean = nameOrEmail.trim();

  if (clean.includes('@')) {
    const handle = clean.split('@')[0];
    const parts = handle.split(/[._-]/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return handle.slice(0, 2).toUpperCase();
  }

  const parts = clean.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

interface AvatarItemProps {
  member: TeamMember;
  index?: number;
  className?: string;
}

export function AvatarItem({ member, index, className }: AvatarItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const gradient = useMemo(() => getAvatarGradient(member, index), [member, index]);
  const initials = useMemo(
    () => member.initials || getInitials(member.name || member.email),
    [member.initials, member.name, member.email]
  );

  return (
    <div
      className={cn('relative flex shrink-0 items-center justify-center select-none', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
    >
      <div
        className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full select-none bg-white dark:bg-neutral-900"
        style={{
          background: member.avatarUrl ? undefined : gradient,
        }}
      >
        {member.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={member.avatarUrl}
            alt={member.name || member.email}
            className="block h-full w-full object-cover"
          />
        ) : (
          <span className="flex items-center justify-center text-[11px] leading-none font-semibold uppercase text-white drop-shadow-xs">
            {initials}
          </span>
        )}

        <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_1px_1.5px_0_rgba(255,255,255,0.65),inset_0_-1px_1px_0_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.22)]" />
        <span className="pointer-events-none absolute inset-0 rounded-full border-[0.5px] border-neutral-200/60 dark:border-neutral-700/60" />
      </div>

      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 3, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.96 }}
            transition={{ duration: 0.12 }}
            role="tooltip"
            className="pointer-events-none absolute bottom-full z-50 mb-1.5 flex flex-col items-center rounded-md border border-neutral-800 bg-neutral-900 px-2 py-0.5 text-[10.5px] whitespace-nowrap text-white dark:border-neutral-200 dark:bg-neutral-100 dark:text-neutral-900"
          >
            <span className="font-medium">{member.name || member.email.split('@')[0]}</span>
            <span className="font-mono text-[9.5px] text-neutral-400 dark:text-neutral-500">
              {member.email}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const DEFAULT_MEMBERS: TeamMember[] = [
  {
    id: '1',
    name: 'Elena Rostova',
    email: 'elena@vogue.fr',
    role: 'Admin',
    avatarUrl:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=256&auto=format&fit=crop&q=85',
  },
  {
    id: '2',
    name: 'Marcus Vance',
    email: 'marcus@infra.dev',
    role: 'Member',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=256&auto=format&fit=crop&q=85',
  },
  {
    id: '3',
    name: 'Aria Takahashi',
    email: 'aria@product.co',
    role: 'Member',
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=256&auto=format&fit=crop&q=85',
  },
];

const DEFAULT_ROLES: MemberRole[] = ['Member', 'Admin', 'Viewer'];

export function InviteField({
  members: initialMembers = DEFAULT_MEMBERS,
  onInvite,
  maxVisible = 4,
  roles = DEFAULT_ROLES,
  defaultRole = 'Member',
  labels = {},
  disabled = false,
  className,
}: InviteFieldProps) {
  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  useEffect(() => {
    setMembers(initialMembers);
  }, [initialMembers]);

  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<MemberRole>(defaultRole);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isOverflowOpen, setIsOverflowOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const rootWrapperRef = useRef<HTMLDivElement>(null);
  const overflowRef = useRef<HTMLDivElement>(null);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const fieldId = useId();

  const text = {
    trigger: labels.trigger ? labels.trigger.replace(/^\+\s*/, '') : 'Invite',
    placeholder: labels.placeholder || 'email@gmail.com',
    send: labels.send || 'send',
    sending: labels.sending || 'sending...',
    overflowLabel: labels.overflowLabel || ((count: number) => `+${count}`),
  };

  const visibleMembers = useMemo(() => members.slice(0, maxVisible), [members, maxVisible]);
  const overflowMembers = useMemo(() => members.slice(maxVisible), [members, maxVisible]);
  const overflowCount = overflowMembers.length;

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setEmail('');
      setErrorMessage('');
      setIsRoleDropdownOpen(false);
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (!target) return;

      if (overflowRef.current && !overflowRef.current.contains(target)) {
        setIsOverflowOpen(false);
      }

      if (roleDropdownRef.current && !roleDropdownRef.current.contains(target)) {
        setIsRoleDropdownOpen(false);
      }

      if (rootWrapperRef.current && !rootWrapperRef.current.contains(target)) {
        if (isOpen && !isSubmitting) {
          setIsOpen(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, isSubmitting]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setIsRoleDropdownOpen(false);
      setIsOverflowOpen(false);
    }
  };

  const announce = (msg: string) => {
    setStatusMessage((prev) => (prev === msg ? `${msg} ` : msg));
  };

  const handleSendInvite = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (disabled || isSubmitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Enter an email');
      inputRef.current?.focus();
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage('Invalid email');
      inputRef.current?.focus();
      return;
    }

    if (members.some((m) => m.email.toLowerCase() === trimmedEmail.toLowerCase())) {
      setErrorMessage('Already invited');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);
    announce(`Sending invite to ${trimmedEmail}...`);

    try {
      if (onInvite) {
        const result = await onInvite(trimmedEmail, selectedRole);
        if (result === false) {
          throw new Error('Invitation declined');
        }
      }

      const newId = `member-${Date.now()}`;
      const newMember: TeamMember = {
        id: newId,
        name: trimmedEmail.split('@')[0],
        email: trimmedEmail,
        role: selectedRole,
        initials: getInitials(trimmedEmail),
        gradient: DIVERSE_GRADIENTS[members.length % DIVERSE_GRADIENTS.length],
      };

      setMembers((prev) => [newMember, ...prev]);
      setIsSubmitting(false);
      setEmail('');
      setIsOpen(false);
      announce(`Invited ${newMember.name}! Added to avatar stack.`);
    } catch {
      setIsSubmitting(false);
      setErrorMessage('Failed to send');
      announce('Invitation failed');
    }
  };

  return (
    <LayoutGroup id={fieldId}>
      <div
        ref={rootWrapperRef}
        onKeyDown={handleKeyDown}
        className={cn('relative inline-flex items-center', className)}
      >
        <span className="sr-only" role="status" aria-live="polite">
          {statusMessage}
        </span>

        <AnimatePresence>
          {isOpen && roles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full right-3 z-30 mt-2 flex items-center gap-1.5 text-[11px] text-neutral-400 select-none dark:text-neutral-500"
            >
              <div className="flex items-center gap-1">
                <IconUserCheck className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-500" />
                <span>Invite as</span>
              </div>
              <div ref={roleDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsRoleDropdownOpen((prev) => !prev);
                  }}
                  aria-expanded={isRoleDropdownOpen}
                  aria-label="Change member role"
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-neutral-800 transition-colors outline-none hover:text-[#3074fe] dark:text-neutral-200 dark:hover:text-[#3074fe]"
                >
                  <span className="underline underline-offset-2">{selectedRole}</span>
                  <IconChevronDown
                    className={cn(
                      'h-3 w-3 stroke-[2.2] transition-transform duration-150',
                      isRoleDropdownOpen && 'rotate-180'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {isRoleDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 2, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 2, scale: 0.96 }}
                      transition={{ duration: 0.1 }}
                      className="absolute top-full right-0 z-50 mt-1.5 flex min-w-[110px] flex-col rounded-lg border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-black/40"
                    >
                      {roles.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRole(r);
                            setIsRoleDropdownOpen(false);
                          }}
                          className={cn(
                            'flex cursor-pointer items-center justify-between rounded px-2.5 py-1 text-left text-[11px] font-medium transition-colors',
                            r === selectedRole
                              ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                              : 'text-neutral-600 hover:bg-neutral-50 dark:text-neutral-400 dark:hover:bg-neutral-800/60'
                          )}
                        >
                          <span>{r}</span>
                          {r === selectedRole && <IconCheck className="h-3 w-3 stroke-[2.5]" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className={cn(
            'relative inline-flex h-12 items-center gap-2 rounded-full px-1',
            'border border-neutral-200 dark:border-neutral-700 bg-white select-none dark:bg-neutral-900',
            'shadow-[inset_0_1px_2px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.12)]'
          )}
        >
          <div className="flex h-12 shrink-0 items-center -space-x-1.5 self-center pl-0.5">
            <AnimatePresence mode="popLayout" initial={false}>
              {visibleMembers.map((member, index) => (
                <motion.div
                  key={member.id}
                  layout
                  style={{ zIndex: 10 + index }}
                  initial={{ scale: 0.8, opacity: 0, x: -8 }}
                  animate={{ scale: 1, opacity: 1, x: 0 }}
                  exit={{ scale: 0.7, opacity: 0, x: -6 }}
                  transition={{
                    type: 'spring',
                    stiffness: 380,
                    damping: 28,
                    mass: 0.85,
                  }}
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center self-center"
                >
                  <AvatarItem member={member} index={index} />
                </motion.div>
              ))}
            </AnimatePresence>

            {overflowCount > 0 && (
              <div
                ref={overflowRef}
                style={{ zIndex: 10 + visibleMembers.length }}
                className="relative flex h-8 w-8 shrink-0 items-center justify-center self-center"
              >
                <motion.button
                  layout
                  type="button"
                  onClick={() => setIsOverflowOpen((prev) => !prev)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={`View ${overflowCount} more members`}
                  aria-expanded={isOverflowOpen}
                  className={cn(
                    'relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tracking-tight select-none ring-0',
                    'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
                    'cursor-pointer leading-none transition-colors hover:bg-neutral-200 dark:hover:bg-neutral-700',
                    'outline-none focus-visible:ring-1 focus-visible:ring-neutral-900 dark:focus-visible:ring-white',
                    'touch-manipulation [-webkit-tap-highlight-color:transparent]'
                  )}
                >
                  <span className="flex items-center justify-center leading-none">
                    {text.overflowLabel(overflowCount)}
                  </span>

                  <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_1px_1.5px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.22)]" />
                  <span className="pointer-events-none absolute inset-0 rounded-full border-[0.5px] border-neutral-200/60 dark:border-neutral-700/60" />
                </motion.button>

                <AnimatePresence>
                  {isOverflowOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 3, scale: 0.97 }}
                      transition={{ duration: 0.12 }}
                      className={cn(
                        'absolute bottom-10 z-50 mb-2 w-64 rounded-2xl p-2.5',
                        'border border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-900',
                        'shadow-xl shadow-black/5 dark:shadow-black/40',
                        'flex max-h-52 flex-col gap-1 overflow-y-auto'
                      )}
                    >
                      <div className="flex items-center justify-between px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                        <span>Members ({members.length})</span>
                        <button
                          type="button"
                          onClick={() => setIsOverflowOpen(false)}
                          className="cursor-pointer text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                        >
                          <IconX className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {overflowMembers.map((m, idx) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-2 rounded-lg px-2 py-1 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <AvatarItem member={m} index={maxVisible + idx} />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-[11px] font-medium text-neutral-900 dark:text-neutral-100">
                              {m.name || m.email}
                            </span>
                            <span className="truncate font-mono text-[9.5px] text-neutral-400 dark:text-neutral-500">
                              {m.email}
                            </span>
                          </div>
                          {m.role && (
                            <span className="text-[9.5px] text-neutral-500 dark:text-neutral-400">
                              {m.role}
                            </span>
                          )}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          <div className="relative flex items-center">
            <AnimatePresence mode="wait" initial={false}>
              {!isOpen ? (
                <motion.button
                  key="trigger-btn"
                  layoutId="invite-action-pill"
                  type="button"
                  disabled={disabled}
                  onClick={() => setIsOpen(true)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  aria-label="Open invite field"
                  aria-expanded={false}
                  className={cn(
                    'flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium select-none',
                    'border border-neutral-200/80 bg-white text-neutral-700 transition-colors hover:bg-neutral-50',
                    'dark:border-neutral-700/80 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700/70',
                    'shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.08)]',
                    'cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-neutral-400',
                    'touch-manipulation [-webkit-tap-highlight-color:transparent]'
                  )}
                >
                  <IconPlus className="h-4 w-4 stroke-3 text-neutral-500 dark:text-neutral-400" />
                  <span>{text.trigger}</span>
                </motion.button>
              ) : (
                <motion.form
                  key="expanded-form"
                  layoutId="invite-action-pill"
                  onSubmit={handleSendInvite}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex h-10 items-center"
                >
                  <div
                    className={cn(
                      'relative flex h-10 items-center rounded-full pr-0.5 pl-3.5',
                      'border-[0.5px] border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900 transition-colors',
                      'w-[230px] sm:w-[270px]'
                    )}
                  >
                    <input
                      ref={inputRef}
                      type="email"
                      value={email}
                      disabled={isSubmitting}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder={text.placeholder}
                      aria-label="Email address"
                      aria-invalid={Boolean(errorMessage)}
                      className={cn(
                        'min-w-0 flex-1 bg-transparent text-xs text-neutral-900 dark:text-neutral-100',
                        'placeholder:text-neutral-400 dark:placeholder:text-neutral-500',
                        'truncate border-0 p-0 pr-1.5 ring-0 outline-none focus:ring-0'
                      )}
                    />

                    <motion.button
                      type="submit"
                      disabled={isSubmitting || !email.trim()}
                      whileTap={{ scale: 0.94 }}
                      aria-label="Send invitation"
                      className={cn(
                        'flex h-8 shrink-0 items-center justify-center rounded-full border-0 px-3 text-sm ring-0 transition-all select-none',
                        'bg-[#3074fe] text-white hover:bg-[#2563eb]',
                        'shadow-[inset_0_1px_2px_0_rgba(255,255,255,0.45),inset_0_-1px_1px_0_rgba(255,255,255,0.2)]',
                        'outline-none focus-visible:ring-1 focus-visible:ring-white',
                        'touch-manipulation [-webkit-tap-highlight-color:transparent]',
                        email.trim() && !isSubmitting
                          ? 'cursor-pointer opacity-100'
                          : 'cursor-not-allowed opacity-40'
                      )}
                    >
                      <span className="leading-none">
                        {isSubmitting ? text.sending : text.send}
                      </span>
                    </motion.button>
                  </div>

                  <AnimatePresence>
                    {errorMessage && (
                      <motion.div
                        id={`${fieldId}-error`}
                        role="alert"
                        initial={{ opacity: 0, y: -3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -3 }}
                        transition={{ duration: 0.1 }}
                        className="absolute top-full left-3 z-50 mt-1.5 flex items-center gap-1 rounded bg-red-600 px-2 py-0.5 text-[10.5px] font-medium text-white"
                      >
                        <span>{errorMessage}</span>
                        <div className="absolute -top-0.5 left-3 h-1.5 w-1.5 rotate-45 bg-red-600" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
}

export default function InviteFieldDemo() {
  return (
    <div className="flex min-h-[360px] w-full items-center justify-center p-6 select-none">
      <InviteField />
    </div>
  );
}
