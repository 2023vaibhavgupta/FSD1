import React, { useRef, useState, useEffect } from "react";
import { io } from "socket.io-client";
import { FiMessageSquare, FiX } from "react-icons/fi";

// Connect to backend server
const socket = io("http://localhost:5000");

// Static Q&A mapping by topic
const qaData = {
  react: {
    questions: `Here are some random questions on React:
1. What is the virtual DOM in React?
2. What are React hooks? Name a few commonly used hooks.
3. What is the difference between a controlled and uncontrolled component?
4. How does the useEffect hook work?
5. What is prop drilling and how can it be avoided?`,
    answers: `Here are the answers to those questions:
1. The virtual DOM is a lightweight JavaScript representation of the real DOM. React uses it to optimize updates and render only what's necessary.
2. React hooks are functions that let you use state and other React features without writing a class. Common hooks are useState, useEffect, useContext, etc.
3. Controlled components are managed by React state, while uncontrolled components store their own state internally.
4. The useEffect hook lets you perform side effects in functional components, similar to lifecycle methods in classes.
5. Prop drilling is passing data through many levels of components. It can be avoided by using context, Redux, or other state management libraries.`
  },
  mongodb: {
    questions: `Here are some random questions on MongoDB:
1. What is MongoDB and how is it different from SQL databases?
2. What is a document in MongoDB?
3. How does indexing work in MongoDB?
4. What are replica sets in MongoDB?
5. How do you perform aggregation in MongoDB?`,
    answers: `Here are the answers to those questions:
1. MongoDB is a NoSQL database that stores data in JSON-like documents, unlike SQL databases which use tables and rows.
2. A document in MongoDB is a data record composed of field and value pairs, similar to a JSON object.
3. Indexing in MongoDB improves the speed of search operations by creating special data structures.
4. Replica sets are a group of MongoDB servers that maintain the same data, providing redundancy and high availability.
5. Aggregation in MongoDB is used to process data records and return computed results, often using the aggregation pipeline.`
  },
  "node.js": {
    questions: `Here are some random questions on Node.js:
1. What is Node.js and why is it used?
2. What is the event loop in Node.js?
3. What are streams in Node.js?
4. How does Node.js handle asynchronous operations?
5. What is npm and how is it used?`,
    answers: `Here are the answers to those questions:
1. Node.js is a JavaScript runtime built on Chrome's V8 engine, used for building scalable network applications.
2. The event loop in Node.js handles asynchronous callbacks, allowing non-blocking I/O.
3. Streams are objects that allow reading or writing data piece by piece, useful for handling large files.
4. Node.js handles asynchronous operations using callbacks, promises, and async/await.
5. npm is the Node package manager, used to install and manage libraries and dependencies.`
  },
  "express.js": {
    questions: `Here are some random questions on Express.js:
1. What is Express.js used for?
2. How do you define routes in Express.js?
3. What is middleware in Express.js?
4. How do you serve static files in Express.js?
5. How do you handle errors in Express.js?`,
    answers: `Here are the answers to those questions:
1. Express.js is a web application framework for Node.js, used to build web APIs and servers.
2. Routes in Express.js are defined using methods like app.get(), app.post(), etc., specifying the endpoint and handler function.
3. Middleware in Express.js are functions that execute during the request-response cycle, and can modify req/res objects or end the cycle.
4. You can serve static files using the express.static middleware.
5. Errors in Express.js are handled using error-handling middleware functions that have four arguments (err, req, res, next).`
  }
};

const topics = Object.keys(qaData);

function normalizeTopic(str) {
  str = str.toLowerCase();
  if (str.includes("react")) return "react";
  if (str.includes("mongodb")) return "mongodb";
  if (str.includes("node.js") || str.includes("nodejs") || str.match(/\bnode\b/)) return "node.js";
  if (str.includes("express.js") || str.includes("expressjs") || str.match(/\bexpress\b/)) return "express.js";
  return null;
}

export default function ChatBox() {
  const [show, setShow] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello there, how can I help you?" }
  ]);
  const [input, setInput] = useState("");
  const [lastTopic, setLastTopic] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
    }
  }, [messages, show]);

  function handleBotReply(userMsg) {
    if (/hello|hi|hey/gi.test(userMsg.trim())) {
      return "Hello there, how can I help you?";
    }

    const lowerMsg = userMsg.toLowerCase();
    const isQuestions = lowerMsg.includes("question");
    const isAnswers = lowerMsg.includes("answer");

    // Try to extract explicit topic
    let foundTopic = normalizeTopic(lowerMsg);

    // If user mentions "questions" or "answers" and a topic
    if ((isQuestions || isAnswers) && foundTopic) {
      setLastTopic(foundTopic);
      if (isQuestions) return qaData[foundTopic].questions;
      if (isAnswers) return qaData[foundTopic].answers;
    }

    // If user mentions "questions" or "answers" with a non-MERN topic
    if (isQuestions || isAnswers) {
      // Try to extract a word after "questions" or "answers"
      const match = lowerMsg.match(/(questions|answers)( on| for)?\s*([a-zA-Z0-9.\-]+)/i);
      if (match && match[3]) {
        const requested = match[3];
        if (!normalizeTopic(requested)) {
          return "Sorry, I can currently answer only about React, MongoDB, Node.js, or Express.js (the MERN stack).";
        }
      }
      // If only 'questions' or 'answers' but no topic, fallback to last topic if any
      if (lastTopic && qaData[lastTopic]) {
        if (isQuestions) return qaData[lastTopic].questions;
        if (isAnswers) return qaData[lastTopic].answers;
      }
      return "Sorry, I can currently answer only about React, MongoDB, Node.js, or Express.js (the MERN stack).";
    }

    return "Sorry, I didn't understand that. You can ask for questions or answers on React, MongoDB, Node.js, or Express.js!";
  }

  function sendMessage(e) {
    e.preventDefault();
    if (input.trim() === "") return;
    const userMsg = input.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInput("");

    setTimeout(() => {
      const botReply = handleBotReply(userMsg);
      setMessages((prev) => [...prev, { sender: "bot", text: botReply }]);
    }, 500);

    socket.emit("chat message", userMsg);
  }

  // --- Hover effect CSS for the Prep.ai icon ---
  const [isHovered, setIsHovered] = useState(false);

  if (!show) {
    return (
      <>
        <style>
          {`
            .prep-ai-fab {
              transition: box-shadow 0.2s, border 0.2s;
              box-shadow: 0 2px 8px rgba(0,0,0,0.12);
              border: 2.5px solid transparent;
            }
            .prep-ai-fab:hover, .prep-ai-fab:focus-visible {
              box-shadow:
                0 0 0 20px rgba(255,255,255,1),
                0 0 36px 12px #fff,
                0 2px 8px rgba(0,0,0,0.22);
              border: 2.5px solid #fff;
              outline: none;
            }
          `}
        </style>
        <button
          className="prep-ai-fab"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
          onClick={() => setShow(true)}
          style={{
            position: "fixed",
            bottom: 32,
            right: 32,
            zIndex: 1000,
            background: "#7c3aed",
            color: "#fff",
            border: "none",
            borderRadius: "50%",
            width: 64,
            height: 64,
            fontSize: 28,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            outline: "none"
          }}
          aria-label="Open chat"
          tabIndex={0}
        >
          <FiMessageSquare size={28} style={{ marginBottom: 4 }} />
          <span style={{ fontSize: 12, fontWeight: 500, marginTop: -2 }}>PREP.ai</span>
        </button>
      </>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: 32,
        right: 32,
        zIndex: 1000,
        width: 370,
        background: "#fff",
        borderRadius: 16,
        boxShadow: "0 6px 32px rgba(60,30,90,0.14)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        border: "1.5px solid #7c3aed"
      }}
    >
      <div style={{
        padding: "12px 20px 10px",
        background: "#7c3aed",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}>
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: 1 }}>PREP.ai</span>
        <FiX
          size={22}
          style={{ cursor: "pointer" }}
          onClick={() => setShow(false)}
          aria-label="Close chat"
        />
      </div>
      <div
        ref={messagesEndRef}
        style={{
          flex: 1,
          background: "#faf7ff",
          padding: "12px 8px",
          height: 320,
          minHeight: 120,
          maxHeight: 320,
          overflowY: "auto",
          fontSize: 15
        }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              margin: "6px 0",
              padding: "7px 13px",
              background: msg.sender === "bot" ? "#f3e8ff" : "#dbeafe",
              borderRadius: 8,
              maxWidth: "92%",
              alignSelf: msg.sender === "bot" ? "flex-start" : "flex-end",
              color: "#3b0764",
              whiteSpace: "pre-line"
            }}
          >
            <span style={{ fontWeight: 500, color: "#a21caf", marginRight: 6 }}>
              {msg.sender === "bot" ? "PREP.ai" : "You"}:
            </span>
            {msg.text}
          </div>
        ))}
      </div>
      <form
        onSubmit={sendMessage}
        style={{
          display: "flex",
          borderTop: "1px solid #ede9fe",
          background: "#f6f6ff"
        }}
      >
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: "12px 10px",
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 15
          }}
        />
        <button
          type="submit"
          style={{
            padding: "0 22px",
            background: "#7c3aed",
            color: "#fff",
            border: "none",
            borderRadius: 0,
            fontWeight: 600,
            fontSize: 15,
            cursor: "pointer"
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}