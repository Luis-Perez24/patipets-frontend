**==> picture [135 x 51] intentionally omitted <==**

## **[PatiPets]** 

f 

**ICC731 Arquitectura de Software** 

## **PatiPets: digitalización de la difusión y gestión de refugios de animales** 

Departamento de Ciencias de Computación e Informática Universidad de la Frontera – Temuco - Chile Abril del 2026 

## **Resumen** 

La gestión de refugios animales en Chile presenta serias deficiencias operativas: la mayoría de las organizaciones sin fines de lucro administran adopciones, voluntarios y donaciones mediante canales informales como WhatsApp o planillas de Excel, lo que deriva en desorganización, pérdida de información y escasa visibilidad pública. 

Ante esta problemática, el presente documento describe la arquitectura de software de PatiPets, una plataforma web comunitaria orientada a digitalizar y optimizar la gestión interna de refugios animales, facilitando al mismo tiempo la conexión entre estos y ciudadanos que deseen adoptar, hacer voluntariado o apadrinar simbólicamente a animales. 

La propuesta permite que refugios sin experiencia técnica adopten la plataforma con facilidad, que el sistema escale conforme crezca la red de refugios y ciudadanos, y que el control de acceso por roles proteja la integridad de los datos. El aporte principal es ofrecer a las organizaciones animales chilenas una herramienta concreta, de código abierto y sin costo operativo que reemplace flujos manuales por procesos digitales eficientes. 

2 

|**Versión**|**Fecha**|**Autor**|**Detalle**|
|---|---|---|---|
|1.0.0|13-04-2026|Sebastián Vidal<br>Luis Pérez|y<br>Atributos de calidad y escenarios del proyecto.|
|1.0.1|14-04-2026|Félix Santana|Tácticas.|
|1.1.0|18-04-2026|Luis Pérez|Requerimientos, casos de uso, actores.|
|1.1.1|19-04-2026|Sebastián Vidal|Planteamiento general del problema, vistas y comentarios finales.|



|**Contenidos**||
|---|---|
|1. Planteamiento General del Problema|1|
|2. Requerimientos|2|
|2.1. Atributos de calidad y escenarios del proyecto|2|
|Escenario 1: Usabilidad|2|
|Escenario 2: Usabilidad|2|
|Escenario 1: Escalabilidad|3|
|Escenario 2: Escalabilidad|3|
|Escenario 1: Autorizabilidad|4|
|Escenario 2: Autorizabilidad|4|
|3.1. Tácticas que se utilizarán|5|
|Tácticas para la Escalabilidad|5|
|Tácticas para la autorizabilidad|6|
|3. Requerimientos Funcionales|6|
|3.1. Actores|8|
|3.2. Casos de Uso|9|
|3.3. Principales Pantallas|12|
|3.3.1. Índice|12|
|Índice|12|
|Catálogo de animales|13|
|Vista de un animal|14|
|3.3.2. Vistas de refugio|15|
|Panel de control de un refugio|15|
|Registros de animales|16|
|Registrar un nuevo animal|17|
|Publicaciones y alertas|18|
|3.3.3. Vistas de voluntariado|19|
|Tareas activas|19|



3 

|Apadrinamiento|20|
|---|---|
|3.3.4. Vistas de administración global|21|
|Panel de control global|21|
|Aprobación de solicitudes de registros de refugio|22|
|Administración de usuarios|23|
|3.3.5. Otras vistas|24|
|Inicio de sesión|24|
|Perfil de un usuario|25|
|4. Comentarios Finales|25|
|**5. Referencias**|**25**|



4 

## **1. Planteamiento General del Problema** 

La gestión de refugios de animales comprende actividades como el rescate, cuidado y adopción de animales en situación de abandono, siendo una labor relevante en el contexto social chileno. Sin embargo, muchas de estas organizaciones operan con recursos limitados y sin herramientas tecnológicas adecuadas, utilizando medios informales como redes sociales, mensajería o planillas, lo que genera desorganización, pérdida de información y baja visibilidad. 

Este documento se centra en el diseño de la arquitectura de software de PatiPets, una plataforma web orientada a digitalizar la gestión de refugios y mejorar la conexión con ciudadanos interesados en adoptar, colaborar o apadrinar animales. 

El objetivo es proponer una solución que sea fácil de usar, escalable y segura, permitiendo optimizar los procesos internos de los refugios y aumentar su alcance. Para ello, se definen requerimientos, atributos de calidad, escenarios y tácticas arquitectónicas. 

Finalmente, el documento presenta los requerimientos del sistema, los actores y casos de uso, junto con las decisiones arquitectónicas que sustentan la solución propuesta. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_1_ 

## **2. Requerimientos** 

## **2.1. Atributos de calidad y escenarios del proyecto** 

## **1. Usabilidad** 

Los usuarios principales son voluntarios y administradores de refugios que no son técnicos. Si la plataforma requiere capacitación compleja, no será adoptada. Una interfaz intuitiva es clave para que los refugios lo adopten exitosamente. 

## **2. Escalabilidad** 

Al incorporar más refugios y ciudadanos a lo largo del tiempo. El sistema debe soportar un aumento progresivo de usuarios concurrentes y de datos (animales, solicitudes, voluntarios) sin degradar su rendimiento ni requerir rediseño arquitectónico. 

## **3. Autorizabilidad** 

Cada usuario de la plataforma tiene roles con permisos distintos y es crucial separar estos roles con sus respectivos permisos para evitar que usuarios 

malintencionados manipulen elementos no autorizados. 

## _Escenario 1: Usabilidad_ 

**Escenario 1 —** Registro de animal por administrador nuevo 

|**Fuente**|Administrador de refugio (usuario sin experiencia técnica)|
|---|---|
|**Estímulo**|Intento de registrar un nuevo animal en la plataforma por primera vez|
|**Artefacto**|Módulo de gestión de animales (interfaz de usuario)|
|**Entorno**|Primera sesión del administrador, sin capacitación previa|
|**Respuest**<br>**a**|El sistema guía al usuario con formulario por pasos, mensajes de ayuda<br>contextual y validaciones en línea|
|**Medida**|El administrador completa el registro exitosamente en menos de 5 minutos<br>sin asistencia externa|



## _Escenario 2: Usabilidad_ 

|_Escenario 2: Usabilidad_|_Escenario 2: Usabilidad_|
|---|---|
|**Escenario 2—**Ciudadano postula a adopción desde móvil||
|**Fuente**|<br>Ciudadano interesado en adoptar (usuario ocasional)|



_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_2_ 

|**Estímulo**|Intento de completar formulario de postulación de adopción desde<br>smartphone|
|---|---|
|**Artefacto**|Formulario de postulación|
|**Entorno**|Operación normal, desde dispositivo móvil|
|**Respuesta**|El formulario se adapta al tamaño de pantalla y el usuario completa todos los<br>campos sin errores de navegación|
|**Medida**|Tasa de abandono del formulario menor al 15%; tiempo de completado<br>menor a 3 minutos|



## _Escenario 1: Escalabilidad_ 

|_Escenario 1: Escalabilidad_|_Escenario 1: Escalabilidad_|
|---|---|
|**Escenario 1—**Incorporación masiva de nuevos refugios||
|**Fuente**|<br>Administradores de múltiples refugios nuevos|
|**Estímulo**|50 refugios nuevos se registran y cargan datos en un período de 2 semanas|
|**Artefacto**|Base de datos y backend de la plataforma|
|**Entorno**|Operación normal con crecimiento planificado|
|**Respuesta**|El sistema incorpora los nuevos registros sin afectar la experiencia de los<br>refugios ya registrados|
|**Medida**|Tiempo de respuesta de las consultas no aumenta más de un 10% respecto al<br>estado previo a la incorporación|



|_Escenario 2: Escalabilidad_<br>**Escenario 2—**Tráfico elevado de usuarios por campaña de adopción|_Escenario 2: Escalabilidad_<br>**Escenario 2—**Tráfico elevado de usuarios por campaña de adopción|
|---|---|
|**Fuente**|<br>Ciudadanos (usuarios externos)|



_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_3_ 

|**Estímulo**|1.000 usuarios concurrentes acceden a la plataforma durante una campaña de<br>adopción difundida en redes sociales|
|---|---|
|**Artefacto**|Servidor de aplicación y capa de base de datos|
|**Entorno**|Operación con pico de carga no planificado|
|**Respuesta**|El sistema gestiona la cola de peticiones manteniendo todas las funciones<br>disponibles|
|**Medida**|Latencia media menor a 3 segundos; disponibilidad del 99% durante el<br>tráfico elevado|



|_Escenario 1: Autorizabilidad_<br>**Escenario 1—**Ciudadano intenta acceder a panel de administración|_Escenario 1: Autorizabilidad_<br>**Escenario 1—**Ciudadano intenta acceder a panel de administración|
|---|---|
|**Fuente**|<br>Ciudadano autenticado (rol: adoptante)|
|**Estímulo**|Intento de acceder directamente a la URL del panel de administración del<br>refugio|
|**Artefacto**|Módulo de control de acceso / backend|
|**Entorno**|Operación normal|
|**Respuesta**|El sistema bloquea el acceso, redirige al usuario a su vista correspondiente y<br>registra el intento en el log de seguridad|
|**Medida**|100% de los intentos de acceso no autorizado son bloqueados; el bloqueo<br>ocurre en menos de 200 ms|



|_Escenario 2: Autorizabilidad_<br>**Escenario 2— **Voluntario intenta editar ficha de otro postulante|_Escenario 2: Autorizabilidad_<br>**Escenario 2— **Voluntario intenta editar ficha de otro postulante|
|---|---|
|**Fuente**|Voluntario autenticado (rol: voluntario)|
|**Estímulo**|Intento de modificar el formulario de postulación de adopción de otro usuario|



_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_4_ 

|**Artefacto**|Módulo de gestión de postulaciones|
|---|---|
|**Entorno**|Operación normal|
|**Respuesta**|El sistema deniega la operación de escritura, muestra un mensaje de acceso<br>denegado y no aplica ningún cambio|
|**Medida**|Ningún dato es modificado; el mensaje de denegación se muestra en menos<br>de 1 segundo|



## **3.1. Tácticas que se utilizarán** 

## _Tácticas para la Escalabilidad_ 

La escalabilidad en PatiPets se aborda mediante tácticas de Rendimiento del catálogo de Bass et al., que se dividen en Controlar la demanda de recursos y Manejar Recursos. Estas tácticas permiten al sistema responder a incrementos de carga sin rediseño arquitectónico. 

**==> picture [479 x 133] intentionally omitted <==**

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_5_ 

## _Tácticas para la autorizabilidad_ 

La autorizabilidad se trata mediante tácticas de Seguridad del catálogo de Bass et al., específicamente de las categorías Resistir ataques (Resist Attacks) y Reaccionar a ataques (React to Attacks). El objetivo es garantizar que ningún actor acceda ni modifique recursos fuera de su ámbito de permisos. 

**==> picture [326 x 134] intentionally omitted <==**

## **3. Requerimientos Funcionales** 

Debe destacar y describir brevemente los CU. Debe agregar y describir el diagrama. 

## **Módulo: Auth & Usuarios** 

**RF-01:** El sistema debe permitir el registro de usuarios con datos básicos (nombre, email, contraseña), asignado por defecto el rol Ciudadano. El sistema debe permitir a cada usuario activar roles adicionales (Voluntario, Padrino) desde su perfil, y solicitar el rol Refugio, sujeto a aprobación por parte del Administrador. 

**RF-02** : El sistema debe permitir a cada usuario autenticado visualizar y editar su perfil personal, incluyendo datos de contacto, foto de perfil e información relevante según su rol. 

## **Módulo: Gestión de Refugios** 

**RF-03:** El sistema debe permitir al actor Refugio Animal registrar su organización en la plataforma, ingresando datos institucionales como nombre, dirección, región, capacidad de animales y datos de contacto. 

**RF-04:** El sistema debe proveer al actor Refugio Animal un panel de administración desde el cual pueda gestionar centralizadamente sus animales, postulaciones de adopción, voluntarios y publicaciones de necesidades urgentes. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_6_ 

**RF-05:** El sistema debe permitir al actor Administrador revisar y aprobar o rechazar las solicitudes de registro de nuevos refugios antes de que estos sean visibles públicamente en la plataforma. 

**RF-06:** El sistema debe permitir al actor Refugio Animal publicar alertas de necesidades urgentes (insumos, atención médica, espacio físico) visibles para los usuarios de la comunidad. 

## **Módulo: Catálogo de Animales** 

**F-07:** El sistema debe permitir al actor Refugio Animal crear y publicar fichas individuales de animales, incluyendo fotografías, historia, especie, raza, edad, estado de salud y estado de adopción (disponible, en proceso, adoptado). 

**RF-08:** El sistema debe proveer al actor Ciudadano un módulo de búsqueda y filtrado de animales por criterios como especie, raza, edad, tamaño y región del refugio. 

**RF-09:** El sistema debe permitir al actor Ciudadano postular a la adopción de un animal directamente desde su ficha, completando un formulario de postulación, y habilitar un canal de contacto directo con el refugio correspondiente. 

**RF-10:** El sistema debe permitir al actor Ciudadano y al actor Refugio Animal realizar seguimiento del estado de una postulación de adopción (pendiente, en revisión, aprobada, rechazada) a través de sus respectivos paneles. 

## **Módulo: Voluntarios & Padrinos** 

**RF-11:** El sistema debe permitir al actor Voluntario registrarse como colaborador de un refugio, especificando el tipo de ayuda que puede ofrecer (paseos, limpieza, transporte, atención, entre otros). 

**RF-12:** El sistema debe permitir al actor Padrino seleccionar y apadrinar simbólicamente a un animal específico del refugio, comprometiéndose a apoyos periódicos concretos como visitas, entrega de insumos o paseos, sin que esto implique ninguna transacción económica. 

**RF-13:** El sistema debe permitir al actor Refugio Animal publicar convocatorias de voluntariado con descripción de la actividad, fecha y perfil requerido, visibles para los voluntarios registrados en la plataforma. 

**RF-14:** El sistema debe proveer al actor Voluntario un panel personal donde pueda visualizar y gestionar sus compromisos activos, historial de actividades y próximas tareas agendadas con los refugios. 

## **Módulo: Notificaciones** 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_7_ 

**RF-15:** El sistema debe enviar notificaciones automáticas por correo electrónico y mediante alertas in-app a los actores Adoptante y Voluntario cuando un refugio publique una necesidad urgente de insumos o atención. 

**RF-16:** El sistema debe notificar automáticamente al actor Adoptante cuando el estado de un animal por el cual ha postulado cambie (por ejemplo, de "disponible" a "en proceso" o "adoptado"). 

## **Módulo: Mapa & Dashboard** 

**RF-17:** El sistema debe mostrar públicamente un mapa interactivo con la ubicación georreferenciada de todos los refugios aprobados en la región, accesible sin necesidad de autenticación. 

**RF-18:** El sistema debe proveer un dashboard con estadísticas públicas y de administración, incluyendo número de animales disponibles, adopciones concretadas, voluntarios activos y refugios registrados. 

**RF-19:** El sistema debe mostrar públicamente el historial transparente de cada refugio, incluyendo animales que han pasado por él, adopciones realizadas y actividad general de la organización. 

**RF-20:** El sistema debe permitir al Usuario No Registrado acceder públicamente al mapa de refugios, fichas de animales disponibles y dashboard de estadísticas, sin requerir autenticación ni registro previo. 

## **3.1. Actores** 

Breve introducción de la cantidad y los tipos de actores (humanos, sistemas), que participan en su módulo. Una tabla por Actor. 

El sistema contempla 14 casos de uso distribuidos entre los 6 actores definidos. Estos cubren el ciclo completo de interacción de la plataforma, desde la exploración pública sin autenticación hasta la gestión avanzada de refugios y administración del sistema." 

|**TABLA 1ACTORES**|**TABLA 1ACTORES**|**TABLA 1ACTORES**|
|---|---|---|
|**CÓDIGO**|**Nombre**|**Descripción**|
|**AC-01**|Usuario no registrado|Visitante anónimo que accede a la plataforma sin<br>autenticación. Puede explorar el mapa público de<br>refugios, consultar fichas de animales disponibles y<br>visualizar el dashboard de estadísticas generales. No<br>puede realizar acciones de interacción como postular,|



_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_8_ 

|||inscribirse o recibir notificaciones.|
|---|---|---|
|**AC-02**|Usuario<br>Registrado/Ciudadan<br>o|Actor humano con cuenta activa en la plataforma.<br>Constituye el rol base desde el cual se accede a todas<br>las funcionalidades de interacción: postulación a<br>adopciones, seguimiento de solicitudes y recepción<br>de notificaciones. Puede activar roles adicionales<br>(Voluntario, Padrino) desde su perfil sin necesidad de<br>crear una nueva cuenta.|
|**AC-03**|Voluntario|Rol adicional que puede activar cualquier Ciudadano<br>desde su perfil. Se inscribe en convocatorias<br>publicadas por refugios y gestiona sus compromisos<br>de ayuda, incluyendo paseos, limpieza y transporte.<br>Hereda todas las capacidades del actor Ciudadano.|
|**AC-04**|Padrino|Rol adicional que puede activar cualquier Ciudadano<br>desde su perfil. Apadrina simbólicamente a un<br>animal específico comprometiéndose a apoyos<br>periódicos concretos como visitas, entrega de<br>insumos o paseos, sin intermediación económica.<br>Hereda todas las capacidades del actor Ciudadano.|
|**AC-05**|Refugio Animal|<br>Representa a una organización de protección animal<br>sin fines de lucro. Solicita y recibe aprobación del<br>Administrador para operar en la plataforma. Gestiona<br>el registro de animales, administra postulaciones de<br>adopción, publica convocatorias de voluntariado y<br>emite alertas de necesidades urgentes.|
|**AC-06**|Administrador|Superusuario de la plataforma con acceso total al<br>sistema. Aprueba o rechaza el registro de nuevos<br>refugios, modera el contenido publicado, gestiona<br>cuentas de usuario y consulta estadísticas globales<br>del sistema.|



## **3.2. Casos de Uso** 

Breve introducción de la cantidad y los CU asignados. Una tabla por CU. 

|**TABLA 2 CASOS DE USOS**|**TABLA 2 CASOS DE USOS**|**TABLA 2 CASOS DE USOS**|
|---|---|---|
|**CÓDIGO**|**Nombre**|**Descripción**|
|**CU-01**|Explorar plataforma<br>sin autenticación|El Usuario No Registrado accede al mapa interactivo<br>de refugios, consulta fichas públicas de animales y<br>visualiza el dashboard de estadísticas sin necesidad<br>de crear una cuenta.|



_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_9_ 

|**CU-02**|Registrar cuenta y<br>gestionar perfil|El usuario crea una cuenta con datos básicos<br>(nombre, email, contraseña) y queda registrado con<br>el rol base Ciudadano. Desde su perfil puede editar<br>sus datos y activar roles adicionales.|
|---|---|---|
|**CU-03**|Activar rol|<br>El Usuario Registrado (Ciudadano) activa desde su<br>perfil el rol de Voluntario y/o Padrino, completando<br>la información adicional requerida para cada uno, sin<br>necesidad de crear una cuenta nueva. También puede<br>solicitar el rol Refugio, sujeto a aprobación del<br>Administrador.|
|**CU-04**|Postular a adopción<br>y hacer seguimiento|El Ciudadano postula a la adopción de un animal<br>desde su ficha. El Refugio revisa la solicitud y la<br>aprueba<br>o<br>rechaza.<br>Ambos<br>actores<br>realizan<br>seguimiento del estado del proceso desde sus<br>respectivos paneles.|
|**CU-05**|Apadrinar animal|El Padrino selecciona un animal específico para<br>apadrinar y formaliza su compromiso de apoyo<br>periódico (visitas, insumos, paseos) desde su panel<br>personal, sin intermediación económica.|
|**CU-06**|Inscribirse en<br>convocatoria de<br>voluntariado|El Voluntario visualiza las convocatorias publicadas<br>por los refugios y se inscribe en aquellas que se<br>ajustan a su disponibilidad y tipo de ayuda ofrecida.|
|**CU-07**|Registrar y<br>administrar refugio|El actor Refugio solicita su incorporación a la<br>plataforma ingresando datos institucionales. Una vez<br>aprobado por el Administrador, accede a su panel de<br>gestión centralizado.|
|**CU-08**|Publicar y gestionar<br>ficha de animal|El Refugio registra un animal con fotografías,<br>historia, especie, raza, edad, estado de salud y estado<br>de adopción. La ficha queda visible públicamente<br>para consulta y postulación.|
|**CU-09**|Publicar<br>convocatoria de<br>voluntariado|El Refugio publica una convocatoria especificando la<br>actividad, fecha y perfil requerido. Los voluntarios<br>registrados pueden visualizarla e inscribirse.|
|**CU-10**|Emitir alerta de<br>necesidad urgente|El Refugio publica una alerta de necesidad urgente<br>(insumos, atención médica, espacio físico). El<br>sistema notifica automáticamente a los actores<br>suscritos.|
|**CU-11**|Aprobar / rechazar<br>solicitud de refugio|El Administrador revisa las solicitudes de registro de<br>nuevos refugios y las aprueba o rechaza antes de que<br>seanvisibles públicamente en la plataforma.|
|**CU-12**|Gestionar usuarios y<br>moderar contenido|El Administrador gestiona cuentas de usuario,<br>modera el contenido publicado y consulta estadísticas<br>globales del sistema.|
|**CU-13**|Visualizar mapa y|Cualquier actor (registrado o no) accede al mapa|



_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_10_ 

||dashboard público|interactivo con los refugios aprobados de la región y<br>al dashboard con métricas de adopciones, voluntarios<br>y animales disponibles.|
|---|---|---|
|**CU-14**|Recibir<br>notificaciones|El sistema notifica automáticamente al Ciudadano,<br>Voluntario y Padrino ante cambios de estado en<br>postulaciones,<br>alertas urgentes de refugios o<br>actualizacionesrelevantes segúnsurol.|



**==> picture [567 x 386] intentionally omitted <==**

**==> picture [197 x 123] intentionally omitted <==**

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_11_ 

## **3.3. Principales Pantallas** 

## _3.3.1. Índice_ 

Índice 

**==> picture [221 x 367] intentionally omitted <==**

La página principal actúa como la carta de presentación de la plataforma. En ella se expone de manera clara el propósito del servicio, destacando su enfoque en la adopción, protección y apoyo a animales. Además, se presentan sus principales características, como la búsqueda de mascotas, el sistema de voluntariado y las opciones de colaboración con refugios. También incluye accesos rápidos a las funciones más importantes, permitiendo a los usuarios navegar de forma intuitiva hacia el catálogo, el inicio de sesión o las secciones de participación. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_12_ 

## Catálogo de animales 

**==> picture [272 x 302] intentionally omitted <==**

En la sección de catálogo, los usuarios pueden explorar una amplia variedad de animales disponibles. Este apartado incorpora herramientas de búsqueda y filtrado que facilitan encontrar animales según distintos criterios, como tipo, ubicación o necesidades específicas. El objetivo es ayudar a los usuarios a identificar fácilmente animales que requieran adopción, cuidado temporal o algún tipo de ayuda, promoviendo así la conexión entre las personas y los animales que lo necesitan. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_13_ 

## Vista de un animal 

**==> picture [196 x 430] intentionally omitted <==**

La vista individual de cada animal ofrece una descripción completa y detallada. Aquí se incluye información relevante como su historia, ubicación actual, estado de salud, características físicas y de comportamiento. Además, esta sección sugiere opciones adicionales que pueden interesar al usuario, como otros animales similares o formas de ayudar, lo que fomenta una experiencia más rica y comprometida. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_14_ 

## _3.3.2. Vistas de refugio_ 

## Panel de control de un refugio 

**==> picture [323 x 258] intentionally omitted <==**

El panel de control del refugio está diseñado para ofrecer una visión rápida y organizada de la información más importante. Desde aquí, los administradores pueden acceder a datos clave, gestionar animales registrados, revisar actividad reciente y monitorear el estado general del refugio, todo desde un mismo lugar. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_15_ 

## Registros de animales 

**==> picture [314 x 251] intentionally omitted <==**

En esta sección, el refugio puede visualizar todos los animales actualmente inscritos. Además, permite agregar nuevos animales al sistema, facilitando el registro y la actualización constante de la información disponible para los usuarios. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_16_ 

## Registrar un nuevo animal 

**==> picture [329 x 348] intentionally omitted <==**

El formulario de inscripción permite ingresar información detallada sobre cada animal. Esto incluye aspectos como su historia, características, estado de salud y necesidades específicas. Esta información es fundamental para asegurar que los posibles adoptantes o colaboradores tengan una comprensión completa del animal. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_17_ 

## Publicaciones y alertas 

**==> picture [348 x 278] intentionally omitted <==**

Los refugios cuentan con la capacidad de generar contenido para mantener informada a la comunidad. Esto incluye alertas, entradas de blog o llamados a voluntarios. Estas publicaciones permiten comunicar necesidades urgentes, compartir avances o difundir eventos, fortaleciendo la conexión con los usuarios. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_18_ 

## _3.3.3. Vistas de voluntariado_ 

## Tareas activas 

**==> picture [400 x 331] intentionally omitted <==**

La vista de tareas ofrece un resumen general de las responsabilidades del voluntario. Incluye detalles sobre las tareas asignadas, actividades pendientes y un historial de acciones recientes. Esto permite al voluntario organizar mejor su tiempo y mantenerse al día con sus compromisos. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_19_ 

## Apadrinamiento 

**==> picture [368 x 470] intentionally omitted <==**

En esta sección se presenta la información de los animales desde la perspectiva de un padrino o patrocinador. Aquí se destacan las formas en que el usuario contribuye al bienestar del animal, ya sea mediante recursos, tiempo u otro tipo de apoyo. Esta vista refuerza el vínculo entre el colaborador y el animal beneficiado. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_20_ 

## _3.3.4. Vistas de administración global_ 

## Panel de control global 

**==> picture [360 x 305] intentionally omitted <==**

Esta vista corresponde a los administradores de la plataforma, quienes tienen la responsabilidad de supervisar y regular el funcionamiento general. Desde aquí pueden gestionar usuarios, monitorear actividad y asegurar el cumplimiento de las normas. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_21_ 

## Aprobación de solicitudes de registros de refugio 

**==> picture [356 x 351] intentionally omitted <==**

Los administradores globales deben revisar y aprobar las solicitudes de nuevos refugios que desean integrarse a la plataforma. Esta sección ofrece una vista organizada de dichas postulaciones, facilitando su evaluación y aprobación o rechazo. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_22_ 

## Administración de usuarios 

**==> picture [352 x 299] intentionally omitted <==**

Esta funcionalidad permite visualizar y gestionar todos los usuarios registrados en la plataforma. Aunque es una administración básica, resulta útil para mantener el control y orden dentro del sistema. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_23_ 

## _3.3.5. Otras vistas_ 

## Inicio de sesión 

**==> picture [346 x 276] intentionally omitted <==**

La vista de inicio de sesión permite a los usuarios acceder a sus cuentas personales. Dependiendo de su rol (administrador, refugio o voluntario), se habilitan distintas funcionalidades dentro de la plataforma. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_24_ 

## Perfil de un usuario 

**==> picture [386 x 314] intentionally omitted <==**

La vista de perfil muestra la información personal del usuario y le permite realizar diversas acciones, como editar sus datos o postular para convertirse en responsable de un refugio. Es un espacio central para la gestión de la identidad dentro de la plataforma. 

## **4. Comentarios Finales** 

La arquitectura propuesta para PatiPets responde de manera efectiva a la problemática de desorganización en refugios animales, ofreciendo una solución digital centrada en usabilidad, escalabilidad y control de acceso. El enfoque en usuarios no técnicos facilita la adopción de la plataforma, mientras que la gestión por roles asegura la integridad de la información. 

Además, la solución está preparada para crecer en número de usuarios y datos sin afectar su rendimiento, lo que la hace viable a largo plazo. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_25_ 

## **5. Referencias** 

[1] L. Bass, P. Clements y R. Kazman, _Software Architecture in Practice_ , 3.ª ed. Addison-Wesley, 2012. 

[2] IEEE, "IEEE Standard for Software and System Test Documentation," IEEE Std 829-2008, 2008. 

[3] G. Booch, J. Rumbaugh y I. Jacobson, _The Unified Modeling Language User Guide_ , 2.ª ed. Addison-Wesley, 2005. 

[4] “PatiPets,” Figma. [en línea]. Available: https://www.figma.com/design/nbCXENdnVtDu6ZuHvOswN2/PatiPets. [Accedido: Abr.. 20, 2026]. 

_PatiPets: digitalización de la difusión y gestión de refugios de animales_ 

_26_ 

