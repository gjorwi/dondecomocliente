import Link from "next/link";
import {
  ArrowRight,
  Gift,
  LifeBuoy,
  Mail,
  QrCode,
  Star,
  UserRound,
} from "lucide-react";

export const metadata = {
  title: "Soporte · comidasTop",
  description: "Ayuda y contacto para usuarios de comidasTop.",
};

const topics = [
  {
    icon: QrCode,
    title: "Validar visita y puntuar",
    text: "Escanea el QR del local o ingresa el código de entrega que te enviaron. Cada visita válida habilita 2 votos durante 24 horas.",
    href: "/escanear",
    action: "Abrir escáner",
  },
  {
    icon: Star,
    title: "Puntos, logros y rankings",
    text: "Gana puntos por bienvenida, puntuaciones y logros. Consulta tus puntos y tu historial en Recompensas.",
    href: "/recompensas",
    action: "Ver recompensas",
  },
  {
    icon: Gift,
    title: "Cupones",
    text: "Canjea tus puntos por cupones disponibles en negocios de Coro. Revisa las condiciones, vigencia y stock antes de adquirirlos.",
    href: "/cupones",
    action: "Ver cupones",
  },
  {
    icon: UserRound,
    title: "Tu cuenta y favoritos",
    text: "Tus favoritos y puntuaciones quedan asociados a tu cuenta. Puedes revisar tu actividad desde tu perfil.",
    href: "/perfil",
    action: "Ir a mi perfil",
  },
];

const faqs = [
  {
    question: "¿Por qué debo dejar un comentario si puntúo con 1 o 2 estrellas?",
    answer:
      "Las puntuaciones bajas requieren una explicación para que el negocio sepa qué debe corregir. El comentario es una sugerencia privada que se comparte con el negocio y la administración; no se publica como reseña.",
  },
  {
    question: "¿Cuántas veces puedo puntuar un plato?",
    answer:
      "Puedes puntuar cada plato una vez al mes y cambiar tu puntuación una sola vez durante ese mes. En otro mes puedes volver a valorarlo.",
  },
  {
    question: "¿Cómo funcionan los códigos de entrega?",
    answer:
      "Si el negocio ofrece delivery, puede generar un código por pedido. Abre el enlace que te enviaron o escríbelo en la pantalla de escaneo para validar tu visita sin compartir tu ubicación.",
  },
  {
    question: "¿Cómo reporto un negocio con datos incorrectos?",
    answer:
      "Escríbenos a soporte@comidastop.app indicando el nombre del negocio y el dato que deseas reportar. Revisaremos la información con el establecimiento.",
  },
  {
    question: "¿Cómo elimino mi cuenta o mis datos?",
    answer:
      "Escríbenos a soporte@comidastop.app desde el correo asociado a tu cuenta y solicita la eliminación. También puedes consultar la Política de Privacidad para conocer tus derechos.",
  },
];

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
        Ayuda
      </p>
      <h1 className="mt-2 font-display text-[38px] leading-none tracking-[-0.045em] text-ink">
        Soporte
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        ¿Tienes dudas sobre tu cuenta, tus puntos, tus cupones o una visita?
        Revisa las respuestas frecuentes o contáctanos.
      </p>

      <section className="mt-5 flex flex-col gap-4 rounded-[28px] bg-accent p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <LifeBuoy className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-2xl tracking-[-0.03em]">
              Contacto de soporte
            </h2>
            <p className="mt-1 max-w-md text-sm leading-6 text-white/80">
              Escríbenos con el correo de tu cuenta y una descripción clara del
              problema. Te responderemos por correo.
            </p>
          </div>
        </div>
        <a
          href="mailto:soporte@comidastop.app?subject=Ayuda%20con%20mi%20cuenta%20en%20comidasTop"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-accent transition hover:bg-cream"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          soporte@comidastop.app
        </a>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-2xl tracking-[-0.03em] text-ink">
          Guías rápidas
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {topics.map(({ icon: Icon, title, text, href, action }) => (
            <article
              key={title}
              className="flex flex-col rounded-[24px] bg-white p-4 shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-tint text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-ink">{title}</h3>
              <p className="mt-1 flex-1 text-xs leading-5 text-muted">{text}</p>
              <Link
                href={href}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
              >
                {action}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-2xl tracking-[-0.03em] text-ink">
          Preguntas frecuentes
        </h2>
        <div className="mt-3 space-y-3">
          {faqs.map((item) => (
            <details
              key={item.question}
              className="group rounded-[22px] bg-white p-4 shadow-sm"
            >
              <summary className="cursor-pointer list-none text-sm font-semibold text-ink marker:hidden">
                {item.question}
              </summary>
              <p className="mt-2 text-xs leading-6 text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-6 rounded-[24px] bg-soft p-4 text-xs leading-5 text-muted">
        También puedes consultar nuestros{" "}
        <Link href="/terminos" className="font-semibold text-accent underline">
          Términos y Condiciones
        </Link>{" "}
        y nuestra{" "}
        <Link href="/privacidad" className="font-semibold text-accent underline">
          Política de Privacidad
        </Link>
        .
      </div>
    </div>
  );
}
