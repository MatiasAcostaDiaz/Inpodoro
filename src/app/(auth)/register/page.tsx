import { RegisterForm } from "@/components/auth/register-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crear Cuenta | Inpodoro",
  description: "Creá tu cuenta en Inpodoro y empezá a ser más productivo hoy",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
