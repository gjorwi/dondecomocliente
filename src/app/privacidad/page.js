import { CONTACT_EMAIL, LegalPage } from "@/components/legal-page";

export const metadata = {
  title: "Política de Privacidad · comidasTop",
  description: "Cómo comidasTop trata los datos personales, la ubicación y las fotografías.",
};

const sections = [
  {
    title: "1. Responsable y alcance",
    paragraphs: [
      `El responsable del tratamiento de los datos personales es comidasTop, plataforma de directorio de comida en Coro, Estado Falcón, Venezuela. Puedes contactarnos en ${CONTACT_EMAIL}.`,
      "Esta política aplica a visitantes, clientes, negocios y administradores que usan la plataforma. Explica qué datos tratamos, para qué, cómo los protegemos y qué derechos tienes.",
    ],
  },
  {
    title: "2. Marco legal y bases del tratamiento",
    paragraphs: [
      "Tratamos los datos conforme a los derechos a la privacidad, al honor y a la protección de datos previstos en la Constitución de la República Bolivariana de Venezuela, y a las normas aplicables sobre mensajes de datos, firmas electrónicas y delitos informáticos.",
      "La base principal es tu consentimiento al usar la plataforma, registrarte, autorizar la ubicación o enviar formularios. También podemos tratar datos para ejecutar la relación con el negocio, cumplir obligaciones legales, prevenir fraudes y mejorar el servicio.",
    ],
  },
  {
    title: "3. Datos que tratamos",
    paragraphs: [
      "Visitantes: dirección IP, identificador técnico del dispositivo, preferencias y favoritos guardados en el navegador, y ubicación solo si la autorizas. Los favoritos se guardan en tu dispositivo y puedes borrarlos desde el navegador.",
      "Clientes: nombre, correo electrónico y foto de perfil recibidos del proveedor de inicio de sesión; favoritos; puntuaciones y sugerencias; puntos y logros; visitas, identificador del dispositivo y ubicación usada para validar la visita; cupones adquiridos y su estado; fechas de creación y último acceso.",
      "Negocios: nombre del responsable, cédula, correo, teléfono y número de contacto; datos del negocio como nombre, categorías, descripción, horarios, dirección, municipio, parroquia, sector, ubicación, delivery, precios y fotografías; fecha y versión de aceptación de los términos; datos de acceso y actividad del panel.",
      "Administradores: nombre, correo, credenciales de acceso y registros de las acciones necesarias para operar la plataforma.",
    ],
  },
  {
    title: "4. Para qué usamos los datos",
    paragraphs: [
      "Crear y administrar cuentas; revisar y aprobar solicitudes de negocios; publicar fichas y menús; permitir favoritos, puntuaciones, sugerencias, rankings, puntos, logros y cupones; validar visitas y prevenir fraudes.",
      "Atender consultas, reclamos y solicitudes de soporte; verificar solicitudes de recuperación de contraseña; enviar comunicaciones relacionadas con la cuenta, la verificación del negocio o cambios importantes; generar estadísticas internas, mejorar la plataforma y proteger la seguridad del servicio.",
      "Cumplir obligaciones legales y atender requerimientos de autoridades competentes.",
    ],
  },
  {
    title: "5. Ubicación y validación de visitas",
    paragraphs: [
      "La ubicación se usa solo cuando la autorizas en el navegador. En el escaneo de un local guardamos las coordenadas del punto validado, la distancia aproximada y un identificador del dispositivo para habilitar los votos durante 24 horas.",
      "En negocios solo delivery, la validación puede hacerse con un código de entrega. La dirección exacta de la base no se muestra públicamente.",
      "No usamos la ubicación para publicidad ni la compartimos con terceros ajenos a la operación del servicio.",
    ],
  },
  {
    title: "6. Cookies y almacenamiento local",
    paragraphs: [
      "Usamos almacenamiento técnico necesario para mantener la sesión de clientes, negocios y administración, y para guardar favoritos y preferencias en el navegador. No usamos cookies de publicidad ni de rastreo de terceros.",
      "Puedes borrar el almacenamiento local desde la configuración de tu navegador. Si lo haces, podrías perder favoritos o tener que iniciar sesión de nuevo.",
    ],
  },
  {
    title: "7. Con quién compartimos la información",
    paragraphs: [
      "No vendemos ni alquilamos datos personales. Podemos compartirlos con proveedores tecnológicos que prestan servicios de infraestructura, autenticación, almacenamiento de imágenes, mapas o comunicaciones, únicamente para operar la plataforma y bajo obligaciones de confidencialidad.",
      "El negocio puede ver las sugerencias que dejes y los cupones que adquieras o canjees, porque son necesarios para atender el servicio. La administración puede ver la información necesaria para operar, moderar y resolver reclamos.",
      "Podemos entregar información cuando una autoridad competente lo exija conforme a la ley o cuando sea necesario para proteger derechos, seguridad o investigar fraudes.",
    ],
  },
  {
    title: "8. Transferencias internacionales",
    paragraphs: [
      "Algunos proveedores tecnológicos pueden estar ubicados fuera de Venezuela. Cuando eso ocurra, procuraremos que el tratamiento se realice con medidas de seguridad y confidencialidad adecuadas y conforme a esta política.",
    ],
  },
  {
    title: "9. Conservación de los datos",
    paragraphs: [
      "Conservamos los datos mientras tu cuenta o ficha estén activas, mientras sean necesarios para el servicio o hasta que solicites su eliminación. Las calificaciones usadas para rankings pueden conservarse durante el período de cálculo y luego eliminarse o anonimizarse.",
      "Las visitas de validación tienen vigencia de 24 horas para votar, aunque podemos conservar registros de seguridad por más tiempo. También podemos conservar información cuando exista una obligación legal, un reclamo pendiente o la necesidad de prevenir fraudes.",
    ],
  },
  {
    title: "10. Seguridad",
    paragraphs: [
      "Usamos conexiones cifradas, contraseñas almacenadas de forma cifrada, acceso restringido al panel de administración y controles para evitar que los datos privados de los responsables se muestren en el sitio público.",
      "Ningún sistema es completamente infalible. Si detectamos un incidente de seguridad relevante, tomaremos medidas razonables para contenerlo y comunicarlo cuando corresponda.",
    ],
  },
  {
    title: "11. Tus derechos",
    paragraphs: [
      "Como titular de tus datos puedes conocer, actualizar y rectificar tu información; pedir prueba de la autorización que nos diste; ser informado sobre el uso de tus datos; oponerte al tratamiento o revocar tu consentimiento; y solicitar la eliminación de tus datos y de tu cuenta, salvo que exista un deber legal o contractual de conservarlos.",
      `Para ejercer estos derechos escríbenos a ${CONTACT_EMAIL} indicando tu nombre, el negocio registrado si aplica y tu solicitud. Responderemos en un plazo razonable y podremos pedirte información para verificar tu identidad.`,
    ],
  },
  {
    title: "12. Eliminación de cuentas y datos",
    paragraphs: [
      "Puedes solicitar la eliminación de tu cuenta de cliente o de tu ficha de negocio por correo. Cuando corresponda, eliminaremos o anonimizaremos los datos personales, salvo aquellos que debamos conservar por ley, seguridad o reclamos pendientes.",
      "La eliminación de un negocio también puede eliminar sus productos, imágenes, puntuaciones, cupones y la cuenta de acceso asociada. Los clientes podrían perder favoritos o historial relacionado con ese negocio.",
    ],
  },
  {
    title: "13. Menores de edad",
    paragraphs: [
      "La plataforma no está dirigida a menores de edad sin la autorización de su representante legal. Si detectamos una cuenta de un menor sin autorización, podemos suspenderla o eliminarla.",
    ],
  },
  {
    title: "14. Cambios a esta política",
    paragraphs: [
      "Esta política puede actualizarse. Si el cambio es importante, procuraremos informarlo a los negocios registrados y a los usuarios afectados. La fecha de última actualización indica la versión vigente.",
      "Consulta también nuestros Términos y Condiciones.",
    ],
  },
  {
    title: "15. Contacto",
    paragraphs: [
      `Para preguntas sobre esta política o sobre el tratamiento de tus datos, escríbenos a ${CONTACT_EMAIL}.`,
    ],
  },
];

export default function PrivacyPage() {
  return <LegalPage title="Política de Privacidad" sections={sections} />;
}
