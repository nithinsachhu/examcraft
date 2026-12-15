# ExamCraft — Question Paper Maker Pro

A mobile-first, responsive web application designed for teachers to create, preview, paginate, save, and print formatted **A4 Question Papers** in English, Malayalam, and other languages.

## Features
- **Mobile-First & Desktop Split View:** Seamless switching between *Edit Questions* and *Live Preview* tabs on mobile devices, and side-by-side editing on desktop.
- **Automatic Multi-Page A4 Pagination:** Automatically flows overflow questions and prevents orphan section headers across multiple A4 sheets with running headers, page numbering (`Page X of Y`), and `"Created by ExamCraft"` watermark.
- **Rich Question Builder:** Add sections, custom marks (auto-summed), MCQ options (`A, B, C, D`), and resizable diagrams/images (`Small`, `Medium`, `Large`).
- **Authentication & Personalization:** Splash screen, Google Sign-In SSO account picker, skip/guest mode, saved paper history, teacher profile defaults, and 5 customizable UI/paper skins.
- **Zero-Dependency Static Architecture:** Built with pure HTML5, CSS3, and Vanilla JavaScript—ready for GitHub Pages, Netlify, Vercel, or local offline use.

## Folder Structure
```text
examcraft-repo/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── .gitignore
└── README.md
```

## Quick Start
1. Clone or extract this repository.
2. Open `index.html` directly in any modern browser, or serve locally:
   ```bash
   npx serve .
   ```
