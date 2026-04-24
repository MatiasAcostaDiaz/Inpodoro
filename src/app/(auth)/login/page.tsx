import { LoginForm } from "@/components/auth/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iniciar Sesión | Inpodoro",
  description: "Iniciá sesión en tu cuenta de Inpodoro para continuar siendo productivo",
};

export default function LoginPage() {
  return <LoginForm />;
}
