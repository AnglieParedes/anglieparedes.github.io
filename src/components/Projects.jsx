import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import FadeUp from './FadeUp'
import { useLang } from '../i18n/LanguageContext'
import { projectsEn, tagsEn, categoriesEn } from '../i18n/projectsEn'
import styles from './Projects.module.css'

// Categorías ocultas: se quita el filtro y los proyectos que solo pertenecen a ellas (no se borran)
const hiddenCategories = ['Contenido de RRSS']
// El filtro activo se guarda con el nombre en español; solo la etiqueta visible se traduce
const categories = ['Todos', 'E-commerce', 'Sistema / Dev', 'Landing', 'Identidad & Branding', 'Contenido de RRSS']
  .filter(c => !hiddenCategories.includes(c))

const projects = [
  {
    num: '01', name: 'Techdent', cat: 'E-commerce', cat2: 'Sistema / Dev', highlight: true,
    type: 'E-commerce dental · WordPress + WooCommerce · Plugin a medida',
    tags: ['WordPress', 'WooCommerce', 'PHP', 'JavaScript', 'Plugin a medida', 'Integración Relbase', 'Checkout personalizado', 'Buscador de productos', 'Seguimiento de pedidos', 'Cotizador B2B', 'Validación RUT', 'Cookies Ley chilena', 'UX/UI mobile'],
    bg: '#0d1200', url: 'https://techdent.cl',
    detail: 'Proyecto en equipo para una tienda online de insumos dentales, donde participé en el rediseño del home y en el desarrollo a medida. Rediseñé el recorrido de compra completo: carrito lateral con avance hacia el envío gratis, checkout en una sola página con despacho o retiro, y seguimiento de pedidos. También desarrollé un plugin propio con buscador de productos, cotizador para clínicas, plantilla de blog y el aviso "Llega hoy", que indica si el pedido alcanza despacho el mismo día. En celular, un menú nuevo da acceso directo a más de 80 marcas. Todo para que comprar y cotizar sea más simple y rápido.',
    mockup: { desktop: '/mockups/techdent-desktop.webp', mobile: '/mockups/techdent-mobile.webp' },
    gallery: ['/mockups/techdent-menu-movil.webp', '/mockups/techdent-carrito-lateral.webp', '/mockups/techdent-seguimiento.webp'],
  },
  {
    num: '02', name: 'Isabel Aliaga', cat: 'Landing',
    type: 'Terapias psicológicas online · WordPress · Morestudio',
    tags: ['WordPress', 'Hosting', 'Elementor Pro', 'HTML', 'CSS', 'JavaScript'],
    bg: '#1a0d1a', url: 'https://isabelaliaga.cl',
    detail: 'Diseño y desarrollo completo de sitio web para psicóloga online. Desarrollado en WordPress con Elementor Pro, HTML, CSS, JavaScript y complementos adicionales. Enfocado en transmitir confianza, calidez y facilitar el contacto con potenciales pacientes.',
    mockup: { desktop: '/mockups/isabel-desktop.webp', mobile: '/mockups/isabel.mobile.webp' },
  },
  {
    num: '03', name: 'Dimet', cat: 'E-commerce', wip: true,
    type: 'Insumos industriales · WordPress + WooCommerce · Morestudio',
    tags: ['WordPress', 'WooCommerce', 'Elementor Pro', 'Diseño web', 'UX/UI', 'Responsive', 'Catálogo de productos', 'Cotizaciones', 'Sucursales', 'SMTP', 'Hosting'],
    bg: '#0d1218', url: null,
    detail: 'Rediseño completo del sitio web de Dimet, distribuidora de insumos industriales con más de 30 años en Chile, realizado dentro de Morestudio. Diseñé un sitio corporativo con catálogo: un inicio con soluciones para cada necesidad industrial, como motores eléctricos, variadores de frecuencia y generadores; marcas y partners destacados; la historia y los objetivos de la empresa; y un formulario para pedir cotizaciones o asesoría. También organicé la información de las sucursales a lo largo de Chile y la descarga del catálogo de productos. Desarrollado en WordPress con Elementor Pro, WooCommerce y SMTP. Próximamente en dimet.cl.',
    mockup: { desktop: '/mockups/dimet-desktop.webp', mobile: '/mockups/dimet-mobile.webp' },
  },
  {
    num: '04', name: 'Hydromec', cat: 'E-commerce', wip: true,
    type: 'Motores y reductores higiénicos · WordPress + WooCommerce · Morestudio',
    tags: ['WordPress', 'WooCommerce', 'Elementor Pro', 'Diseño web', 'UX/UI', 'Catálogo de productos', 'Catálogos técnicos PDF', 'Buscador de productos', 'Cotizaciones', 'SMTP', 'Email Marketing', 'Hosting'],
    bg: '#0d1520', url: null,
    detail: 'Desarrollo completo del sitio web de Hydromec, empresa industrial que distribuye motores y reductores de diseño higiénico para la industria alimentaria, realizado dentro de Morestudio. Diseñé un sitio corporativo con tienda: un inicio con las categorías de productos y las ventajas de la marca, un catálogo en línea organizado por series, una página de certificaciones internacionales y una biblioteca de catálogos técnicos descargables separados por norma métrica e imperial. En WordPress con Elementor Pro y WooCommerce configuré el catálogo, el buscador de productos, el sistema de cotizaciones, el envío de correos con SMTP y las campañas de email marketing. Próximamente.',
    mockup: { desktop: '/mockups/hydromec-desktop.webp', mobile: '/mockups/hydromec-mobile.webp' },
  },
  {
    num: '05', name: 'Bynines', cat: 'E-commerce',
    type: 'Sitio web · WordPress · Diseño + desarrollo',
    tags: ['WordPress', 'Hosting', 'Elementor Pro', 'Diseño web', 'Responsive', 'UX/UI'],
    bg: '#18100d', url: 'https://bynines.cl',
    detail: 'Desarrollo completo a cargo propio: diseño, maquetación, pasarela de pago y configuración general en WordPress con Elementor Pro. El logo fue provisto por la cliente.',
    mockup: { desktop: '/mockups/bynines-desktop.webp', mobile: '/mockups/bynines-mobile.webp' },
  },
  {
    num: '06', name: 'West5', cat: 'E-commerce',
    type: 'Suplementos y vitaminas · WordPress + WooCommerce · Morestudio',
    tags: ['WordPress', 'WooCommerce', 'Elementor Pro', 'Diseño web', 'UX/UI', 'Mega menú', 'Buscador de productos', 'Checkout optimizado', 'Webpay', 'Flow', 'Formulario mayoristas', 'SMTP', 'Hosting'],
    bg: '#101a10', url: 'https://west5.cl',
    detail: 'Desarrollo completo de la tienda online de West5 Nutrition, marca chilena de suplementos y vitaminas con respaldo médico, realizado dentro de Morestudio. Diseñé la experiencia de compra de principio a fin: un inicio con carrusel de lanzamientos, productos recomendados por médicos y una sección para comprar según necesidades, como sueño y estrés, energía o salud del corazón; fichas de producto claras con dosis y días de suministro; y un mega menú con colecciones y categorías. En WordPress con Elementor Pro y WooCommerce configuré un buscador de productos con resultados instantáneos, un checkout optimizado para comprar en pocos pasos, pagos con Webpay y Flow, y el envío de correos con SMTP. También creé la página de mayoristas con formulario para nuevos distribuidores y las páginas de envíos, reembolsos y preguntas frecuentes. Todo pensado para que elegir el suplemento correcto y comprarlo sea simple y confiable.',
    mockup: { desktop: '/mockups/west5-desktop.webp', mobile: '/mockups/west5-mobile.webp' },
  },
  {
    num: '07', name: 'Opticallery', cat: 'E-commerce', cat2: 'Landing', cat3: 'Sistema / Dev',
    type: 'Óptica · Landings + Checkout condicional · WordPress',
    tags: ['Landing page', 'WordPress', 'Hosting', 'Elementor Pro', 'PHP', 'WooCommerce', 'Checkout personalizado', 'Diseño web'],
    bg: '#0a0a1a', url: 'https://opticallery.cl/product-category/lentes-aviador/',
    url2: 'https://opticallery.cl/product-category/lentes-deportivos/',
    url2Label: 'Lentes Deportivos →',
    urlLabel: 'Lentes Aviador →',
    detail: 'Proyecto en equipo para óptica. Mi participación: diseño y desarrollo de landings internas para categorías de productos (lentes aviador y lentes deportivos), enfocadas en experiencia de usuario y conversión. Además, desarrollo de un checkout condicional en PHP que adapta el flujo de pago y los campos del formulario según el tipo de producto seleccionado, optimizando la experiencia de compra, diseño y cambios varios. También rediseño y mejoras en el carrito, el buscador y la página de catálogo general de productos.',
    mockup: { desktop: '/mockups/opticallery-desktop.webp', mobile: '/mockups/opticallery-mobile.webp' },
  },
  {
    num: '08', name: 'BesPlus', cat: 'E-commerce', cat2: 'Sistema / Dev',
    type: 'Salud y bienestar · WordPress · Membresía + Plugin a medida',
    tags: ['WordPress', 'Elementor Pro', 'PHP', 'JavaScript', 'Plugin a medida', 'Membresía', 'Rediseño de blog', 'Migración de contenido', 'Cookies Ley chilena', 'UX/UI mobile'],
    bg: '#1a1200', url: 'https://besplus.cl/membresia/',
    urlLabel: 'Ver página membresía →',
    detail: 'Proyecto en equipo para una plataforma de salud y bienestar. Mi participación: diseño y desarrollo de la página de Membresía, con planes y beneficios fáciles de comparar y una ventana para captar nuevos clientes, además de mejoras de diseño en todo el sitio. También renové el blog programando un plugin propio: creé un diseño único para que todos los artículos se vean ordenados y fáciles de leer, con índice para saltar a cada sección, artículos recomendados y buena lectura en el celular. Pasé los 75 artículos existentes al nuevo diseño sin perder contenido ni posicionamiento en Google. Además implementé un aviso de cookies y una política de privacidad según la ley chilena, para que el sitio solo mida las visitas cuando el usuario lo autoriza. Todo pensado para que informarse y suscribirse sea más simple y confiable.',
    mockup: { desktop: '/mockups/besplus-desktop.webp', mobile: '/mockups/besplus-mobile.webp' },
  },
  {
    num: '09', name: 'Gatis Shop', cat: 'E-commerce', cat2: 'Identidad & Branding', cat3: 'Contenido de RRSS', highlight: true,
    type: 'Joyería Artesanal · Proyecto propio · Branding + Web + RRSS',
    tags: ['WordPress', 'Hosting', 'WooCommerce', 'Elementor Pro', 'HTML', 'CSS', 'UX/UI', 'Branding', 'Identidad corporativa', 'Google Ads', 'Meta Ads', 'Email Marketing', 'Social Media', 'Integraciones', 'Facto'],
    bg: '#1a0d0d', url: null,
    detail: 'Proyecto propio y uno de los más completos de mi trayectoria. Desarrollo web completo en WordPress con Elementor Pro, HTML y CSS personalizado. Migración de hosting, diseño UX/UI, integración de pasarelas de pago, sistema de facturación Facto y SMTP. Identidad corporativa y branding desde cero: logo, packaging y copys. Estrategia digital completa: Google Ads, Meta Ads, campañas de email marketing y creación de contenido para Instagram. Identidad corporativa y marca registrada. Todos los derechos reservados ©',
    mockup: { desktop: '/mockups/gatisshop-desktop.webp', mobile: '/mockups/gatisshop-mobile.webp', mobileScroll: true },
    gallery: ['/mockups/logo-gatisshop.webp', '/mockups/gatisshop-tarjetas.webp', '/mockups/packing-gatishop.webp', '/mockups/packing-gatishop2.webp', '/mockups/packing-gatishop3.webp'],
  },
  {
    num: '10', name: 'Belladona', cat: 'E-commerce',
    type: 'Plantas · WordPress + WooCommerce · Rediseño completo',
    tags: ['WordPress', 'Hosting', 'WooCommerce', 'Elementor Pro', 'Google Ads', 'Email Marketing', 'SEO', 'Integraciones'],
    bg: '#0d1a0f', url: 'https://belladonahome.com',
    detail: 'Migración de hosting, rediseño completo de la tienda y desarrollo de nuevas funcionalidades. Integración de pasarelas de pago, Mailchimp, Wordfence, Yoast SEO y Google Analytics. Todo desarrollado en WordPress con Elementor Pro.',
    mockup: { desktop: '/mockups/belladona-desktop.webp', mobile: '/mockups/belladona-mobile.webp' },
  },
  {
    num: '11', name: 'Shop y Shop', cat: 'E-commerce',
    type: 'Accesorios móviles · WordPress + WooCommerce · Diseño completo',
    tags: ['WordPress', 'Hosting', 'WooCommerce', 'Elementor Pro', 'Mercado Pago', 'Mailchimp', 'Email Marketing'],
    bg: '#111', url: 'https://shopyshop.cl',
    detail: 'Diseño y desarrollo completo de tienda online de accesorios para smartphones. Maquetación en WordPress con Elementor Pro, configuración de WooCommerce, integración de pasarelas de pago Mercado Pago y WePay, y estrategia de email marketing con Mailchimp para fidelización de clientes.',
    mockup: { desktop: '/mockups/shop-y-shop-desktop.webp', mobile: '/mockups/shopyshop-mobile1.webp' },
  },
  {
    num: '12', name: 'Proservit', cat: 'E-commerce',
    type: 'Sitio corporativo · WordPress · Diseño + desarrollo',
    tags: ['WordPress', 'Hosting', 'Elementor Pro', 'Responsive', 'CSS'],
    bg: '#0d0d1a', url: 'https://proservit.cl',
    detail: 'Desarrollo completo del sitio web para empresa de servicios de construcción, instalación y reparación. Diseño, maquetación y configuración general en WordPress con Elementor Pro y CSS personalizado.',
    mockup: { desktop: '/mockups/proservit-desktop.webp' },
  },
  {
    num: '13', name: 'AA Shopping', cat: 'E-commerce',
    type: 'Multitienda · Shopify + Pasarelas de pago',
    tags: ['Shopify', 'Integraciones', 'Flow', 'Pago Fácil', 'Mercado Pago'],
    bg: '#1a1200', url: 'https://aashopping.cl',
    detail: 'Tienda multirubro en Shopify. Mi participación: integración de pasarelas de pago Flow y Pago Fácil al sitio existente.',
  },
  {
    num: '14', name: 'Remedycell', cat: 'E-commerce', cat2: 'Landing', cat3: 'Sistema / Dev',
    type: 'Suplementos · WordPress + WooCommerce · Plugin a medida',
    tags: ['WordPress', 'WooCommerce', 'Elementor Pro', 'PHP', 'JavaScript', 'Plugin a medida', 'Widget Elementor', 'Programa de fidelización', 'Cupones y promociones', 'Carrito AJAX', 'Hosting Kinsta', 'Email Marketing', 'Microsoft Clarity'],
    bg: '#0d1a15', url: 'https://remedycell.cl',
    detail: 'Proyecto colaborativo en equipo para una marca de suplementos y bienestar celular. Mi participación: soporte y gestión del hosting en Kinsta, páginas de producto con foco en conversión, landings internas, SMTP, campañas de email marketing y Microsoft Clarity para entender cómo navegan los usuarios. Además desarrollé un plugin propio que reúne todo el código a medida del sitio en un solo lugar, con un menú de administración ordenado por áreas. Incluye un programa de fidelización con 15% de descuento y panel de seguimiento por cliente, reglas de cupones para clientes recurrentes y promociones como el 2x1 visibles por nombre en el carrito y el checkout. Rediseñé el header como widget de Elementor, con menú lateral para celular, buscador propio con resultados instantáneos y un carrito lateral que permite aplicar cupones y cambiar cantidades sin recargar la página. También reemplacé plugins externos por soluciones propias más livianas, como el botón de WhatsApp y el aviso de cookies, y agregué una barra de compra fija en la ficha de producto. Todo pensado para que comprar sea más rápido y el sitio más fácil de administrar.',
    mockup: { desktop: '/mockups/remedycell-desktop.webp', mobile: '/mockups/remedycell-mobile.webp' },
  },
  {
    num: '15', name: 'Motel Curco', cat: 'Identidad & Branding', cat2: 'Contenido de RRSS',
    type: 'Rebranding · Identidad Corporativa · Contenido RRSS',
    tags: ['Branding', 'Diseño Gráfico', 'Logotipo', 'Nombre publicitario', 'Social Media', 'Contenido RRSS'],
    bg: '#1a1005',
    detail: 'Un proyecto que ha ido evolucionando y creciendo con el tiempo. Rediseño completo del logotipo de marca con una propuesta visual más moderna y coherente con la identidad del negocio. Desarrollo de nombre publicitario y sistema de branding aplicado a distintos formatos. Creación y gestión de contenido para redes sociales, construyendo una presencia digital consistente y atractiva.',
    gallery: ['/mockups/renovacion-logo-curco-01.webp', '/mockups/renovacion-logo-curco-02.webp', '/mockups/renovacion-logo-curco-04.webp'],
  },
  {
    num: '16', name: 'La Nueva Vencedora', cat: 'Identidad & Branding', cat2: 'Contenido de RRSS',
    type: 'Refrescamiento de marca · Identidad · Contenido RRSS',
    tags: ['Branding', 'Diseño Gráfico', 'Etiquetas', 'Pendones', 'Social Media', 'Contenido RRSS', 'Identidad Visual'],
    bg: '#1a0510',
    detail: 'Refrescamiento completo de branding e identidad visual: nuevo sistema de marca más fresco, diseño de etiquetas para productos, pendones publicitarios y piezas gráficas variadas. Creación de contenido para redes sociales con una línea visual coherente y reconocible.',
    gallery: ['/mockups/logo-la-nueva-vencedora.webp', '/mockups/pendon-nueva-vencedora-01.webp', '/mockups/pendon-nueva-vencedora-02.webp'],
  },
  {
    num: '17', name: 'Viraly', cat: 'Landing', cat2: 'Sistema / Dev',
    type: 'Agencia de marketing · Landings + Plugin a medida · WordPress',
    tags: ['WordPress', 'Elementor Pro', 'PHP', 'JavaScript', 'Plugin a medida', 'Widget Elementor', 'Landing page', 'Cookies Ley chilena', 'Consent Mode v2', 'Política de privacidad', 'Responsive', 'UX/UI'],
    bg: '#0d0a1a', url: 'https://viraly.cl/servicio-viraly-formulario/',
    url2: 'https://viraly.cl/servicio-viraly-agendar-llamada/',
    url2Label: 'Landing agendar llamada →',
    urlLabel: 'Landing formulario →',
    detail: 'Proyecto colaborativo en equipo para una agencia de marketing. Mi participación: diseño y desarrollo de dos landings de conversión en WordPress con Elementor Pro, una con formulario de contacto y otra para agendar llamada, además de diseños en distintas secciones del sitio, hosting y SMTP. También desarrollé un plugin propio de cookies con la identidad de la marca: un banner con tres opciones claras, un panel para elegir qué cookies aceptar y un botón para cambiar la elección cuando quieras. El plugin bloquea el Meta Pixel y las cookies de medición hasta que el visitante da su permiso, borra las cookies si lo retira y deja el sitio listo para Google Consent Mode v2. Además creé un widget de Elementor para la política de privacidad, redactada para una agencia B2B según la ley chilena de datos personales, con 14 secciones, índice que te acompaña mientras lees y datos de la empresa editables. Lo probé en desktop, tablet y celular. Todo pensado para que el sitio cumpla la ley sin perder su estilo.',
    mockup: { desktop: '/mockups/viraly-desktop.webp', mobile: '/mockups/viraly-mobile.webp' },
  },
  {
    num: '19', name: 'Acelera', cat: 'Landing',
    type: 'Consultoría estratégica · WordPress · Elementor Pro + PHP',
    tags: ['WordPress', 'Hosting', 'Elementor Pro', 'PHP', 'HTML', 'CSS', 'Landing page', 'Diseño web', 'Responsive', 'UX/UI'],
    bg: '#0a0d2a', url: 'https://aceleratunegocio.cl',
    detail: 'Desarrollo completo de sitio web para empresa de consultoría y dirección estratégica. Diseño, maquetación y desarrollo íntegramente en WordPress con Elementor Pro, PHP, HTML y CSS. Enfocado en transmitir solidez, profesionalismo y facilitar el contacto con potenciales clientes.',
    mockup: { desktop: '/mockups/aceleratunegocio-desktop.webp', mobile: '/mockups/aceleratunegocio-mobile.webp' },
  },
  {
    num: '18', name: 'Semot', cat: 'Identidad & Branding',
    type: 'Minería · Rebranding · Identidad Corporativa',
    tags: ['Branding', 'Rebranding', 'Identidad Corporativa', 'Logotipo', 'Paleta de colores', 'Diseño Gráfico'],
    bg: '#1a1200',
    detail: 'Refrescamiento de identidad corporativa y rebranding completo para Semot, empresa minera con más de 30 años de trayectoria en el sector. Un proyecto que requería equilibrar el peso y la historia de una marca consolidada con una propuesta visual moderna, sólida y profesional. Rediseño integral del logotipo con todas sus variantes de uso, definición de nueva paleta de colores corporativa y sistema de identidad aplicable a distintos formatos y soportes. Identidad corporativa y marca registrada. Todos los derechos reservados ©',
    gallery: ['/mockups/semot-logo-03.webp', '/mockups/semot-logo-05.webp', '/mockups/semot-logo-07.webp'],
  },
  {
    num: '20', name: 'Clínica Dental Vitacura', cat: 'Identidad & Branding',
    type: 'Salud dental · Identidad Corporativa · Logotipo',
    tags: ['Branding', 'Identidad Corporativa', 'Logotipo', 'Paleta de colores', 'Diseño Gráfico'],
    bg: '#0a1520',
    detail: 'Diseño de identidad corporativa, desarrollo del logotipo en todas sus versiones y adaptaciones para distintos soportes, y definición de paleta de colores corporativa.',
    gallery: ['/mockups/logo-clinicadentalvitacura-16.webp', '/mockups/logo-clinicadentalvitacura-17.webp'],
  },
  {
    num: '21', name: 'Obainc Academy', cat: 'Identidad & Branding',
    type: 'Formación digital · Identidad Corporativa · Logotipo',
    tags: ['Branding', 'Identidad Corporativa', 'Logotipo', 'Diseño Gráfico'],
    bg: '#0a0d1a',
    detail: 'Diseño de identidad corporativa completa para OBainc Academy, plataforma de formación especializada en transformación digital, prácticas ágiles y gestión de productos. Desarrollo del logotipo con sus versiones en positivo y negativo, adaptado a la paleta de colores existente de la marca. Identidad corporativa y marca registrada. Todos los derechos reservados ©',
    gallery: ['/mockups/logo-academy-obainc1.webp', '/mockups/logo-academy-obainc2.webp'],
  },
  {
    num: '22', name: 'Obainc', cat: 'Contenido de RRSS', cat2: 'Identidad & Branding',
    type: 'Contenido RRSS · Gráficos web · Oct 2024 — Feb 2025',
    tags: ['Social Media', 'Contenido RRSS', 'Diseño Gráfico', 'Diseño web'],
    bg: '#0d0a1a',
    detail: 'Creación y diseño de contenido para redes sociales durante el período Oct 2024 — Feb 2025: piezas gráficas, stories, posts y material visual alineado con la identidad de marca. Diseño de gráficos y recursos visuales para sitio web. Estrategia visual coherente para mantener una presencia digital consistente y atractiva.',
    gallery: ['/mockups/obainc-contenido.webp', '/mockups/obainc-contenido2.webp', '/mockups/obainc-contenido3.webp', '/mockups/obainc-contenido4.webp', '/mockups/obainc-insignia.webp'],
  },
  {
    num: '23', name: 'Oleluz', cat: 'Contenido de RRSS',
    type: 'Eficiencia energética · Contenido RRSS · Oct 2024 — Feb 2025',
    tags: ['Social Media', 'Contenido RRSS', 'Diseño Gráfico', 'Instagram', 'Plantillas'],
    bg: '#0d1a10',
    detail: 'Creación y diseño de contenido para redes sociales durante el período Oct 2024 — Feb 2025: piezas gráficas, stories, posts y material visual alineado con la identidad de marca. Rediseño completo de las plantillas de contenido para Instagram, logrando una línea visual más moderna, coherente y reconocible. Diseño de gráficos y recursos visuales para sitio web. Estrategia visual coherente para mantener una presencia digital consistente y atractiva.',
    gallery: ['/mockups/oleluz-contenido1.webp', '/mockups/oleluz-contenido2.webp', '/mockups/oleluz-contenido3.webp'],
  },
  {
    num: '27', name: 'Bigmon', cat: 'Contenido de RRSS',
    type: 'Seguros online · Contenido RRSS · Mar 2025 — May 2025',
    tags: ['Social Media', 'Contenido RRSS', 'Diseño Gráfico', 'Instagram', 'Campañas'],
    bg: '#0d1018',
    detail: 'Creación y diseño de contenido gráfico para redes sociales durante el período Mar 2025 — May 2025: piezas gráficas, stories, posts, campañas y material visual para Instagram, alineado con la identidad de Bigmon, plataforma chilena que permite vender seguros de auto de forma online y ganar dinero extra.',
    gallery: ['/mockups/Bigmon-contenido1.mp4', '/mockups/Bigmon-contenido2.webp', '/mockups/Bigmon-contenido3.webp'],
  },
  {
    num: '26', name: 'La Maisonnette', cat: 'Contenido de RRSS',
    type: 'Colegio femenino · Contenido RRSS · Mar 2025 — May 2025',
    tags: ['Social Media', 'Contenido RRSS', 'Diseño Gráfico', 'Instagram'],
    bg: '#0d1a0d',
    detail: 'Creación y diseño de contenido para Instagram durante el período Mar 2025 — May 2025: piezas gráficas, stories, posts y material visual alineado con la identidad de La Maisonnette, colegio femenino con más de 90 años de trayectoria, enfocado en formar protagonistas para el siglo XXI.',
    gallery: ['/mockups/lamaisonnette-contenido2.webp', '/mockups/lamaisonnette-contenido3.webp', '/mockups/lamaisonnette-reel1.mp4', '/mockups/lamaisonnette-reel2.mp4'],
  },
  {
    num: '25', name: 'OOH Publicidad', cat: 'Contenido de RRSS',
    type: 'Publicidad exterior · Contenido RRSS · Mar 2025 — May 2025',
    tags: ['Social Media', 'Contenido RRSS', 'Diseño Gráfico', 'Instagram', 'TikTok'],
    bg: '#0d1a1a',
    detail: 'Creación y diseño de contenido para redes sociales durante el período Mar 2025 — May 2025: piezas gráficas, stories, posts y material visual para Instagram y TikTok, alineado con la identidad de marca de OOH Publicidad, empresa especializada en publicidad exterior con presencia en más de 15.000 soportes en todo Chile.',
    gallery: ['/mockups/ooh-contenido1.webp', '/mockups/ooh-contenido2.webp', '/mockups/ooh-contenido3.mp4'],
  },
  {
    num: '24', name: 'Evolv Energy Drink', cat: 'Identidad & Branding', wip: true,
    type: 'Identidad corporativa · Bebida energética · Manual de marca',
    tags: ['Branding', 'Identidad Corporativa', 'Diseño de etiqueta', 'Manual de marca', 'Packaging', 'Logotipo'],
    bg: '#0a1a05',
    detail: 'Diseño de identidad corporativa completa para una nueva marca de bebidas energéticas con proyección de gran crecimiento. Creación del logotipo, sistema de marca y paleta visual que transmiten energía, modernidad y distinción. Diseño de etiqueta para el producto y elaboración del manual de marca corporativo con lineamientos de uso, tipografías, colores y aplicaciones. Identidad corporativa y marca registrada. Todos los derechos reservados ©',
  },
  {
    num: '28', name: 'iMedica', cat: 'Landing', cat2: 'Sistema / Dev',
    type: 'Centro médico e imagenológico · WordPress + código a medida',
    tags: ['WordPress', 'Elementor Pro', 'PHP', 'JavaScript', 'Código a medida', 'Buscador interno', 'Tabla de aranceles', 'Integración agenda online', 'Portal de resultados', 'Diseño web', 'UX/UI', 'Responsive'],
    bg: '#150a18', url: 'https://imedica.cl',
    detail: 'Diseño y desarrollo completo del sitio web de iMedica, centro médico e imagenológico en Providencia, realizado dentro de Morestudio con revisión y aprobación interna. Diseñé la experiencia completa: un inicio con accesos directos para agendar hora, ver resultados, consultar valores y conocer a los profesionales; páginas para cada servicio, como ecografía, radiografía, scanner, consultas y atención a domicilio; un directorio del equipo médico y una sección de convenios con Fonasa e Isapres. En desarrollo, programé un buscador interno de exámenes, servicios y médicos, una tabla de aranceles con búsqueda por nombre o código Fonasa y filtros por tipo de examen, y la conexión con los sistemas externos de agendamiento y de resultados de exámenes. Todo pensado para que el paciente encuentre lo que necesita y agende en pocos pasos.',
    mockup: { desktop: '/mockups/imedica-desktop.webp', mobile: '/mockups/imedica-mobile.webp' },
  },
  {
    num: '29', name: 'Atrys', cat: 'Landing', cat2: 'Sistema / Dev',
    type: 'Salud digital B2B · WordPress + widgets Elementor a medida',
    tags: ['WordPress', 'Elementor Pro', 'PHP', 'JavaScript', 'Widgets Elementor a medida', 'Mega menú', 'Mapa interactivo', 'Formulario B2B', 'Sitio corporativo', 'Diseño web', 'UX/UI', 'Responsive'],
    bg: '#0a141a', url: 'https://atrys.cl',
    detail: 'Diseño y desarrollo completo del sitio web de Atrys Chile, filial del grupo español Atrys Health, especializada en telemedicina y telediagnóstico para hospitales y clínicas. Proyecto desarrollado dentro de Morestudio. Diseñé un sitio corporativo B2B claro para un tema complejo: un inicio con los servicios organizados en pestañas, testimonios de instituciones y logos de clientes; ocho páginas de servicio, como teleradiología, telecardiología y laboratorio clínico, con cifras, modalidades y el flujo de trabajo explicado paso a paso; y páginas de tecnología, clientes, quiénes somos y contacto. En desarrollo creé un set de widgets propios para Elementor: header con mega menú, selector de país y buscador; mapa interactivo de Chile con la presencia por región; mapa mundial del grupo; carruseles de logos y pestañas personalizadas; y tarjetas de contacto con formulario para solicitar propuestas. Todo pensado para que una institución de salud entienda rápido qué ofrece Atrys y pida una propuesta.',
    mockup: { desktop: '/mockups/atrys-desktop.webp', mobile: '/mockups/atrys-mobile.webp' },
  },
  {
    num: '30', name: 'Total Mecánica', cat: 'E-commerce', cat2: 'Sistema / Dev', highlight: true,
    type: 'Taller mecánico especializado · WordPress + WooCommerce · Plugin a medida',
    tags: ['WordPress', 'WooCommerce', 'Elementor Pro', 'PHP', 'JavaScript', 'Plugin a medida', 'Cotizador en línea', 'Sistema de reservas', 'Seguimiento de pedidos', 'Checkout personalizado', 'Cookies Ley chilena', 'UX/UI mobile'],
    bg: '#0a1020', url: 'https://totalmecanica.cl',
    detail: 'Proyecto colaborativo en equipo para un taller independiente especializado en Jeep, Dodge, Chrysler y RAM, que vende repuestos en línea y agenda servicios. Mi participación: desarrollo del sitio y de un plugin propio con widgets de Elementor para las partes clave de la compra. Diseñé el header con carrito lateral, la ficha de producto con productos relacionados, el carrito y un checkout personalizado. Creé un cotizador en línea donde el cliente elige servicio y vehículo, ve un precio estimado y reserva su hora en tres pasos, conectado a un sistema interno de reservas. También desarrollé una página de seguimiento para consultar el estado de un pedido de repuestos o de una hora en el taller, un centro de ayuda con buscador, el botón de WhatsApp y un aviso de cookies según la ley chilena. Todo pensado para que cotizar, comprar y agendar sea rápido y claro desde cualquier dispositivo.',
    mockup: { desktop: '/mockups/totalmecanica-desktop.webp', mobile: '/mockups/totalmecanica-mobile.webp' },
  },
  {
    num: '31', name: 'Sandiman', cat: 'Landing', cat2: 'Sistema / Dev', wip: true,
    type: 'Robótica e ingeniería industrial · WordPress + widgets Elementor a medida · Morestudio',
    tags: ['WordPress', 'Elementor Pro', 'PHP', 'JavaScript', 'Plugin a medida', 'Widgets Elementor a medida', 'Mega menú', 'Buscador interno', 'Formulario de contacto', 'Cookies Ley chilena', 'Sitio corporativo', 'UX/UI', 'Responsive'],
    bg: '#0a1218', url: null,
    detail: 'Proyecto colaborativo en equipo para Sandiman, empresa chilena de ingeniería aplicada con más de 20 años en robótica industrial, levante hidráulico, intervención de tuberías y nanoburbujas, realizado dentro de Morestudio. Mi participación: diseño y desarrollo de todo el sitio, salvo el cotizador de productos, que hizo otro compañero. Creé un plugin propio con widgets de Elementor: header con mega menú para cuatro líneas de negocio y buscador con accesos rápidos; un inicio con carrusel de soluciones y cifras de la empresa; y una plantilla de página de servicio que se repite en más de 15 servicios, con qué resolvemos, aplicaciones, tecnología, ventajas, experiencia, proceso de trabajo y contacto, más migas de pan para orientarse. También diseñé la página de quiénes somos con trayectoria, misión, equipo y sucursales, un formulario de contacto que permite elegir el servicio de interés, la política de privacidad y el aviso de cookies según la ley chilena. Todo pensado para ordenar una oferta técnica muy amplia y que cada cliente llegue rápido a su solución. Próximamente en sandiman.cl.',
  },
  {
    num: '32', name: 'More Studio', cat: 'Landing',
    type: 'Agencia de marketing · Landing page · WordPress',
    tags: ['Landing page', 'WordPress', 'Elementor', 'Diseño web', 'UX/UI', 'Responsive', 'Formulario de contacto'],
    bg: '#120a24', url: 'https://morestudio.cl',
    detail: 'Diseño y desarrollo de la landing de More Studio, la agencia creativa donde trabajo. La página recorre servicios, resultados, proyectos, fotografía y testimonios de clientes, y siempre deja a mano la opción de agendar una llamada o pedir una cotización. Combina fondo oscuro, acentos morados y contadores con una galería de antes y después para mostrar el trabajo fotográfico. Desarrollada en WordPress con Elementor.',
    mockup: { desktop: '/mockups/morestudio-desktop.webp', mobile: '/mockups/morestudio-mobile.webp' },
  },
]

// Vista previa liviana (public/mockups/preview); la imagen original se carga solo al ampliar
const preview = (src) => src.replace('/mockups/', '/mockups/preview/').replace('isabel.mobile', 'isabel-mobile')

const siteLabel = (p) => p.url ? new URL(p.url).hostname.replace(/^www\./, '') : p.name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.cl'

function BrowserMockup({ src, url, alt, onClick }) {
  return (
    <div className={styles.browser} onClick={onClick}>
      <div className={styles.browserBar}>
        <span className={styles.browserDots}><i /><i /><i /></span>
        <span className={styles.browserUrl}>{url}</span>
      </div>
      <div className={styles.browserScreen}>
        <img src={src} alt={alt} className={styles.scrollOnHover} loading="lazy" decoding="async" />
      </div>
    </div>
  )
}

function PhoneMockup({ src, alt, onClick, autoScroll, large }) {
  return (
    <div className={`${styles.phone} ${large ? styles.phoneLarge : ''}`} onClick={large ? e => e.stopPropagation() : onClick}>
      <div className={styles.phoneScreen}>
        <div className={styles.phoneStatus}>
          <span>9:41</span>
          <span className={styles.phoneIcons}>
            <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
            <svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0L8 11.5Zm-4.2-4.3L2.2 5.6a8.2 8.2 0 0 1 11.6 0l-1.6 1.6a5.9 5.9 0 0 0-8.4 0ZM.6 4 0 3.4a11.3 11.3 0 0 1 16 0l-.6.6-.9.9a10 10 0 0 0-13 0L.6 4Z"/></svg>
            <svg viewBox="0 0 27 12"><rect x="0.5" y="0.5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="8" rx="2"/><path d="M24 4v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" opacity=".4"/></svg>
          </span>
        </div>
        <div className={styles.phoneIsland} />
        <div className={large ? styles.phoneScrollArea : styles.phoneViewport}>
          <img src={src} alt={alt} className={large ? styles.phoneImgFull : autoScroll ? styles.phoneAutoScroll : styles.scrollOnHover} loading="lazy" decoding="async" />
        </div>
        <div className={styles.phoneHomeBar} />
      </div>
    </div>
  )
}

export default function Projects({ hideHeader = false }) {
  const { lang, t } = useLang()
  const pt = t.projects
  const [active, setActive] = useState('Todos')
  const [modal, setModal] = useState(null)
  const [mobileFullscreen, setMobileFullscreen] = useState(false)
  const [desktopFullscreen, setDesktopFullscreen] = useState(false)
  const [galleryFullscreen, setGalleryFullscreen] = useState(null)

  const visible = projects.filter(p => [p.cat, p.cat2, p.cat3].some(c => c && !hiddenCategories.includes(c)))
  const filtered = (active === 'Todos' ? visible : visible.filter(p => p.cat === active || p.cat2 === active || p.cat3 === active))
    .slice()
    .sort((a, b) => (a.wip ? 1 : 0) - (b.wip ? 1 : 0))

  // Versión del proyecto en el idioma activo (los datos base están en español)
  const localize = (p) => {
    if (lang !== 'en') return p
    const en = projectsEn[p.num] || {}
    return { ...p, ...en, cat: categoriesEn[p.cat] || p.cat, tags: p.tags.map(x => tagsEn[x] || x) }
  }
  const m = modal ? localize(modal) : null

  const closeModal = () => {
    setModal(null)
    setMobileFullscreen(false)
    setDesktopFullscreen(false)
    setGalleryFullscreen(null)
  }

  return (
    <section className={styles.projects} id="projects">
      {!hideHeader && (
  <FadeUp>
    <div className={styles.secLabel}>{pt.label}</div>
    <div className={styles.headerRow}>
      <h2 className={styles.heading}>{pt.heading[0]}<br />{pt.heading[1]}</h2>
      <span className={styles.count}>{projects.length} {pt.count}</span>
    </div>
    <div className={styles.divider} />
  </FadeUp>
)}

<FadeUp delay={0.1}>
  <div className={styles.filters}>
    {categories.map(cat => (
      <button
        key={cat}
        className={`${styles.filter} ${active === cat ? styles.filterActive : ''}`}
        onClick={() => setActive(cat)}
      >
        {lang === 'en' ? categoriesEn[cat] || cat : cat}
      </button>
    ))}
    <span className={styles.count} style={{marginLeft: 'auto', alignSelf: 'center'}}>
      {filtered.length} {pt.count}
    </span>
  </div>
</FadeUp>

      <motion.div className={styles.grid} layout>
        <AnimatePresence mode="popLayout">
          {filtered.map((base) => {
            const p = localize(base)
            return (
            <motion.div
              key={p.num}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`${styles.cardWrap} ${p.highlight ? styles.wide : ''}`}
            >
              <div
                className={`${styles.card} ${p.highlight ? styles.wideCard : ''}`}
                style={{ background: p.bg }}
                onClick={() => setModal(base)}
              >
                <div className={styles.bgLabel} style={{ '--len': Math.max(...p.name.split(' ').map(w => w.length), Math.ceil(p.name.length / 2)) }}>{p.name.toUpperCase()}</div>
                <div className={styles.hoverLayer} />
                {p.highlight && <span className={styles.featBadge}>{pt.featured}</span>}
                {p.wip && <span className={styles.wipBadge}>{pt.soon}</span>}
                <div className={styles.info}>
                  <span className={styles.num}>{p.num}</span>
                  <div className={styles.name}>{p.name}</div>
                  <div className={styles.type}>{p.type}</div>
                  <div className={styles.tags}>
                    {p.tags.map(t => <span key={t} className={styles.tag}>{t}</span>)}
                  </div>
                </div>
                <div className={styles.viewHint}>{pt.viewDetail}</div>
              </div>
            </motion.div>
            )
          })}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {modal && (
          <>
            <motion.div className={styles.overlay} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={closeModal} />
            <motion.div className={styles.modalWrap} initial={{opacity:0,y:40}} animate={{opacity:1,y:0}} exit={{opacity:0,y:20}} transition={{ease:[0.22,1,0.36,1],duration:0.4}}>
            <div className={styles.modal}>
              <button className={styles.close} onClick={closeModal} aria-label={pt.closeAria}>✕</button>
              <div className={styles.modalNum}>{m.num} — {m.cat}</div>
              <h3 className={styles.modalName}>{m.name} {m.wip && <span className={styles.wipBadgeModal}>{pt.soon}</span>}</h3>
              <p className={styles.modalDetail}>{m.detail}</p>
              <div className={styles.modalTags}>
                {m.tags.map(t => <span key={t} className={styles.tag}>{t}</span>)}
              </div>
              {modal.mockup && (
                <div className={modal.mockup.mobile ? styles.mockupRow : styles.mockupRowSingle}>
                  <div className={styles.mockupDesktop}>
                    <span className={styles.mockupLabel}>Desktop <span className={styles.clickHint}>· {pt.hoverDesktop}</span></span>
                    <BrowserMockup src={preview(modal.mockup.desktop)} url={siteLabel(modal)} alt={modal.name + ' desktop'} onClick={() => setDesktopFullscreen(true)} />
                  </div>
                  {modal.mockup.mobile && (
                    <div className={styles.mockupMobile}>
                      <span className={styles.mockupLabel}>Mobile <span className={styles.clickHint}>· {pt.hoverMobile}</span></span>
                      <PhoneMockup src={preview(modal.mockup.mobile)} alt={modal.name + ' mobile'} autoScroll={modal.mockup.mobileScroll} onClick={() => setMobileFullscreen(true)} />
                    </div>
                  )}
                </div>
              )}
              {modal.gallery && (
                <div className={styles.gallery} style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'0.75rem', marginTop:'1.5rem'}}>
                  {modal.gallery.map((item, i) =>
                    item.endsWith('.mp4') ? (
                      <video
                        key={i}
                        src={item}
                        onClick={() => setGalleryFullscreen(item)}
                        style={{cursor:'pointer', width:'100%', height:'160px', objectFit:'cover', borderRadius:'6px'}}
                        muted
                        loop
                        playsInline
                        onMouseEnter={e => e.target.play()}
                        onMouseLeave={e => { e.target.pause(); e.target.currentTime = 0 }}
                      />
                    ) : (
                      <img
                        key={i}
                        src={item}
                        alt={modal.name + ' ' + (i + 1)}
                        className={styles.galleryImg}
                        onClick={() => setGalleryFullscreen(item)}
                        style={{cursor:'pointer', width:'100%', height:'160px', objectFit:'cover', borderRadius:'6px'}}
                      />
                    )
                  )}
                </div>
              )}
              {mobileFullscreen && modal.mockup?.mobile && (
                <div className={styles.fullscreenOverlay} onClick={() => setMobileFullscreen(false)}>
                  <PhoneMockup src={modal.mockup.mobile} alt="mobile fullscreen" large />
                  <span className={styles.fullscreenClose}>{pt.close}</span>
                </div>
              )}
              {desktopFullscreen && modal.mockup?.desktop && (
                <div className={styles.fullscreenOverlay} onClick={() => setDesktopFullscreen(false)}>
                  <div className={styles.fullscreenDesktop}>
                    <img src={modal.mockup.desktop} alt="desktop fullscreen" className={styles.fullscreenDesktopImg} />
                  </div>
                  <span className={styles.fullscreenClose}>{pt.close}</span>
                </div>
              )}
              {galleryFullscreen && (
                <div className={styles.fullscreenOverlay} onClick={() => setGalleryFullscreen(null)}>
                  {galleryFullscreen.endsWith('.mp4') ? (
                    <video src={galleryFullscreen} style={{maxWidth:'70%', maxHeight:'75vh', borderRadius:'8px'}} controls autoPlay loop playsInline onClick={e => e.stopPropagation()} />
                  ) : (
                    <img src={galleryFullscreen} alt="fullscreen" style={{maxWidth:'70%', maxHeight:'75vh', objectFit:'contain', borderRadius:'8px'}} />
                  )}
                  <span className={styles.fullscreenClose}>{pt.close}</span>
                </div>
              )}
              {modal.url && (
                <a href={modal.url} target="_blank" rel="noreferrer" className={styles.modalLink}>
                  {m.urlLabel || pt.visit}
                </a>
              )}
              {modal.url2 && (
                <a href={modal.url2} target="_blank" rel="noreferrer" className={styles.modalLink} style={{marginTop:'0.75rem'}}>
                  {m.url2Label}
                </a>
              )}
            </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  )
}