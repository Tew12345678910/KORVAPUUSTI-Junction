
  # Design Part-145 Audit UI

A modern aviation audit management system built with Next.js, Tailwind CSS, shadcn/ui, and Supabase.

🚀 **Now migrated to Next.js with full Supabase authentication and database integration!**

⚡ **Uses pnpm for fast, efficient package management**

🎨 **Built with shadcn/ui components**

## ✨ Features

- 🔐 **Supabase Authentication** - Secure email/password authentication
- 📊 **Audit Management** - Create and manage aviation audits
- 👥 **Role-Based Access** - Separate interfaces for auditors and organizations
- 🎨 **Modern UI** - Built with Tailwind CSS and Radix UI components
- 🔒 **Row Level Security** - Database-level security policies
- ⚡ **Next.js 15** - Latest App Router with server components
- 📱 **Responsive Design** - Works on all devices

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Set up Supabase

Create a `.env.local` file with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Initialize Database

Option A: Use the setup page
```bash
pnpm dev
# Visit http://localhost:3000/setup
```

Option B: Supabase Dashboard
- Go to SQL Editor in Supabase Dashboard
- Copy and run contents of `supabase-schema.sql`

### 4. Start Developing
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

## 📖 Documentation

- **[README.md](./README.md)** - This file
- **[supabase-schema.sql](./supabase-schema.sql)** - Database schema

## 🏗️ Tech Stack

- **Package Manager:** pnpm
- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui + Radix UI
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Language:** TypeScript

## 📁 Project Structure

```
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   ├── audits/            # Audits page
│   ├── test-bench/        # Test bench page
│   ├── regulations/       # Regulations page
│   ├── help/              # Help page
│   ├── setup/             # Database setup page
│   └── api/               # API routes
├── components/            # React components
│   └── ui/               # shadcn/ui components
├── lib/                  # Utilities and libraries
│   ├── auth/            # Auth provider
│   ├── supabase/        # Supabase clients
│   ├── utils.ts         # Utility functions
│   └── database.types.ts # Database types
├── public/              # Static assets
├── supabase-schema.sql  # Database schema
└── .env.local          # Environment variables
```

## 🔑 Environment Variables

Required in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## 📝 Scripts

```bash
pnpm dev         # Start development server
pnpm build       # Build for production
pnpm start       # Start production server
pnpm lint        # Run ESLint
```

## 🎯 User Roles

### Auditor
- Access to audit creation and management
- Compliance checking tools
- Audit reporting features

### Organisation
- Test bench for MOE compliance
- Self-assessment tools
- Documentation review

## 🔒 Security

- Row Level Security (RLS) enabled on all tables
- Email verification for new accounts
- Secure cookie-based sessions
- HTTPS required in production

## 🚢 Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in project settings
4. Deploy!

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/yourrepo)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is based on the original Figma design available at:
https://www.figma.com/design/zgJxf8AV2f4IIfBN3P32wz/Design-Part-145-Audit-UI

## 🆘 Support

- Check [QUICKSTART.md](./QUICKSTART.md) for common setup issues
- Review [MIGRATION.md](./MIGRATION.md) for detailed documentation
- Visit [Next.js Docs](https://nextjs.org/docs)
- Visit [Supabase Docs](https://supabase.com/docs)
  