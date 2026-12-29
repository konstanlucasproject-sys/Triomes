import { useMemo, useState } from "react";
import { Archive, AudioLines, Check, CheckCheck, CircleUserRound, FilePlus2, Image, MessageCircle, Mic, MoreHorizontal, Phone, Plus, Search, Send, Settings, Smile, Video } from "lucide-react";

type Message = { id: number; text: string; mine: boolean; time: string };
type Chat = { id: number; name: string; initials: string; color: string; preview: string; time: string; unread?: number; online?: boolean; messages: Message[] };

const initialChats: Chat[] = [
  { id: 1, name: "Александр", initials: "А", color: "lavender", preview: "Увидимся сегодня?", time: "12:42", unread: 2, online: true, messages: [
    { id: 1, text: "Привет! Как твои дела?", mine: false, time: "12:38" },
    { id: 2, text: "Всё отлично, спасибо 😊", mine: true, time: "12:40" },
    { id: 3, text: "Увидимся сегодня?", mine: false, time: "12:42" }
  ]},
  { id: 2, name: "Команда Trio", initials: "T", color: "mint", preview: "Мария: Отличная идея!", time: "11:20", messages: [
    { id: 1, text: "Добро пожаловать в командный чат!", mine: false, time: "11:18" },
    { id: 2, text: "Мария: Отличная идея!", mine: false, time: "11:20" }
  ]},
  { id: 3, name: "Мария", initials: "М", color: "peach", preview: "Отправила фотографии", time: "Вчера", messages: [
    { id: 1, text: "Отправила фотографии", mine: false, time: "Вчера" }
  ]},
  { id: 4, name: "Даниил", initials: "Д", color: "blue", preview: "Спасибо большое!", time: "Пн", messages: [
    { id: 1, text: "Спасибо большое!", mine: false, time: "Пн" }
  ]}
];

export default function App() {
  const [chats, setChats] = useState(initialChats);
  const [activeId, setActiveId] = useState(1);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const active = chats.find(c => c.id === activeId) ?? chats[0];
  const visible = useMemo(() => chats.filter(c => c.name.toLowerCase().includes(search.toLowerCase())), [chats, search]);

  function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    setChats(current => current.map(c => c.id === activeId ? {
      ...c, preview: text, time: "сейчас",
      messages: [...c.messages, { id: Date.now(), text, mine: true, time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) }]
    } : c));
    setDraft("");
  }

  return <main className="app-shell">
    <aside className="sidebar">
      <header className="side-header">
        <div className="brand"><div className="brand-mark"><MessageCircle size={21}/></div><span>trio<span className="brand-dot">.</span></span></div>
        <button className="icon-button" aria-label="Настройки"><Settings size={19}/></button>
      </header>
      <div className="profile-strip"><div className="avatar me">K<span className="online-dot"/></div><div><b>Мой профиль</b><small>В сети</small></div><button className="icon-button"><MoreHorizontal size={20}/></button></div>
      <div className="section-heading"><span>Сообщения</span><button className="new-chat"><Plus size={16}/> Новый чат</button></div>
      <label className="search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск чатов"/></label>
      <div className="chat-list">{visible.map(chat => <button key={chat.id} className={`chat-row ${activeId === chat.id ? "selected" : ""}`} onClick={() => setActiveId(chat.id)}>
        <div className={`avatar ${chat.color}`}>{chat.initials}{chat.online && <span className="online-dot"/>}</div>
        <div className="chat-copy"><div className="chat-top"><b>{chat.name}</b><time>{chat.time}</time></div><div className="chat-bottom"><span>{chat.preview}</span>{chat.unread && <i>{chat.unread}</i>}</div></div>
      </button>)}</div>
      <footer className="sidebar-footer"><div className="secure"><span className="secure-dot"/> Ваши разговоры — ваше пространство</div><button className="icon-button"><Archive size={18}/></button></footer>
    </aside>
    <section className="conversation">
      <header className="conversation-header"><div className={`avatar small ${active.color}`}>{active.initials}{active.online && <span className="online-dot"/>}</div><div className="person"><b>{active.name}</b><small>{active.online ? "в сети" : "был(а) недавно"}</small></div><div className="header-actions"><button className="icon-button" title="Аудиозвонок"><Phone size={19}/></button><button className="icon-button" title="Видеозвонок"><Video size={20}/></button><button className="icon-button"><Search size={19}/></button><button className="icon-button"><MoreHorizontal size={21}/></button></div></header>
      <div className="message-area"><div className="date-pill">Сегодня</div>{active.messages.map(message => <div key={message.id} className={`message-line ${message.mine ? "outgoing" : ""}`}><div className="bubble">{message.text}<div className="message-meta"><time>{message.time}</time>{message.mine && <CheckCheck size={14}/>}</div></div></div>)}</div>
      <div className="composer-wrap"><div className="composer"><button className="compose-icon" title="Вложения"><Plus size={21}/></button><input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === "Enter") sendMessage(); }} placeholder="Написать сообщение…"/><button className="compose-icon" title="Эмодзи"><Smile size={20}/></button><button className="compose-icon" title="Фото"><Image size={19}/></button><button className="compose-icon" title="Файл"><FilePlus2 size={19}/></button><button className="send-button" onClick={sendMessage} aria-label="Отправить"><Send size={18}/></button></div><div className="composer-hint"><span><Mic size={13}/> Голосовые сообщения</span><span>Enter — отправить</span></div></div>
    </section>
    <div className="mobile-note"><AudioLines size={16}/> Messenger Trio · демо-интерфейс</div>
  </main>;
}