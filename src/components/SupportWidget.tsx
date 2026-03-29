import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { MessageCircle, X, Send, User, ShieldAlert } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface SupportMessage {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number;
  isAdmin: boolean;
}

export const SupportWidget = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      try {
        const stored = localStorage.getItem("fan_site_support_msgs");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setMessages(parsed);
        }
      } catch(e) {}
      setTimeout(scrollToBottom, 50);
    }
  }, [isOpen]);

  // Sync polling every 2s when open
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      try {
        const stored = localStorage.getItem("fan_site_support_msgs");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length !== messages.length) {
            setMessages(parsed);
            setTimeout(scrollToBottom, 100);
          }
        }
      } catch (e) {}
    }, 2000);
    return () => clearInterval(interval);
  }, [isOpen, messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 50);
    }
  }, [messages, selectedUserId, isOpen]);

  if (!user) return null;

  const activeUserId = user.isAdmin ? selectedUserId : user.email;

  const activeMessages = messages.filter((m) => m.userId === activeUserId);

  const handleSend = () => {
    if (!inputValue.trim() || !activeUserId) return;
    
    // For admin, we need the user's name. We can get it from their last message.
    let targetUserName = user.name;
    if (user.isAdmin) {
       const userLastMsg = messages.find(m => m.userId === activeUserId && !m.isAdmin);
       targetUserName = userLastMsg ? userLastMsg.userName : "Usuário";
    }

    const newMsg: SupportMessage = {
      id: Date.now().toString(),
      userId: activeUserId,
      userName: targetUserName,
      text: inputValue.trim(),
      timestamp: Date.now(),
      isAdmin: user.isAdmin,
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    localStorage.setItem("fan_site_support_msgs", JSON.stringify(updated));
    setInputValue("");
  };

  const usersNeedSupport = Array.from(new Set(messages.map(m => m.userId)));

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className="bg-card border border-border rounded-2xl shadow-2xl w-80 md:w-96 mb-4 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
          <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2 font-display">
              <MessageCircle className="w-5 h-5" /> 
              {user.isAdmin && selectedUserId ? "Chat com Cliente" : "Suporte VIP"}
            </h3>
            <div className="flex items-center gap-2">
               {user.isAdmin && selectedUserId && (
                 <button onClick={() => setSelectedUserId(null)} className="text-xs mr-2 hover:underline font-semibold">Voltar</button>
               )}
               <button onClick={() => setIsOpen(false)} className="hover:opacity-70 transition-opacity">
                 <X className="w-5 h-5" />
               </button>
            </div>
          </div>
          
          {user.isAdmin && !selectedUserId ? (
            <div className="p-4 h-[350px] overflow-y-auto space-y-2">
              <p className="text-sm font-medium mb-4">Escolha um cliente para responder:</p>
              {usersNeedSupport.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8 border border-dashed border-border rounded-xl">Nenhum chamado aberto.</p>
              ) : (
                usersNeedSupport.map(uid => {
                  const uMsgs = messages.filter(m => m.userId === uid);
                  const lastMsg = uMsgs[uMsgs.length - 1];
                  const hasUnread = !lastMsg.isAdmin;
                  return (
                    <button 
                      key={uid} 
                      onClick={() => setSelectedUserId(uid)}
                      className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 transition-colors ${hasUnread ? 'bg-primary/10 border-primary/30' : 'bg-muted/30 border-border hover:bg-muted/50'}`}
                    >
                      <User className="w-8 h-8 p-1.5 bg-background rounded-full shrink-0 text-muted-foreground shadow-sm" />
                      <div className="flex-1 overflow-hidden">
                        <p className="font-semibold text-sm truncate">{uMsgs.find(m=>!m.isAdmin)?.userName || uid}</p>
                        <p className="text-xs text-muted-foreground truncate opacity-80">{lastMsg.isAdmin ? 'Você: ' : ''}{lastMsg.text}</p>
                      </div>
                      {hasUnread && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                    </button>
                  )
                })
              )}
            </div>
          ) : (
            <>
              <div className="flex-1 p-4 h-[350px] overflow-y-auto flex flex-col gap-3 bg-muted/30">
                {activeMessages.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-70">
                    <ShieldAlert className="w-10 h-10 mb-3 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground px-4">Como podemos te ajudar hoje?<br/> Envie sua dúvida e um administrador te responderá em breve.</p>
                  </div>
                ) : (
                  activeMessages.map((msg) => {
                    const isMine = msg.isAdmin === user.isAdmin;
                    return (
                      <div key={msg.id} className={`flex max-w-[85%] ${isMine ? 'justify-end self-end' : 'justify-start self-start'}`}>
                        <div className={`p-3 rounded-2xl text-sm ${isMine ? 'bg-primary text-primary-foreground rounded-br-sm shadow-md' : 'bg-background rounded-bl-sm border border-border shadow-sm'}`}>
                          <p className="mb-1">{msg.text}</p>
                          <span className="text-[10px] opacity-70 block text-right mt-1 font-medium">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-3 bg-background border-t border-border flex items-center gap-2">
                <Input 
                  value={inputValue} 
                  onChange={(e) => setInputValue(e.target.value)} 
                  placeholder="Digite sua mensagem..." 
                  className="rounded-full shadow-inner bg-muted/50"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                />
                <Button size="icon" onClick={handleSend} className="rounded-full shrink-0 shadow-md hover:scale-105 transition-transform active:scale-95">
                  <Send className="w-4 h-4 ml-0.5" />
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-14 w-14 bg-gradient-primary text-primary-foreground rounded-full shadow-2xl flex items-center justify-center hover:scale-105 transition-transform active:scale-95 border-b-4 border-foreground/10"
      >
         {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>
    </div>
  );
};
