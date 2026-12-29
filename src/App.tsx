import { useMemo, useRef, useState } from "react";
import { AudioLines, CheckCheck, CircleUserRound, ImagePlus, MessageCircle, MoreHorizontal, Phone, Plus, Search, Send, Settings, Video, X } from "lucide-react";

type Message = { id: number; text: string; mine: boolean; time: string };
type Person = { id: number; name: string; username: string; initials: string; color: string; avatar?: string; online?: boolean };
type Chat = { person: Person; nickname?: string; messages: Message[] };

const directory: Person[] = [
  { id: 101, name: "Александр", username: "@alexander", initials: "А", color: "lavender", online: true },
  { id: 102, name: "Мария", username: "@maria", initials: "М", color: "peach" },
  { id: 103, name: "Даниил", username: "@daniel", initials: "Д", color: "blue", online: true },
  { id: 104, name: "Екатерина", username: "@katya", initials: "Е", color: "mint" },
  { id: 105, name: "Никита", username: "@nikita", initials: "Н", color: "gold" },
  { id: 106, name: "София", username: "@sofia", initials: "С", color: "rose" }
];

function Avatar({ person, className = "" }: { person: Person; className?: string }) {
  return <div className={`avatar ${person.color} ${className}`}>{person.avatar ? <img src={person.avatar} alt={person.name}/> : person.initials}{person.online && <span className="online-dot"/>}</div>;
}

export default function App() {
  const [registered, setRegistered] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [myAvatar, setMyAvatar] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [nicknameEdit, setNicknameEdit] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const avatarInput = useRef<HTMLInputElement>(null);
  const active = chats.find(c => c.person.id === activeId) ?? null;
  const results = useMemo(() => directory.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.username.toLowerCase().includes(query.toLowerCase())), [query]);
  const me: Person = { id: 1, name: name.trim(), username: username.startsWith("@") ? username : "@" + username, initials: name.trim().slice(0, 1).toUpperCase() || "Я", color: "lavender", avatar: myAvatar, online: true };

  function chooseAvatar(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setMyAvatar(String(reader.result));
    reader.readAsDataURL(file);
  }
  function addPerson(person: Person) {
    setChats(current => current.some(c => c.person.id === person.id) ? current : [...current, { person, messages: [] }]);
    setActiveId(person.id);
    setDirectoryOpen(false);
    setQuery("");
  }
  function sendMessage() {
    const text = draft.trim();
    if (!text || !active) return;
    setChats(current => current.map(c => c.person.id === active.person.id ? { ...c, messages: [...c.messages, { id: Date.now(), text, mine: true, time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) }] } : c));
    setDraft("");
  }
  function saveNickname() {
    if (!active) return;
    setChats(current => current.map(c => c.person.id === active.person.id ? { ...c, nickname: nicknameDraft.trim() || undefined } : c));
    setNicknameEdit(false);
  }

  if (!registered) return <main className="auth-page"><div className="auth-card">
    <div className="auth-brand"><div className="brand-mark"><MessageCircle size={23}/></div><span>trio<span className="brand-dot">.</span></span></div>
    <div className="auth-kicker">ТВОЁ ОБЩЕНИЕ. ТВОИ ПРАВИЛА.</div>
    <h1>Добро пожаловать<br/>в Messenger Trio</h1>
    <p className="auth-subtitle">Создай аккаунт, чтобы находить людей и общаться.</p>
    <button className="avatar-upload" onClick={() => avatarInput.current?.click()}><div className="avatar avatar-preview">{myAvatar ? <img src={myAvatar} alt="Аватар профиля"/> : <ImagePlus size={24}/>}</div><span><b>Добавить фотографию</b><small>Можно сделать это позже</small></span><input ref={avatarInput} hidden type="file" accept="image/*" onChange={e => chooseAvatar(e.target.files?.[0])}/></button>
    <form className="auth-form" onSubmit={e => { e.preventDefault(); if (name.trim() && username.trim() && password.length >= 6) setRegistered(true); }}>
      <label>Твоё имя<input required value={name} onChange={e => setName(e.target.value)} placeholder="Например, Константин"/></label>
      <label>Имя пользователя<input required value={username} onChange={e => setUsername(e.target.value.replace(/\s/g, ""))} placeholder="@username"/></label>
      <label>Пароль<input required minLength={6} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Не менее 6 символов"/></label>
      <button className="primary-button" type="submit">Создать аккаунт <span>→</span></button>
    </form>
    <div className="auth-terms">Продолжая, ты создаёшь профиль Messenger Trio.</div>
  </div></main>;

  return <main className="app-shell">
    <aside className="sidebar">
      <header className="side-header"><div className="brand"><div className="brand-mark"><MessageCircle size={21}/></div><span>trio<span className="brand-dot">.</span></span></div><button className="icon-button" onClick={() => setProfileOpen(true)} aria-label="Настройки"><Settings size={19}/></button></header>
      <button className="profile-strip profile-button" onClick={() => setProfileOpen(true)}><Avatar person={me}/><div><b>{me.name}</b><small>{me.username} · в сети</small></div><MoreHorizontal size={20}/></button>
      <div className="section-heading"><span>Сообщения</span><button className="new-chat" onClick={() => setDirectoryOpen(true)}><Plus size={16}/> Найти людей</button></div>
      <label className="search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} onFocus={() => setDirectoryOpen(true)} placeholder="Поиск пользователей"/></label>
      {directoryOpen ? <div className="directory-panel"><div className="panel-title">Пользователи Trio <button onClick={() => setDirectoryOpen(false)}><X size={16}/></button></div>{results.map(person => <div className="directory-row" key={person.id}><Avatar person={person}/><div className="directory-person"><b>{person.name}</b><small>{person.username}</small></div><button className="add-button" onClick={() => addPerson(person)}>{chats.some(c => c.person.id === person.id) ? "Открыть" : "Добавить"}</button></div>)}{results.length === 0 && <p className="empty-note">Никого не нашли. Попробуй другое имя.</p>}<p className="directory-footnote">Демо-каталог для макета. Реальный поиск появится после подключения сервера.</p></div> :
      <div className="chat-list">{chats.map(chat => <button key={chat.person.id} className={`chat-row ${activeId === chat.person.id ? "selected" : ""}`} onClick={() => setActiveId(chat.person.id)}><Avatar person={chat.person}/><div className="chat-copy"><div className="chat-top"><b>{chat.nickname || chat.person.name}</b><time>{chat.messages[chat.messages.length - 1]?.time || ""}</time></div><div className="chat-bottom"><span>{chat.messages[chat.messages.length - 1]?.text || chat.person.username}</span></div></div></button>)}{chats.length === 0 && <div className="empty-chats"><MessageCircle size={25}/><b>Пока нет чатов</b><span>Найди пользователя, чтобы начать общение.</span><button className="new-chat" onClick={() => setDirectoryOpen(true)}>Найти людей</button></div>}</div>}
      <footer className="sidebar-footer"><div className="secure"><span className="secure-dot"/> Messenger Trio</div></footer>
    </aside>
    <section className="conversation">
      {active ? <>
        <header className="conversation-header"><Avatar person={active.person} className="small"/><div className="person"><b>{active.nickname || active.person.name}</b><small>{active.person.username} · {active.person.online ? "в сети" : "недавно"}</small></div><div className="header-actions"><button className="icon-button" title="Аудиозвонок"><Phone size={19}/></button><button className="icon-button" title="Видеозвонок"><Video size={20}/></button><button className="icon-button" title="Переименовать контакт" onClick={() => { setNicknameDraft(active.nickname || ""); setNicknameEdit(true); }}><MoreHorizontal size={21}/></button></div></header>
        {nicknameEdit && <div className="nickname-editor"><div><b>Имя только для тебя</b><small>У остальных пользователей останется «{active.person.name}».</small></div><input autoFocus value={nicknameDraft} onChange={e => setNicknameDraft(e.target.value)} placeholder={active.person.name}/><button onClick={saveNickname}>Сохранить</button><button className="cancel-nickname" onClick={() => setNicknameEdit(false)}>Отмена</button></div>}
        <div className="message-area">{active.messages.length === 0 ? <div className="empty-conversation"><Avatar person={active.person} className="large"/><b>{active.person.name}</b><span>Это начало вашего общения.</span></div> : active.messages.map(message => <div key={message.id} className={`message-line ${message.mine ? "outgoing" : ""}`}><div className="bubble">{message.text}<div className="message-meta"><time>{message.time}</time>{message.mine && <CheckCheck size={14}/>}</div></div></div>)}</div>
        <div className="composer-wrap"><div className="composer"><button className="compose-icon" title="Вложения"><Plus size={21}/></button><input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === "Enter") sendMessage(); }} placeholder="Написать сообщение…"/><button className="send-button" onClick={sendMessage} aria-label="Отправить"><Send size={18}/></button></div><div className="composer-hint"><span><AudioLines size={13}/> Голосовые сообщения — скоро</span><span>Enter — отправить</span></div></div>
      </> : <div className="welcome-panel"><div className="welcome-icon"><MessageCircle size={30}/></div><h2>Твоё пространство для общения</h2><p>Найди пользователя и начни новый диалог.</p><button className="primary-button" onClick={() => setDirectoryOpen(true)}>Найти пользователей</button></div>}
    </section>
    {profileOpen && <div className="modal-backdrop" onClick={() => setProfileOpen(false)}><div className="profile-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setProfileOpen(false)}><X size={18}/></button><Avatar person={me} className="large"/><h2>{me.name}</h2><p>{me.username}</p><div className="profile-info"><span>Имя профиля</span><b>{me.name}</b><span>Это имя видят другие пользователи</span></div><button className="primary-button" onClick={() => { setRegistered(false); setProfileOpen(false); }}>Выйти из демо-профиля</button></div></div>}
  </main>;
}
