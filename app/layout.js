import './globals.css';

export const metadata = {
  title: 'WhatsApp Chat Viewer',
  description: 'View and analyze your WhatsApp chat history',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}