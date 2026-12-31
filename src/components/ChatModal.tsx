import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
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
  messages: ChatMessage[];
  allUsers: UserProfile[];
  onSendMessage: (threadId: string, text: string) => void;
  onStartDirectChat: (user: UserProfile) => void;
  onCreateGroup: (title: string, memberUids: string[]) => void;
  onStartCall: (session: CallSession) => void;
}

export function ChatModal({
  open,
  onClose,
  lang,
  currentUser,
  threads,
  activeThreadId,
  onSelectThread,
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
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [groupError, setGroupError] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && activeThreadId) {
      setMobileShowThread(true);
    }
  }, [open, activeThreadId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeThreadId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showGroupBuilder) setShowGroupBuilder(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, showGroupBuilder, onClose]);

  if (!open || !currentUser) return null;

  const activeThread = threads.find((th) => th.id === activeThreadId) ?? null;
  const userMatches = searchQuery.trim()
    ? searchUsersByUsername(allUsers, searchQuery, currentUser.uid)
    : [];
  const selectableFriends = allUsers.filter((u) => u.uid !== currentUser.uid);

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
    setSelectedMemberIds([]);
    setShowGroupBuilder(false);
    setMobileShowThread(true);
  };

  const toggleMember = (uid: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const triggerCall = (mode: 'voice' | 'video') => {
    if (!activeThread) return;
    onStartCall({
      active: true,
      mode,
      threadId: activeThread.id,
      targetName: activeThread.title,
      targetUsername: activeThread.peerUsername,
      targetColor: activeThread.avatarColor,
      targetInitials: activeThread.avatarInitials,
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
      <div className="bg-white w-full h-full sm:h-[680px] sm:max-h-[90vh] sm:max-w-5xl sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative animate-modal-in">
        {/* Left Sidebar: Thread List & @username Search */}
        <aside
          className={`w-full md:w-80 lg:w-96 border-r border-[#E4E7EC] flex flex-col bg-[#FAFBFD] min-h-0 ${
            mobileShowThread && activeThread ? 'hidden md:flex' : 'flex'
          } h-full`}
        >
          <div className="px-4 py-3.5 bg-white border-b border-[#E4E7EC] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <UserAvatar
                photoUrl={currentUser.photoUrl}
                initials={currentUser.initials}
                color={currentUser.photoColor}
                name={currentUser.displayName}
                sizeClass="w-9 h-9"
                textClass="text-xs"
              />
              <div className="min-w-0">
                <h2 id="chat-modal-title" className="text-sm font-bold text-[#111827] truncate">
                  {t.chat.title}
                </h2>
                <p className="text-xs text-[#0F5C4D] font-medium truncate">
                  {currentUser.displayName} · @{currentUser.username}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setGroupError('');
                  setShowGroupBuilder(true);
                }}
                aria-label={t.chat.newGroup}
                className="min-h-[34px] px-2.5 rounded-lg bg-[#0F5C4D]/10 hover:bg-[#0F5C4D]/15 text-[#0F5C4D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.chat.newGroup}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.orders.close}
                className={`${activeThread ? 'md:hidden ' : ''}w-8 h-8 rounded-lg hover:bg-[#F6F7F9] text-[#525866] flex items-center justify-center cursor-pointer`}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Search friends by @username */}
          <div className="p-3 bg-white border-b border-[#E4E7EC]">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F6F7F9] border border-transparent focus:border-[#0F5C4D] focus:bg-white text-xs sm:text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {searchQuery.trim() ? (
              <div className="p-2 space-y-1">
                {userMatches.length === 0 ? (
                  <p className="text-xs text-[#6B7280] text-center py-6">{t.chat.noMatches}</p>
                ) : (
                  userMatches.map((u) => (
                    <button
                      key={u.uid}
                      type="button"
                      onClick={() => {
                        onStartDirectChat(u);
                        setSearchQuery('');
                        setMobileShowThread(true);
                      }}
                      className="w-full p-2.5 rounded-xl hover:bg-white flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar
                          photoUrl={u.photoUrl}
                          initials={u.initials}
                          color={u.photoColor}
                          name={u.displayName}
                          sizeClass="w-10 h-10"
                          textClass="text-xs"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#111827] truncate">
                            {u.displayName}
                          </p>
                          <p className="text-xs text-[#0F5C4D] truncate">@{u.username}</p>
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
              <p className="text-xs text-[#6B7280] text-center py-10">{t.chat.noThreads}</p>
            ) : (
              <ul className="divide-y divide-[#F0F1F4]">
                {threads.map((thread) => {
                  const active = activeThread?.id === thread.id;
                  const timeStr = new Date(thread.lastMessageAt).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <li key={thread.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectThread(thread.id);
                          setMobileShowThread(true);
                        }}
                        className={`w-full p-3.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                          active ? 'bg-[#0F5C4D]/10' : 'hover:bg-white'
                        }`}
                      >
                        <span
                          className="w-11 h-11 rounded-full text-white text-sm font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: thread.avatarColor }}
                        >
                          {thread.avatarInitials}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-sm font-semibold text-[#111827] truncate">
                              {thread.title}
                            </p>
                            <span className="text-[11px] text-[#6B7280] tabular-nums shrink-0">
                              {timeStr}
                            </span>
                          </div>
                          <p className="text-xs text-[#525866] truncate mt-0.5">
                            {thread.type === 'support' && `${t.chat.supportTag} · `}
                            {thread.type === 'group' &&
                              `${t.chat.membersCount(thread.participantIds.length)} · `}
                            {thread.lastMessageText}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Right Thread Area */}
        <section
          className={`flex-1 flex flex-col bg-[#F1F4F7] min-h-0 ${
            !mobileShowThread || !activeThread ? 'hidden md:flex' : 'flex'
          } h-full`}
        >
          {activeThread ? (
            <>
              <div className="px-4 py-3 bg-white border-b border-[#E4E7EC] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowThread(false)}
                    aria-label={t.chat.backToList}
                    className="md:hidden w-9 h-9 rounded-lg hover:bg-[#F6F7F9] flex items-center justify-center text-[#111827] shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <span
                    className="w-10 h-10 rounded-full text-white text-sm font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: activeThread.avatarColor }}
                  >
                    {activeThread.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#111827] truncate">
                      {activeThread.title}
                    </h3>
                    <p className="text-xs text-[#0F5C4D] truncate">
                      {activeThread.type === 'support'
                        ? t.chat.shopSupportRole
                        : activeThread.type === 'group'
                          ? t.chat.membersCount(activeThread.participantIds.length)
                          : activeThread.peerUsername
                            ? `@${activeThread.peerUsername} · ${t.chat.online}`
                            : t.chat.online}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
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
                    className="hidden md:flex w-9 h-9 rounded-xl hover:bg-[#F6F7F9] text-[#525866] items-center justify-center cursor-pointer"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
                {messages.map((msg) => {
                  if (msg.system) {
                    return (
                      <div key={msg.id} className="flex justify-center py-1">
                        <span className="text-[11px] text-[#525866] bg-white/80 px-3 py-1 rounded-full">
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
                        className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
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

              {/* Message Composer */}
              <form
                onSubmit={handleSend}
                className="p-3 bg-white border-t border-[#E4E7EC] flex items-center gap-2"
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
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#525866]">
              <p className="text-sm">{t.chat.selectThreadPrompt}</p>
            </div>
          )}
        </section>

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

              <div>
                <p className="text-xs font-medium text-[#525866] mb-2">
                  {t.chat.selectMembersLabel}
                </p>
                <div className="max-h-48 overflow-y-auto rounded-xl border border-[#E4E7EC] divide-y divide-[#F0F1F4]">
                  {selectableFriends.map((friend) => {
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
                          <span
                            className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                            style={{ backgroundColor: friend.photoColor }}
                          >
                            {friend.initials}
                          </span>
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
                  })}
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
