# 🔐 EmojiVault · Secure Messenger

> Encrypt your messages into emoji sequences using AES-CTR + PBKDF2 encryption, entirely client-side. No servers, no tracking, no compromises.

[![Live Demo](https://img.shields.io/badge/Live_Demo-EmojiVault-6366F1?style=for-the-badge&logo=github)](https://soim110.github.io/EmojiVault/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)]()
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)]()
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)]()

## 🌐 Live Application
You can use the app right now in your browser without downloading anything:
👉 **[https://soim110.github.io/EmojiVault/](https://soim110.github.io/EmojiVault/)**

## 📖 About The Project

**EmojiVault** is a lightweight, zero-knowledge, secure messaging tool. It takes your plain text, encrypts it using military-grade AES encryption, and converts the resulting ciphertext into a sequence of emojis. 

Because it uses the browser's native **Web Crypto API**, your secret key and your messages **never leave your device**. There are no backend servers, no databases, and absolutely no tracking. 

## ✨ Features

- **🔒 Military-Grade Encryption:** Uses `AES-CTR` (256-bit) with `PBKDF2` key derivation (100,000 iterations, SHA-256).
- **🎭 Emoji Encoding:** Converts encrypted bytes into a vast library of emojis for easy sharing over any platform (WhatsApp, Discord, iMessage, etc.).
- **📱 3-Page Clean UI:** A smooth, mobile-first experience split into **Login**, **Encrypt**, and **Decrypt** pages.
- **👁️ 100% Client-Side:** Everything runs in your browser. Your data is never transmitted to a server.
- **🚫 Password Manager Blocker:** The login input is specially configured to prevent browsers (like Chrome) from annoying you with "Save Password?" prompts.
- **🛡️ Zero Dependencies:** Built entirely with vanilla HTML, CSS, and JavaScript. No React, no jQuery, no build steps.

## 🚀 How to Use

1. **Unlock:** Go to the live link and enter a **Secret Key**. (Remember this key! If you lose it, your messages cannot be recovered).
2. **Encrypt:** Type your secret message. Click "Encrypt to Emojis". Copy the emoji output.
3. **Share:** Send the emojis to your friend via any messaging app.
4. **Decrypt:** Your friend opens EmojiVault, enters the *same* Secret Key, pastes the emojis into the Decrypt tab, and clicks Decrypt.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (Custom properties & Flexbox), Vanilla JavaScript (ES6+)
- **Cryptography:** `window.crypto.subtle` (Web Crypto API)
- **Icons:** Font Awesome 6
- **Fonts:** Google Fonts (Inter)

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! 
Feel free to check the [issues page](https://github.com/soim110/EmojiVault/issues).

## 📝 License

This project is licensed under the **MIT License**. See the `LICENSE` file for more details.

---
*Built with ❤️ by [soim110](https://github.com/soim110)*
