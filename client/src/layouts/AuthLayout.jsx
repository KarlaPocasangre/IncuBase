import logo from "../assets/logo-tortugaSVG.svg";

function AuthLayout({ children }) {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[#003C33] px-4 py-8">
      {children}
    </main>
  );
}

export default AuthLayout;
