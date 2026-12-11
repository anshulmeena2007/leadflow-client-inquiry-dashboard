import './globals.css';

export const metadata = {
  title: 'LeadFlow | Lead Capture & Client Inquiry Management Dashboard',
  description:
    'Modern SaaS CRM dashboard for capturing, tracking, qualifying, and converting client inquiries.',
  icons: {
    icon: '/logo.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans bg-slate-50 text-slate-900 antialiased selection:bg-indigo-100 selection:text-indigo-900">
        {children}
      </body>
    </html>
  );
}
