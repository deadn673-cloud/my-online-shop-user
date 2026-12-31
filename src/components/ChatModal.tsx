import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  MessageCircle,
  Phone,
  Search,
  Send,
  Users,
  Video,
  X,
} from 'lucide-react';
import { CallSession, ChatMessage, ChatThread, Language, UserProfile } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { searchUsersByUsername } from '../utils/appLogic';
import { UserAvatar } from './UserAvatar';

interface ChatModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  currentUser: UserProfile | null;
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onBackToList: () => void;
  messages: ChatMessage[];
  allUsers: UserProfile[];
  onSendMessage: (threadId: string, text: string) => void;
  onStartDirectChat: (user: UserProfile) => void;
  onCreateGroup: (title: string, memberUids: string[]) => void;
  onStartCall: (session: CallSession) => void;
}

function resolveThreadAvatar(
  thread: ChatThread,
  currentUid: string,
  allUsers: UserProfile[]
): { photoUrl?: string; initials: string; color: string; name: string; peerUsername?: string } {
  if (thread.type === 'direct') {
    const peerId = thread.participantIds.find((id) => id !== currentUid);
    const peer = allUsers.find((u) => u.uid === peerId);
    if (peer) {
      return {
        photoUrl: peer.photoUrl,
        initials: peer.initials,
        color: peer.photoColor,
        name: peer.displayName,
        peerUsername: peer.username,
      };
    }
  }
  return {
    initials: thread.avatarInitials,
    color: thread.avatarColor,
    name: thread.title,
    peerUsername: thread.peerUsername,
  };
}

export function ChatModal({
  open,
  onClose,
  lang,
  currentUser,
  threads,
  activeThreadId,
  onSelectThread,
  onBackToList,
  messages,
  allUsers,
  onSendMessage,
  onStartDirectChat,
  onCreateGroup,
  onStartCall,
}: ChatModalProps) {
  const t = TRANSLATIONS[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [showGroupBuilder, setShowGroupBuilder] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [groupError, setGroupError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      setShowGroupBuilder(false);
      setSearchQuery('');
      setMemberSearch('');
      setGroupError('');
    }
  }, [open]);

  useEffect(() => {
    if (open && activeThreadId) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages.length, activeThreadId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showGroupBuilder) setShowGroupBuilder(false);
        else if (activeThreadId) onBackToList();
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, showGroupBuilder, activeThreadId, onBackToList, onClose]);

  if (!open || !currentUser) return null;

  const activeThread = activeThreadId
    ? (threads.find((th) => th.id === activeThreadId) ?? null)
    : null;
  const activeAvatar = activeThread
    ? resolveThreadAvatar(activeThread, currentUser.uid, allUsers)
    : null;

  const userMatches = searchQuery.trim()
    ? searchUsersByUsername(allUsers, searchQuery, currentUser.uid)
    : [];
  const selectableFriends = searchUsersByUsername(allUsers, memberSearch, currentUser.uid);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft);
    setDraft('');
  };

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setGroupError(t.errors.groupNameRequired);
      return;
    }
    if (selectedMemberIds.length === 0) {
      setGroupError(t.errors.groupMemberRequired);
      return;
    }
    setGroupError('');
    onCreateGroup(groupName, selectedMemberIds);
    setGroupName('');
    setMemberSearch('');
    setSelectedMemberIds([]);
    setShowGroupBuilder(false);
  };

  const toggleMember = (uid: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const triggerCall = (mode: 'voice' | 'video') => {
    if (!activeThread || !activeAvatar) return;
    onStartCall({
      active: true,
      mode,
      threadId: activeThread.id,
      targetName: activeAvatar.name,
      targetUsername: activeAvatar.peerUsername,
      targetColor: activeAvatar.color,
      targetInitials: activeAvatar.initials,
      status: 'calling',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full h-full sm:h-[680px] sm:max-h-[90vh] sm:max-w-lg sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col relative animate-modal-in">
        {!activeThread ? (
          /* ===== DEFAULT VIEW: Telegram-Style Chat List / Inbox ===== */
          <>
            <header className="px-4 py-3.5 bg-white border-b border-[#E4E7EC] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar
                  photoUrl={currentUser.photoUrl}
                  initials={currentUser.initials}
                  color={currentUser.photoColor}
                  name={currentUser.displayName}
                  sizeClass="w-9 h-9"
                  textClass="text-xs"
                />
                <div className="min-w-0">
                  <h2 id="chat-modal-title" className="text-base font-bold text-[#111827] truncate">
                    {t.chat.title}
                  </h2>
                  <p className="text-xs text-[#0F5C4D] font-medium truncate">
                    @{currentUser.username}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.orders.close}
                className="w-9 h-9 rounded-lg hover:bg-[#F6F7F9] text-[#525866] hover:text-[#111827] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            {/* Top Search Bar + New Group Action */}
            <div className="p-3.5 bg-white border-b border-[#E4E7EC] space-y-2.5 shrink-0">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="chat-user-search" className="sr-only">
                  {t.chat.searchPlaceholder}
                </label>
                <input
                  id="chat-user-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.chat.searchPlaceholder}
                  className="w-full h-11 pl-10 pr-9 rounded-xl bg-[#F6F7F9] border border-transparent focus:border-[#0F5C4D] focus:bg-white text-sm outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.store.clearFilters}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setGroupError('');
                  setMemberSearch('');
                  setShowGroupBuilder(true);
                }}
                className="w-full min-h-[40px] px-3.5 rounded-xl bg-[#0F5C4D]/10 hover:bg-[#0F5C4D]/15 text-[#0F5C4D] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.chat.newGroup}</span>
              </button>
            </div>

            {/* Search Results or Conversation Inbox List */}
            <div className="flex-1 overflow-y-auto bg-[#FAFBFD]">
              {searchQuery.trim() ? (
                <div className="p-2.5 space-y-1">
                  {userMatches.length === 0 ? (
                    <p className="text-xs sm:text-sm text-[#6B7280] text-center py-10">
                      {t.chat.noMatches}
                    </p>
                  ) : (
                    userMatches.map((u) => (
                      <button
                        key={u.uid}
                        type="button"
                        onClick={() => {
                          onStartDirectChat(u);
                          setSearchQuery('');
                        }}
                        className="w-full p-3 rounded-xl bg-white hover:bg-[#F2F6F5] border border-[#E4E7EC]/70 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <UserAvatar
                            photoUrl={u.photoUrl}
                            initials={u.initials}
                            color={u.photoColor}
                            name={u.displayName}
                            sizeClass="w-11 h-11"
                            textClass="text-xs"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#111827] truncate">
                              {u.displayName}
                            </p>
                            <p className="text-xs text-[#0F5C4D] font-medium truncate">
                              @{u.username}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#0F5C4D] shrink-0">
                          {t.chat.startDm}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              ) : threads.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center px-8 py-12 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#0F5C4D]/10 text-[#0F5C4D] flex items-center justify-center mb-4">
                    <MessageCircle className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-[#525866] leading-relaxed max-w-xs">
                    {t.chat.noThreads}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#E4E7EC]/80 bg-white">
                  {threads.map((thread) => {
                    const meta = resolveThreadAvatar(thread, currentUser.uid, allUsers);
                    const timeStr = new Date(thread.lastMessageAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    return (
                      <li key={thread.id}>
                        <button
                          type="button"
                          onClick={() => onSelectThread(thread.id)}
                          className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-[#F6F7F9] transition-colors cursor-pointer"
                        >
                          <UserAvatar
                            photoUrl={meta.photoUrl}
                            initials={meta.initials}
                            color={meta.color}
                            name={meta.name}
                            sizeClass="w-12 h-12"
                            textClass="text-sm"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="text-sm font-bold text-[#111827] truncate">
                                {meta.name}
                              </p>
                              <span className="text-[11px] text-[#6B7280] tabular-nums shrink-0">
                                {timeStr}
                              </span>
                            </div>

                            <div className="mt-0.5 flex items-center justify-between gap-2">
                              <p className="text-xs text-[#525866] truncate">
                                {thread.type === 'support' && (
                                  <span className="text-[#0F5C4D] font-medium">
                                    {t.chat.supportTag} ·{' '}
                                  </span>
                                )}
                                {thread.type === 'direct' && meta.peerUsername && (
                                  <span className="text-[#0F5C4D] font-medium">
                                    @{meta.peerUsername} ·{' '}
                                  </span>
                                )}
                                {thread.type === 'group' && (
                                  <span className="text-[#0F5C4D] font-medium">
                                    {t.chat.membersCount(thread.participantIds.length)} ·{' '}
                                  </span>
                                )}
                                {thread.lastMessageText}
                              </p>

                              {thread.unreadCount > 0 && (
                                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#0F5C4D] text-white text-[11px] font-bold tabular-nums inline-flex items-center justify-center shrink-0">
                                  {thread.unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        ) : (
          /* ===== CONVERSATION VIEW (with always-visible Back Arrow ←) ===== */
          <>
            <header className="px-3 py-3 bg-white border-b border-[#E4E7EC] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={onBackToList}
                  aria-label={t.chat.backToList}
                  title={t.chat.backToList}
                  data-testid="chat-back-to-list"
                  className="w-9 h-9 rounded-xl hover:bg-[#F6F7F9] flex items-center justify-center text-[#111827] shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                {activeAvatar && (
                  <UserAvatar
                    photoUrl={activeAvatar.photoUrl}
                    initials={activeAvatar.initials}
                    color={activeAvatar.color}
                    name={activeAvatar.name}
                    sizeClass="w-10 h-10"
                    textClass="text-xs"
                  />
                )}
                <div className="min-w-0">
                  <h2 id="chat-modal-title" className="text-sm font-bold text-[#111827] truncate">
                    {activeAvatar?.name ?? activeThread.title}
                  </h2>
                  <p className="text-xs text-[#0F5C4D] truncate">
                    {activeThread.type === 'support'
                      ? t.chat.shopSupportRole
                      : activeThread.type === 'group'
                        ? t.chat.membersCount(activeThread.participantIds.length)
                        : activeAvatar?.peerUsername
                          ? `@${activeAvatar.peerUsername} · ${t.chat.online}`
                          : t.chat.online}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => triggerCall('voice')}
                  aria-label={t.chat.voiceCall}
                  title={t.chat.voiceCall}
                  className="w-9 h-9 rounded-xl bg-[#F6F7F9] hover:bg-[#0F5C4D]/10 text-[#0F5C4D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => triggerCall('video')}
                  aria-label={t.chat.videoCall}
                  title={t.chat.videoCall}
                  className="w-9 h-9 rounded-xl bg-[#F6F7F9] hover:bg-[#0F5C4D]/10 text-[#0F5C4D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Video className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.orders.close}
                  className="w-9 h-9 rounded-xl hover:bg-[#F6F7F9] text-[#525866] hover:text-[#111827] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Message Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5 bg-[#F1F4F7]">
              {messages.map((msg) => {
                if (msg.system) {
                  return (
                    <div key={msg.id} className="flex justify-center py-1">
                      <span className="text-[11px] text-[#525866] bg-white/85 px-3 py-1 rounded-full">
                        {msg.text}
                      </span>
                    </div>
                  );
                }
                const isMine = msg.senderId === currentUser.uid;
                const time = new Date(msg.createdAt).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[82%] sm:max-w-[78%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                        isMine
                          ? 'bg-[#0F5C4D] text-white rounded-br-md'
                          : 'bg-white text-[#111827] rounded-bl-md'
                      }`}
                    >
                      {!isMine && activeThread.type === 'group' && (
                        <p className="text-[11px] font-semibold text-[#0F5C4D] mb-0.5">
                          {msg.senderName} (@{msg.senderUsername})
                        </p>
                      )}
                      <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                        {msg.text}
                      </p>
                      <div
                        className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${
                          isMine ? 'text-white/75' : 'text-[#6B7280]'
                        }`}
                      >
                        <span>{time}</span>
                        {isMine &&
                          (msg.status === 'read' ? (
                            <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Check className="w-3 h-3" aria-hidden="true" />
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="p-3 bg-white border-t border-[#E4E7EC] flex items-center gap-2 shrink-0"
            >
              <label htmlFor="chat-composer" className="sr-only">
                {t.chat.messagePlaceholder}
              </label>
              <input
                id="chat-composer"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t.chat.messagePlaceholder}
                className="flex-1 h-11 px-4 rounded-xl bg-[#F6F7F9] focus:bg-white border border-transparent focus:border-[#0F5C4D] text-sm outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label={t.chat.send}
                className="min-h-[44px] px-4 rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] disabled:opacity-40 text-white font-semibold text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t.chat.send}</span>
              </button>
            </form>
          </>
        )}

        {/* Create Private Group Overlay */}
        {showGroupBuilder && (
          <div className="absolute inset-0 z-20 bg-black/45 flex items-center justify-center p-4 animate-fade-in">
            <form
              onSubmit={handleCreateGroupSubmit}
              className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#111827]">{t.chat.createGroupTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowGroupBuilder(false)}
                  aria-label={t.orders.close}
                  className="p-1.5 rounded-lg hover:bg-[#F6F7F9] text-[#525866] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div>
                <label
                  htmlFor="group-name-input"
                  className="block text-xs font-medium text-[#525866] mb-1"
                >
                  {t.chat.groupNameLabel}
                </label>
                <input
                  id="group-name-input"
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder={t.chat.groupNamePlaceholder}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#525866]">{t.chat.selectMembersLabel}</p>
                <div className="relative">
                  <Search
                    className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder={t.chat.memberSearchPlaceholder}
                    className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#F6F7F9] border border-transparent focus:border-[#0F5C4D] focus:bg-white text-xs outline-none"
                  />
                </div>
                <div className="max-h-48 overflow-y-auto rounded-xl border border-[#E4E7EC] divide-y divide-[#F0F1F4]">
                  {selectableFriends.length === 0 ? (
                    <p className="text-xs text-[#6B7280] text-center py-6">{t.chat.noMatches}</p>
                  ) : (
                    selectableFriends.map((friend) => {
                      const checked = selectedMemberIds.includes(friend.uid);
                      return (
                        <button
                          key={friend.uid}
                          type="button"
                          onClick={() => toggleMember(friend.uid)}
                          aria-pressed={checked}
                          className={`w-full p-2.5 flex items-center justify-between gap-3 text-left cursor-pointer ${
                            checked ? 'bg-[#0F5C4D]/8' : 'hover:bg-[#F9FAFB]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <UserAvatar
                              photoUrl={friend.photoUrl}
                              initials={friend.initials}
                              color={friend.photoColor}
                              name={friend.displayName}
                              sizeClass="w-8 h-8"
                              textClass="text-xs"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#111827] truncate">
                                {friend.displayName}
                              </p>
                              <p className="text-[11px] text-[#0F5C4D]">@{friend.username}</p>
                            </div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-[#0F5C4D] border-[#0F5C4D] text-white'
                                : 'border-[#D0D5DD]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {groupError && <p className="text-xs font-medium text-[#B91C1C]">{groupError}</p>}

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white font-semibold text-sm cursor-pointer"
              >
                {t.chat.createGroupBtn}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
