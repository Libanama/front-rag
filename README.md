# 🧠 Assistant de connaissances (RAG)
 
> 🇫🇷 **Collègue francophone ?** La version française est [juste ici](#-français) 👇
 
**🇬🇧 English** · [🇫🇷 Français](#-français)
 
A collaborative full-stack knowledge assistant: a company uploads its own
documents, and the app answers questions **based on those documents, citing**
its sources**. Built with a RAG architecture (Retrieval-Augmented Generation).
 
> First team project, built remotely with a colleague to practice real-world
> collaboration (Git workflow, code review, API contract).
 
## ✨ Features
- 🔐 Authentication (login, show/hide password, forgot password)
- 📄 Document upload with processing status
- 💬 Chat interface with **sourced answers**
- 📱 Fully responsive (desktop & mobile)
## 🛠️ Tech stack
**Front:** React · TypeScript · Vite · React Router
**Back:** Node.js · Express · PostgreSQL · pgvector · LLM API
 
## 🚀 Getting started (front)
```bash
git clone https://github.com/Libanama/front-rag.git
cd front-rag
npm install
npm run dev
```
Then open the address shown (usually http://localhost:5173).
 
## 📁 Structure
```
src/
├── pages/        # Login, Documents, Chat
├── components/   # reusable UI
├── services/     # API calls
└── mocks/        # sample data (used until the back is connected)
```
 
## 📌 Status
Front-end complete with mock data. API integration with the back in progress.
 
## 👥 Authors
Front-end: Libana · Back-end: Manuel
 
---
 
## 🇫🇷 Français
 
[🇬🇧 English](#-assistant-de-connaissances-rag) · **🇫🇷 Français**
 
Un assistant de connaissances full-stack, développé à deux : une entreprise
dépose ses propres documents, et l'application répond aux questions **en se
basant sur ces documents et en citant ses sources**. Architecture RAG
(génération augmentée par la recherche).
 
> Premier projet en équipe, réalisé à distance avec un collègue pour
> s'exercer à la vraie collaboration (workflow Git, revue de code, contrat d'API).
 
## ✨ Fonctionnalités
- 🔐 Authentification (connexion, afficher/masquer le mot de passe, mot de passe oublié)
- 📄 Import de documents avec statut de traitement
- 💬 Interface de chat avec **réponses sourcées**
- 📱 Entièrement responsive (bureau & mobile)
## 🛠️ Technologies
**Front :** React · TypeScript · Vite · React Router
**Back :** Node.js · Express · PostgreSQL · pgvector · API d'un LLM
 
## 🚀 Démarrage (front)
```bash
git clone https://github.com/Libanama/front-rag.git
cd front-rag
npm install
npm run dev
```
Puis ouvre l'adresse affichée (en général http://localhost:5173).
 
## 📁 Structure
```
src/
├── pages/        # Login, Documents, Chat
├── components/   # composants réutilisables
├── services/     # appels API
└── mocks/        # données simulées (en attendant le back)
```
 
## 📌 État du projet
Front-end terminé avec données simulées. Intégration de l'API back en cours.
 
## 👥 Auteurs
Front-end : Libana · Back-end : Manuel