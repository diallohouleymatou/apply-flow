# ApplyFlow 🚀

**Intelligent Job Application Automation** with a "Swiss Minimalist" design.  
ApplyFlow helps you generate professional, tailored cover letters in seconds using Google Gemini AI and sends them directly with your CV attached.

![Status](https://img.shields.io/badge/Status-Prototype-blue)
![Stack](https://img.shields.io/badge/Stack-Nuxt3_Supabase_Gemini-green)

## ✨ Features

*   **AI-Powered Writing**: Generates professional, value-driven cover letters using **Gemini 1.5 Pro / 2.5**.
*   **Smart Context**: Combines your **Profile** (Bio, Skills) with the **Job Description** to create unique content.
*   **One-Click Sending**: integrated SMTP (Gmail/Nodemailer) to send the application with your CV attached.
*   **CV Management**: Secure PDF storage via **Supabase Storage**.
*   **Clean Pro UI**: A distraction-free, split-screen interface optimized for productivity.
*   **Data Persistence**: Profiles saved to Supabase Database (with local fallback).

## 🛠️ Tech Stack

*   **Framework**: [Nuxt 3](https://nuxt.com/) (Vue 3 + Nitro)
*   **Styling**: [Nuxt UI](https://ui.nuxt.com/) (Tailwind CSS)
*   **State**: [Pinia](https://pinia.vuejs.org/)
*   **Backend**: Supabase (Auth, DB, Storage)
*   **AI Engine**: Google Gemini API (`gemini-2.5-flash` / `gemini-pro`)
*   **Email**: Nodemailer (SMTP)

## 🚀 Getting Started

### Prerequisites

*   Node.js 18+
*   Supabase Project
*   Google AI Studio Key

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/apply-flow.git
    cd apply-flow
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Copy `.env.example` to `.env` and fill in your credentials:
    ```bash
    cp .env.example .env
    ```
    *   `SUPABASE_URL` / `SUPABASE_KEY`
    *   `GEMINI_API_KEY`
    *   `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS`

4.  **Database Setup (Supabase)**:
    Run the following SQL in your Supabase SQL Editor to create the `profiles` table:
    ```sql
    CREATE TABLE profiles (
      id UUID REFERENCES auth.users(id) PRIMARY KEY,
      full_name TEXT, title TEXT, bio TEXT,
      github_url TEXT, portfolio_url TEXT, cv_storage_path TEXT,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
    );
    ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
    -- Add policies for SELECT, INSERT, UPDATE for auth.uid() = id
    ```
    *Create a Storage Bucket named `cv_documents` and set it to Public or add proper RLS policies.*

5.  **Run Development Server**:
    ```bash
    npm run dev
    ```

## 🔒 Security Note

This project is a prototype. 
*   **SMTP**: Uses direct SMTP credentials. For production, consider using an Email API (Resend, SendGrid) or OAuth2 for Gmail.
*   **Auth**: Currently supports Email/Password and a "Dev Bypass" mode for testing.

## 📄 License

[MIT](LICENSE)