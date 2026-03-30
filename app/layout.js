import "./globals.css";
import Providers from "./providers"; // <-- Add this import

export const metadata = {
  title: "AI Email Assistant",
  description: "Smart inbox coordinator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {" "}
          {/* <-- Wrap children here */}
          {children}
        </Providers>
      </body>
    </html>
  );
}
