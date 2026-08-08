import { FormularioPin } from "./formulario-pin";

/**
 * Alta de dispositivo (tech-spec.md, Decisión 2). El token se valida al
 * enviar el formulario, no aquí: mostrar la página no consume la
 * invitación, así que refrescarla o abrirla dos veces no la invalida por
 * accidente.
 */
export default async function ActivarInvitacionPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Bienvenido</h1>
        <p className="text-sm text-neutral-500">
          Elige un PIN para entrar desde este celular.
        </p>
      </div>
      <FormularioPin token={token} />
    </main>
  );
}
