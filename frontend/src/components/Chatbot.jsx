import { useState, useRef, useEffect } from 'react';
import { FiSend, FiX, FiMessageCircle } from 'react-icons/fi';
import { sendChatMessage } from '../services/api';

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            type: 'bot',
            text: "Welcome to SmartDine AI! 🍽️ I'm your AI dining assistant. How can I help you today?",
            suggestions: ['View Menu', 'Make Reservation', 'Get Recommendations', "Today's Specials"],
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEnd = useRef(null);

    useEffect(() => {
        messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (text) => {
        if (!text.trim()) return;

        const userMsg = { type: 'user', text: text.trim() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await sendChatMessage(text.trim());
            const botMsg = {
                type: 'bot',
                text: response.data.text,
                suggestions: response.data.suggestions || [],
                action: response.data.action,
                data: response.data.data,
            };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            // Fallback for when backend is not available
            const botMsg = {
                type: 'bot',
                text: "I'm having trouble connecting right now. Please try browsing our menu or making a reservation directly!",
                suggestions: ['View Menu', 'Make Reservation'],
            };
            setMessages(prev => [...prev, botMsg]);
        }
        setLoading(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        sendMessage(input);
    };

    return (
        <>
            <button
                className="chatbot-toggle"
                onClick={() => setIsOpen(!isOpen)}
                id="chatbot-toggle"
                title="AI Assistant"
            >
                {isOpen ? <FiX /> : <FiMessageCircle />}
            </button>

            <div className={`chatbot-window ${isOpen ? 'open' : ''}`} id="chatbot-window">
                <div className="chatbot-header">
                    <div className="chatbot-avatar">🤖</div>
                    <div className="chatbot-info">
                        <h4>SmartDine AI Assistant</h4>
                        <span>Online — Ready to help</span>
                    </div>
                </div>

                <div className="chatbot-messages">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`chat-message ${msg.type}`}>
                            <div className="chat-message-avatar">
                                {msg.type === 'bot' ? '🤖' : '👤'}
                            </div>
                            <div>
                                <div className="chat-bubble">{msg.text}</div>
                                {msg.suggestions && msg.suggestions.length > 0 && (
                                    <div className="chat-suggestions">
                                        {msg.suggestions.map((s, i) => (
                                            <button
                                                key={i}
                                                className="chat-suggestion-btn"
                                                onClick={() => sendMessage(s)}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="chat-message bot">
                            <div className="chat-message-avatar">🤖</div>
                            <div className="chat-bubble" style={{ opacity: 0.6 }}>
                                Thinking<span className="typing-dots">...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEnd} />
                </div>

                <form className="chatbot-input" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything..."
                        id="chatbot-input-field"
                    />
                    <button type="submit" className="chatbot-send-btn" disabled={loading}>
                        <FiSend />
                    </button>
                </form>
            </div>
        </>
    );
}
