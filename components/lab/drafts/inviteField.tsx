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
  size?: 'sm' | 'md';
  showTooltip?: boolean;
  className?: string;
}

export function AvatarItem({
  member,
  index,
  size = 'md',
  showTooltip = true,
  className,
}: AvatarItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const gradient = useMemo(() => getAvatarGradient(member, index), [member, index]);
  const initials = useMemo(
    () => member.initials || getInitials(member.name || member.email),
    [member.initials, member.name, member.email]
  );

  const isSmall = size === 'sm';

  return (
    <div
      className={cn('relative flex shrink-0 items-center justify-center select-none', className)}
      onMouseEnter={() => showTooltip && setIsHovered(true)}
      onMouseLeave={() => showTooltip && setIsHovered(false)}
      onFocus={() => showTooltip && setIsHovered(true)}
      onBlur={() => showTooltip && setIsHovered(false)}
    >
      <div
        className={cn(
          'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white select-none dark:bg-neutral-900',
          isSmall ? 'h-6 w-6' : 'h-8 w-8'
        )}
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
          <span
            className={cn(
              'flex items-center justify-center leading-none font-semibold text-white uppercase drop-shadow-xs',
              isSmall ? 'text-[9.5px]' : 'text-[11px]'
            )}
          >
            {initials}
          </span>
        )}

        <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_1px_1.5px_0_rgba(255,255,255,0.65),inset_0_-1px_1px_0_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.22)]" />
        <span className="pointer-events-none absolute inset-0 rounded-full border-[0.5px] border-neutral-200/60 dark:border-neutral-700/60" />
      </div>

      <AnimatePresence>
        {showTooltip && isHovered && (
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

const capsuleSpring = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 32,
  mass: 0.8,
};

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
  const [sendState, setSendState] = useState<'idle' | 'loading' | 'success' | 'vaporizing'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isOverflowOpen, setIsOverflowOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const rootWrapperRef = useRef<HTMLDivElement>(null);
  const overflowRef = useRef<HTMLDivElement>(null);
  const overflowCloseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const fieldId = useId();

  const handleOverflowMouseEnter = () => {
    if (overflowCloseTimeoutRef.current) {
      clearTimeout(overflowCloseTimeoutRef.current);
      overflowCloseTimeoutRef.current = null;
    }
    setIsOverflowOpen(true);
  };

  const handleOverflowMouseLeave = () => {
    if (overflowCloseTimeoutRef.current) {
      clearTimeout(overflowCloseTimeoutRef.current);
    }
    overflowCloseTimeoutRef.current = setTimeout(() => {
      setIsOverflowOpen(false);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (overflowCloseTimeoutRef.current) {
        clearTimeout(overflowCloseTimeoutRef.current);
      }
    };
  }, []);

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
      }, 60);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setEmail('');
        setErrorMessage('');
      }, 320);
      setIsRoleDropdownOpen(false);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (!target) return;

      if (roleDropdownRef.current && !roleDropdownRef.current.contains(target)) {
        setIsRoleDropdownOpen(false);
      }

      if (overflowRef.current && !overflowRef.current.contains(target)) {
        setIsOverflowOpen(false);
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
    if (disabled || isSubmitting || sendState !== 'idle') return;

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
    setSendState('loading');
    announce(`Sending invite to ${trimmedEmail}...`);

    try {
      if (onInvite) {
        const result = await onInvite(trimmedEmail, selectedRole);
        if (result === false) {
          throw new Error('Invitation declined');
        }
      } else {
        // Industry-standard simulated network latency
        await new Promise((r) => setTimeout(r, 650));
      }

      // 1. Success checkmark state
      setSendState('success');
      announce('Invite sent!');
      await new Promise((r) => setTimeout(r, 450));

      // 2. Email vaporizing effect: text dissolves into rising mist
      setSendState('vaporizing');
      await new Promise((r) => setTimeout(r, 400));

      // 3. New member glides left into avatar stack while field springs closed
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
      setIsOpen(false);
      setTimeout(() => {
        setIsSubmitting(false);
        setSendState('idle');
        setEmail('');
      }, 340);
      announce(`Invited ${newMember.name}! Added to avatar stack.`);
    } catch {
      setIsSubmitting(false);
      setSendState('idle');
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
              initial={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(2px)' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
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
                      initial={{ opacity: 0, y: 3, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 2, scale: 0.96 }}
                      transition={{ duration: 0.12 }}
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
            'relative inline-flex h-12 items-center gap-2 rounded-full px-1 select-none',
            'border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900',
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
                  initial={{ scale: 0.5, opacity: 0, x: 120 }}
                  animate={{ scale: 1, opacity: 1, x: 0 }}
                  exit={{ scale: 0.7, opacity: 0, x: -6 }}
                  transition={{
                    type: 'spring',
                    stiffness: 350,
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
                onMouseEnter={handleOverflowMouseEnter}
                onMouseLeave={handleOverflowMouseLeave}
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
                    'relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tracking-tight ring-0 select-none',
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
                        'absolute bottom-10 z-50 mb-1.5 w-56 rounded-xl p-1.5',
                        'before:absolute before:right-0 before:-bottom-3 before:left-0 before:h-3 before:content-[""]',
                        'border border-neutral-200/90 bg-white dark:border-neutral-800 dark:bg-neutral-900',
                        'shadow-xl shadow-black/10 dark:shadow-black/50',
                        'flex max-h-44 flex-col gap-0.5 overflow-y-auto'
                      )}
                    >
                      <div className="flex items-center justify-between px-1 py-0.5 text-[9.5px] font-semibold tracking-wide text-neutral-400 uppercase dark:text-neutral-500">
                        <span>Members</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsOverflowOpen(false);
                          }}
                          aria-label="Close members list"
                          className="flex h-4 w-4 cursor-pointer items-center justify-center rounded text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                        >
                          <IconX className="h-4 w-4 stroke-2" />
                        </button>
                      </div>

                      {overflowMembers.map((m, idx) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-2 rounded-lg px-1 py-1 transition-colors hover:bg-neutral-100/80 dark:hover:bg-neutral-800/70"
                        >
                          <AvatarItem
                            member={m}
                            index={maxVisible + idx}
                            size="sm"
                            showTooltip={false}
                          />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-[11px] leading-tight font-medium text-neutral-900 dark:text-neutral-100">
                              {m.name || m.email}
                            </span>
                            <span className="truncate font-mono text-[9px] leading-tight text-neutral-400 dark:text-neutral-500">
                              {m.email}
                            </span>
                          </div>
                          {m.role && (
                            <span className="ml-1 shrink-0 text-[9px] text-neutral-400 dark:text-neutral-500">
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
            <motion.div
              animate={{
                width: isOpen ? 280 : 88,
              }}
              transition={{
                type: 'spring',
                stiffness: 320,
                damping: 32,
                mass: 0.8,
              }}
              className={cn(
                'relative flex h-10 items-center overflow-hidden rounded-full border transition-colors select-none',
                isOpen
                  ? 'border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900'
                  : 'border-neutral-200/80 bg-white hover:bg-neutral-50 dark:border-neutral-700/80 dark:bg-neutral-800 dark:hover:bg-neutral-700/70',
                'shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.08)]'
              )}
            >
              <AnimatePresence initial={false}>
                {!isOpen ? (
                  <motion.button
                    key="trigger-btn"
                    type="button"
                    disabled={disabled}
                    onClick={() => setIsOpen(true)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    whileTap={{ scale: 0.97 }}
                    aria-label="Open invite field"
                    aria-expanded={false}
                    className="absolute inset-0 flex h-full w-full cursor-pointer touch-manipulation items-center justify-center gap-1.5 px-3 text-xs font-medium text-neutral-700 outline-none select-none [-webkit-tap-highlight-color:transparent] dark:text-neutral-200"
                  >
                    <IconPlus className="h-4 w-4 stroke-[2.8] text-neutral-500 dark:text-neutral-400" />
                    <span>{text.trigger}</span>
                  </motion.button>
                ) : (
                  <motion.form
                    key="expanded-form"
                    onSubmit={handleSendInvite}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="absolute inset-0 flex h-full w-[280px] items-center gap-1 pr-1 pl-3.5"
                  >
                    {sendState === 'vaporizing' ? (
                      <div className="relative flex min-w-0 flex-1 items-center overflow-visible pr-1 text-xs select-none">
                        {email.split('').map((char, i) => (
                          <motion.span
                            key={`vapor-${i}-${char}`}
                            initial={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
                            animate={{
                              opacity: 0,
                              y: -14,
                              filter: 'blur(8px)',
                              scale: 1.25,
                            }}
                            transition={{
                              duration: 0.35,
                              delay: i * 0.014,
                              ease: [0.2, 0.8, 0.2, 1],
                            }}
                            className="inline-block font-medium text-neutral-800 dark:text-neutral-200"
                          >
                            {char === ' ' ? '\u00A0' : char}
                          </motion.span>
                        ))}
                      </div>
                    ) : (
                      <input
                        ref={inputRef}
                        type="email"
                        value={email}
                        disabled={isSubmitting || sendState !== 'idle'}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder={text.placeholder}
                        aria-label="Email address"
                        aria-invalid={Boolean(errorMessage)}
                        className="min-w-0 flex-1 truncate border-0 bg-transparent p-0 pr-1 text-xs text-neutral-900 ring-0 outline-none placeholder:text-neutral-400 focus:ring-0 dark:text-neutral-100 dark:placeholder:text-neutral-500"
                      />
                    )}

                    <div className="flex shrink-0 items-center gap-1">
                      {sendState === 'idle' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                          }}
                          aria-label="Cancel invite"
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors outline-none hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                        >
                          <IconX className="h-3.5 w-3.5 stroke-2" />
                        </button>
                      )}

                      <motion.button
                        type="submit"
                        disabled={isSubmitting || !email.trim() || sendState !== 'idle'}
                        whileTap={
                          sendState === 'idle' && email.trim() ? { scale: 0.94 } : undefined
                        }
                        aria-label="Send invitation"
                        className={cn(
                          'relative flex h-8 min-w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-full border-0 px-3 text-xs font-medium ring-0 transition-all duration-200 select-none',
                          sendState === 'success' || sendState === 'vaporizing'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-[#3074fe] text-white hover:bg-[#2563eb]',
                          'shadow-[inset_0_1px_2px_0_rgba(255,255,255,0.45),inset_0_-1px_1px_0_rgba(255,255,255,0.2)]',
                          'outline-none focus-visible:ring-1 focus-visible:ring-white',
                          'touch-manipulation [-webkit-tap-highlight-color:transparent]',
                          email.trim() && !isSubmitting
                            ? 'cursor-pointer opacity-100'
                            : 'cursor-not-allowed opacity-40'
                        )}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {sendState === 'loading' ? (
                            <motion.div
                              key="btn-loading"
                              initial={{ opacity: 0, scale: 0.6 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.6 }}
                              transition={{ duration: 0.15 }}
                              className="flex items-center justify-center"
                            >
                              <svg
                                className="h-3.5 w-3.5 animate-spin text-white"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="3"
                                />
                                <path
                                  className="opacity-95"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                />
                              </svg>
                            </motion.div>
                          ) : sendState === 'success' || sendState === 'vaporizing' ? (
                            <motion.div
                              key="btn-success"
                              initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                              animate={{ opacity: 1, scale: 1, rotate: 0 }}
                              exit={{ opacity: 0, scale: 0.5 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                              className="flex items-center justify-center text-white"
                            >
                              <IconCheck className="h-4 w-4 stroke-[3]" />
                            </motion.div>
                          ) : (
                            <motion.span
                              key="btn-send"
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              transition={{ duration: 0.12 }}
                              className="leading-none"
                            >
                              {text.send}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>

            <AnimatePresence>
              {errorMessage && (
                <motion.div
                  id={`${fieldId}-error`}
                  role="alert"
                  initial={{ opacity: 0, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.12 }}
                  className="absolute top-full left-3 z-50 mt-1.5 flex items-center gap-1 rounded bg-red-600 px-2 py-0.5 text-[10.5px] font-medium text-white shadow-xs"
                >
                  <span>{errorMessage}</span>
                  <div className="absolute -top-0.5 left-3 h-1.5 w-1.5 rotate-45 bg-red-600" />
                </motion.div>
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
