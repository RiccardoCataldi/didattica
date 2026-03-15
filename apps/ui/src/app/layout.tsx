import type { Metadata } from "next";
import localFont from "next/font/local";
import "./styles/globals.css";
import { AuthProvider } from "@/provider/AuthProvider";
import ClientLayout from "@/components/ClientLayout";
import { ConfigProvider } from "@/config";
import ThemeRegistry from "@/theme/ThemeRegistry";

//Define the local fonts
const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

//Define the metadata of the page
export const metadata: Metadata = {
  title: "Didattica - Intelligent Learning with AI",
  description: "AI-powered learning platform that generates personalized flashcards and multiple-choice questions to enhance your educational journey",
  keywords: ["AI flashcards", "intelligent quizzes", "adaptive learning", "personalized exercises", "effective study", "e-learning"],
  authors: [{ name: "Riccardo Cataldi" }],
  creator: "Riccardo Cataldi",
  publisher: "Didattica",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://didattica-app.com",
    title: "Didattica - Revolutionize Your Study Method with AI",
    description: "AI-generated intelligent study tools for personalized and effective learning",
    siteName: "Didattica",
    //No images included
  },
  applicationName: "Didattica",
  category: "education",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

//Root layout (Server Component)
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  //Configures public environment variables
  const publicRuntimeEnv = {
    DIDATTICA_API: process.env.NEXT_PUBLIC_DIDATTICA_API || 'https://didattica-api.onrender.com/api',
    //Add here other ambient variables that could serve you
  };

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeRegistry>
          <ConfigProvider publicRuntimeEnv={publicRuntimeEnv}>
            <AuthProvider>
              <ClientLayout>{children}</ClientLayout>
            </AuthProvider>
          </ConfigProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
