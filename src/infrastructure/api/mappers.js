export function mapUserFromBackend(raw) {
  const rawRoles = raw.rol || ['CIUDADANO']
  return {
    id: String(raw.id ?? ''),
    name: raw.nombre ?? raw.name ?? '',
    email: raw.email ?? '',
    roles: Array.isArray(rawRoles) ? rawRoles : [rawRoles],
    avatar: raw.foto_perfil ?? null,
    phone: raw.numero_contacto ?? raw.numeroContacto ?? '',
    region: raw.region ?? '',
    comuna: raw.comuna ?? '',
    direccion: raw.direccion ?? '',
    location: raw.ubicacion ?? '',
    shelterId: raw.refugio_id ? String(raw.refugio_id) : raw.refugioId ? String(raw.refugioId) : null,
  }
}

export function mapUserToBackend(data) {
  const body = {
    nombre: data.name,
    email: data.email,
    password: data.password,
  }
  if (data.numeroContacto) body.numeroContacto = data.numeroContacto
  if (data.region) body.region = data.region
  if (data.comuna) body.comuna = data.comuna
  if (data.direccion) body.direccion = data.direccion
  return body
}

const ANIMAL_STATUS_FROM_BACKEND = {
  DISPONIBLE: 'disponible',
  EN_PROCESO: 'en proceso',
  ADOPTADO: 'adoptado',
}
const ANIMAL_STATUS_TO_BACKEND = {
  disponible: 'DISPONIBLE',
  'en proceso': 'EN_PROCESO',
  adoptado: 'ADOPTADO',
}

function computeAgeGroup(age) {
  const n = Number(age) || 0
  if (n <= 1) return 'cachorro'
  if (n <= 7) return 'adulto'
  return 'senior'
}

export function mapAnimalFromBackend(raw) {
  return {
    id: String(raw.id ?? ''),
    name: raw.nombre ?? '',
    species: raw.especie ?? '',
    breed: raw.raza ?? '',
    age: raw.edad ?? 0,
    health: Array.isArray(raw.estado_salud) ? raw.estado_salud : [],
    status: ANIMAL_STATUS_FROM_BACKEND[raw.estado_adopcion] ?? 'disponible',
    shelterId: String(raw.refugio_id ?? ''),
    photos: raw.fotos ?? [],
    description: raw.descripcion ?? '',
    story: raw.historia ?? '',
    personality: Array.isArray(raw.personalidad) ? raw.personalidad : [],
    size: raw.tamano ?? '',
    ageGroup: computeAgeGroup(raw.edad),
    location: raw.refugio_direccion ?? raw.refugio_region ?? '',
    shelterName: raw.refugio_nombre ?? '',
    shelterPhone: raw.refugio_telefono ?? '',
    shelterEmail: raw.refugio_email ?? '',
    shelterAddress: raw.refugio_direccion ?? '',
    shelterRegion: raw.refugio_region ?? '',
    shelterComuna: raw.refugio_comuna ?? '',
    createdAt: raw.fecha_registro ?? raw.createdAt ?? null,
    sexo: raw.sexo ?? '',
    peso: raw.peso ?? null,
  }
}

export function mapAnimalToBackend(data) {
  return {
    nombre: data.name,
    especie: data.species,
    raza: data.breed,
    edad: data.age,
    tamano: data.size,
    personalidad: Array.isArray(data.personality) ? data.personality : (data.personality ? [data.personality] : []),
    estadoSalud: Array.isArray(data.health) ? data.health : (data.health ? [data.health] : []),
    historia: data.story || data.description,
    refugioId: Number(data.shelterId) || null,
    sexo: data.sexo || 'Macho',
    peso: Number(data.peso) || null,
  }
}

export function mapAnimalUpdateToBackend(data, fotosAMantener) {
  return {
    nombre: data.name,
    especie: data.species,
    raza: data.breed,
    edad: data.age,
    tamano: data.size,
    personalidad: Array.isArray(data.personality) ? data.personality : (data.personality ? [data.personality] : []),
    estadoSalud: Array.isArray(data.health) ? data.health : (data.health ? [data.health] : []),
    historia: data.story || data.description,
    estadoAdopcion: ANIMAL_STATUS_TO_BACKEND[data.status] || 'DISPONIBLE',
    fotosAMantener,
    sexo: data.sexo || 'Macho',
    peso: Number(data.peso) || null,
  }
}

export function mapAnimalFiltersToBackend(filters = {}) {
  const params = {}
  if (filters.species) params.especie = filters.species
  if (filters.size) params.tamano = filters.size
  if (filters.location) params.region = filters.location
  if (filters.shelterName) params.refugio = filters.shelterName
  if (filters.search) params.q = filters.search
  if (filters.ageGroup) {
    const ranges = {
      cachorro: { edad_min: 0, edad_max: 1 },
      adulto: { edad_min: 2, edad_max: 7 },
      senior: { edad_min: 8, edad_max: 30 },
    }
    const range = ranges[filters.ageGroup]
    if (range) {
      params.edad_min = range.edad_min
      params.edad_max = range.edad_max
    }
  }
  return params
}

export function mapShelterFromBackend(raw) {
  return {
    id: String(raw.id ?? ''),
    name: raw.nombre ?? '',
    description: raw.descripcion ?? '',
    location: raw.direccion ?? '',
    region: raw.region ?? '',
    address: raw.direccion ?? '',
    comuna: raw.comuna ?? '',
    phone: raw.telefono ?? raw.numero_contacto ?? '',
    email: raw.email ?? '',
    latitud: raw.latitud ?? null,
    longitud: raw.longitud ?? null,
    photo: raw.foto ?? null,
    capacity: raw.capacidad ?? 0,
    animalCount: raw.cantidadAnimales ?? raw.animalCount ?? raw.capacidad ?? 0,
    foundedYear: raw.anioFundacion ?? raw.foundedYear ?? (raw.fecha_creacion ? new Date(raw.fecha_creacion).getFullYear().toString() : ''),
    status: (raw.estado ?? 'PENDIENTE').toUpperCase(),
  }
}

export function mapRefugioFromAdminBackend(raw) {
  return {
    id: String(raw.id ?? ''),
    name: raw.nombre ?? '',
    description: raw.descripcion ?? '',
    address: raw.direccion ?? '',
    region: raw.region ?? '',
    comuna: raw.comuna ?? '',
    latitud: raw.latitud ?? null,
    longitud: raw.longitud ?? null,
    capacity: raw.capacidad ?? 0,
    email: raw.email ?? '',
    phone: raw.numero_contacto ?? '',
    status: raw.estado ?? 'PENDIENTE',
    photo: raw.foto ?? null,
    userId: String(raw.usuario_id ?? ''),
    userName: raw.usuario_nombre ?? '',
    createdAt: raw.fecha_creacion ?? null,
  }
}

export function mapShelterRequestToBackend(data) {
  const formData = new FormData()
  const json = {
    nombre: data.nombre,
    descripcion: data.descripcion || '',
    direccion: data.direccion,
    region: data.region,
    comuna: data.comuna,
    capacidad: Number(data.capacidad) || 0,
    email: data.email,
    numeroContacto: data.numeroContacto,
  }
  if (typeof data.latitud === 'number') json.latitud = data.latitud
  if (typeof data.longitud === 'number') json.longitud = data.longitud
  formData.append('datos', new Blob([JSON.stringify(json)], { type: 'application/json' }))
  if (data.archivo) {
    formData.append('archivo', data.archivo)
  }
  return formData
}

const SHELTER_STATUS_FROM_BACKEND = {
  PENDIENTE: 'pendiente',
  APROBADO: 'aprobada',
  RECHAZADO: 'rechazada',
}

export function mapShelterRequestFromBackend(raw) {
  return {
    id: String(raw.id ?? ''),
    userId: String(raw.usuarioId ?? raw.usuario_id ?? ''),
    userName: raw.usuarioNombre ?? raw.usuario_nombre ?? raw.nombreSolicitante ?? '',
    nombre: raw.nombre ?? '',
    descripcion: raw.descripcion ?? '',
    direccion: raw.direccion ?? '',
    region: raw.region ?? '',
    comuna: raw.comuna ?? '',
    capacidad: raw.capacidad ?? 0,
    email: raw.email ?? '',
    numeroContacto: raw.numero_contacto ?? raw.numeroContacto ?? '',
    foto: raw.foto ?? null,
    latitud: raw.latitud ?? null,
    longitud: raw.longitud ?? null,
    status: SHELTER_STATUS_FROM_BACKEND[raw.estado] ?? 'pendiente',
    requestDate: raw.fechaSolicitud ?? raw.fecha_creacion ?? raw.createdAt ?? new Date().toISOString(),
  }
}

export function mapShelterHistorialFromBackend(raw) {
  const rawAnimales = raw.animalesAdoptados ?? raw.animales_adoptados ?? []
  const animalesAdoptados = Array.isArray(rawAnimales)
    ? rawAnimales.map(mapAnimalFromBackend)
    : []
  return {
    refugioId: String(raw.refugioId ?? raw.refugio_id ?? ''),
    refugioNombre: raw.refugioNombre ?? raw.refugio_nombre ?? '',
    totalAnimales: Number(raw.totalAnimales ?? raw.total_animales ?? 0),
    totalAdopciones: Number(raw.totalAdopciones ?? raw.total_adopciones ?? 0),
    animalesAdoptados,
  }
}

const HOUSING_MAP = {
  'Departamento|No': 'DEPARTAMENTO_SIN_TERRAZA',
  'Departamento|Sí': 'DEPARTAMENTO_CON_TERRAZA',
  'Casa|No': 'CASA_SIN_PATIO',
  'Casa|Sí': 'CASA_CON_PATIO',
}
const HOUSING_REVERSE = {
  DEPARTAMENTO_SIN_TERRAZA: { housingType: 'Departamento', hasOutdoorSpace: 'No' },
  DEPARTAMENTO_CON_TERRAZA: { housingType: 'Departamento', hasOutdoorSpace: 'Sí' },
  CASA_SIN_PATIO: { housingType: 'Casa', hasOutdoorSpace: 'No' },
  CASA_CON_PATIO: { housingType: 'Casa', hasOutdoorSpace: 'Sí' },
}
const YESNO_MAP = { 'Sí': true, 'No': false }

const ADOPTION_STATUS_FROM_BACKEND = {
  PENDIENTE: 'pendiente',
  APROBADA: 'aprobada',
  RECHAZADA: 'rechazada',
  COMPLETADA: 'completada',
}

export function mapAdoptionToBackend(data) {
  return {
    animalId: Number(data.animalId),
    nombreCompleto: data.userName || data.nombreCompleto,
    email: data.email,
    numeroContacto: data.phone,
    direccion: data.address,
    nivelActividad: data.nivelActividad || 'MODERADO',
    horasSolo: Number(data.hoursAlone) || 0,
    cuidadoVacaciones: data.caretaker,
    tipoVivienda: HOUSING_MAP[`${data.housingType}|${data.hasOutdoorSpace}`] || data.housingType,
    descripcionEspacio: data.hasOutdoorSpace === 'Sí'
      ? (data.descripcionEspacio || 'La vivienda cuenta con espacio exterior.')
      : '',
    tieneNinos: YESNO_MAP[data.hasChildren] ?? data.hasChildren,
    tieneOtrasMascotas: YESNO_MAP[data.hasOtherPets] ?? data.hasOtherPets,
    detalleMascotas: data.hasOtherPets === 'Sí' ? (data.otherPetsDetail || '') : '',
  }
}

export function mapAdoptionFromBackend(raw) {
  const housing = HOUSING_REVERSE[raw.tipoVivienda] || { housingType: raw.tipoVivienda || '', hasOutdoorSpace: '' }
  return {
    id: String(raw.id ?? ''),
    animalId: String(raw.animalId ?? ''),
    animalName: raw.animalNombre ?? '',
    animalFoto: raw.animalFoto ?? null,
    shelterId: String(raw.refugioId ?? raw.shelterId ?? ''),
    shelterName: raw.refugioNombre ?? '',
    userId: String(raw.usuarioId ?? ''),
    userName: raw.nombreCompleto ?? raw.usuarioNombre ?? '',
    email: raw.email ?? raw.correo ?? '',
    phone: raw.numeroContacto ?? '',
    address: raw.direccion ?? '',
    region: raw.region ?? '',
    comuna: raw.comuna ?? '',
    housingType: housing.housingType,
    hasOutdoorSpace: housing.hasOutdoorSpace,
    hasChildren: raw.tieneNinos ?? false,
    childrenAges: raw.edadesNinos ?? '',
    hasOtherPets: raw.tieneOtrasMascotas ?? false,
    otherPetsDetail: raw.detalleMascotas ?? '',
    hoursAlone: raw.horasSolo ?? 0,
    caretaker: raw.cuidadoVacaciones ?? '',
    nivelActividad: raw.nivelActividad ?? '',
    descripcionEspacio: raw.descripcionEspacio ?? '',
    agreements: raw.acuerdos ?? [],
    signature: raw.firma ?? '',
    status: ADOPTION_STATUS_FROM_BACKEND[raw.estado] ?? 'pendiente',
    createdAt: raw.fechaCreacion ?? raw.createdAt ?? new Date().toISOString(),
  }
}

export function mapAlertToBackend(data) {
  return {
    titulo: data.title,
    descripcion: data.description || '',
    nivelUrgencia: data.urgencyLevel,
    refugioId: Number(data.shelterId),
  }
}

export function mapAlertFromBackend(raw) {
  const status = raw.activa ? 'activa' : 'resuelta'
  return {
    id: String(raw.id ?? ''),
    shelterId: String(raw.refugioId ?? ''),
    shelterName: raw.refugioNombre ?? '',
    title: raw.titulo ?? '',
    description: raw.descripcion ?? '',
    urgencyLevel: raw.nivelUrgencia ?? 'MEDIO',
    status,
    statusLabel: status === 'activa' ? 'Activa' : 'Resuelta',
    formattedDate: raw.createdAt ? new Date(raw.createdAt).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '',
    urgencyLabel: raw.nivelUrgencia === 'BAJO' ? 'Bajo' : raw.nivelUrgencia === 'MEDIO' ? 'Medio' : 'Urgente',
    tipoAyuda: raw.tipoAyuda ?? null,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  }
}

export function mapDashboardStatsFromBackend(raw) {
  if (!raw) {
    return {
      availableAnimals: 0, totalAdoptions: 0,
      pendingRequests: 0, approvedShelters: 0,
      totalUsers: 0,
    }
  }
  return {
    availableAnimals: raw.animalesDisponibles ?? raw.animales_disponibles ?? 0,
    totalAdoptions: raw.solicitudesAprobadas ?? raw.adopciones_concretadas ?? raw.totalAdoptions ?? 0,
    pendingRequests: raw.refugiosPendientes ?? raw.pendingRequests ?? 0,
    approvedShelters: raw.refugiosAprobados ?? raw.refugios_registrados ?? raw.approvedShelters ?? 0,
    totalUsers: raw.usuariosTotales ?? raw.voluntarios_activos ?? raw.totalUsers ?? 0,
  }
}

export function mapUserFromAdminBackend(raw) {
  const rawRoles = raw.rol || ['CIUDADANO']
  return {
    id: String(raw.id ?? ''),
    name: raw.nombre ?? raw.name ?? '',
    email: raw.email ?? '',
    roles: Array.isArray(rawRoles) ? rawRoles : [rawRoles],
    blocked: !(raw.activo ?? true),
    phone: raw.numero_contacto ?? raw.numeroContacto ?? '',
    location: raw.ubicacion ?? '',
    bio: raw.biografia ?? '',
    avatar: raw.fotoPerfil ?? raw.foto_perfil ?? null,
    createdAt: raw.fechaRegistro ?? raw.createdAt ?? new Date().toISOString(),
  }
}

export function mapUserToAdminBackend(data) {
  const body = {}
  if (data.name) body.nombre = data.name
  if (data.roles?.length > 0) body.rol = data.roles[0]
  if (data.phone) body.numeroContacto = data.phone
  if (data.location) body.ubicacion = data.location
  if (data.bio) body.biografia = data.bio
  return body
}

export function mapProfileFromBackend(raw) {
  const rawRoles = raw.rol ?? ['CIUDADANO']
  return {
    id: String(raw.id ?? ''),
    userId: String(raw.usuarioId ?? raw.userId ?? ''),
    name: raw.nombre ?? raw.name ?? '',
    email: raw.email ?? '',
    avatar: raw.foto_perfil ?? null,
    location: raw.ubicacion ?? raw.location ?? '',
    region: raw.region ?? '',
    comuna: raw.comuna ?? '',
    direccion: raw.direccion ?? '',
    phone: raw.numero_contacto ?? raw.telefono ?? raw.phone ?? '',
    bio: raw.biografia ?? raw.bio ?? '',
    joinDate: raw.fecha_registro ?? raw.joinDate ?? new Date().toISOString(),
    roles: Array.isArray(rawRoles) ? rawRoles : [rawRoles],
    shelterId: raw.refugio_id ? String(raw.refugio_id) : raw.refugioId ? String(raw.refugioId) : null,
  }
}

export function mapProfileToBackend(data) {
  return {
    nombre: data.name,
    region: data.region,
    comuna: data.comuna,
    direccion: data.direccion,
    numeroContacto: data.phone,
    biografia: data.bio,
  }
}

export function mapNotificacionFromBackend(raw) {
  return {
    id: String(raw.id ?? ''),
    tipo: raw.tipo ?? '',
    titulo: raw.titulo ?? '',
    mensaje: raw.mensaje ?? '',
    entidadRelacionadaId: raw.entidadRelacionadaId != null ? String(raw.entidadRelacionadaId) : null,
    leida: raw.leida ?? false,
    fechaCreacion: raw.fechaCreacion ?? new Date().toISOString(),
  }
}

export function mapSolicitudFromBackend(raw) {
  return {
    id: String(raw.id ?? ''),
    tipo: raw.tipo ?? raw.tipoSolicitud ?? '',
    nombre: raw.nombre ?? raw.nombreRefugio ?? raw.animalNombre ?? raw.titulo ?? '',
    solicitante: raw.nombreSolicitante ?? raw.nombreCompleto ?? raw.usuarioNombre ?? '',
    descripcion: raw.descripcion ?? raw.historia ?? '',
    direccion: raw.direccion ?? '',
    region: raw.region ?? '',
    fecha: raw.fechaSolicitud ?? raw.fechaCreacion ?? raw.createdAt ?? new Date().toISOString(),
    estado: raw.estado ?? 'pendiente',
    usuarioId: String(raw.usuarioId ?? raw.userId ?? ''),
  }
}

export function mapAlertaToVolunteerOpportunity(raw) {
  const HELP_TYPE_REVERSE_MAP = {
    'paseos': 'paseos',
    'limpiezas': 'limpieza',
    'transportes': 'transporte',
    'atenciones': 'atencion',
    'otros': 'otros'
  }
  return {
    id: String(raw.id ?? ''),
    shelterId: String(raw.refugioId ?? ''),
    shelterName: raw.refugioNombre || '',
    shelterLocation: raw.refugioUbicacion ?? '',
    title: raw.titulo ?? '',
    description: raw.descripcion ?? '',
    helpType: raw.tipoAyuda ? (HELP_TYPE_REVERSE_MAP[raw.tipoAyuda.toLowerCase()] || raw.tipoAyuda.toLowerCase()) : '',
    date: raw.fecha ?? '',
    requiredProfile: raw.perfilRequerido ?? '',
    status: raw.activa !== false ? 'abierta' : 'cerrada',
    urgencyLevel: raw.nivelUrgencia ?? 'MEDIO',
    createdAt: raw.createdAt ?? new Date().toISOString(),
  }
}

export function mapVolunteerOpportunityToAlerta(data) {
  const HELP_TYPE_MAP = {
    'paseos': 'PASEOS',
    'limpieza': 'LIMPIEZAS',
    'transporte': 'TRANSPORTES',
    'atencion': 'ATENCIONES',
    'otros': 'OTROS',
  }
  return {
    titulo: data.title,
    descripcion: data.description || '',
    nivelUrgencia: 'BAJO',
    refugioId: Number(data.shelterId),
    tipoAyuda: HELP_TYPE_MAP[data.helpType] || 'OTROS',
    fecha: data.date || '',
    perfilRequerido: data.requiredProfile || '',
  }
}

export function mapRespuestaToVolunteerApplication(raw) {
  return {
    id: String(raw.id ?? ''),
    opportunityId: String(raw.alertaId ?? ''),
    opportunityTitle: raw.alertaTitulo ?? '',
    shelterId: String(raw.refugioId ?? ''),
    shelterName: raw.refugioNombre ?? '',
    userId: String(raw.usuarioId ?? ''),
    userName: raw.usuarioNombre ?? '',
    helpType: raw.tipoAyuda ? raw.tipoAyuda.toLowerCase() : '',
    availability: raw.disponibilidad ?? '',
    message: raw.mensaje ?? '',
    estado: (raw.estado || 'ACTIVA').toLowerCase(),
    motivoCancelacion: raw.motivoCancelacion ?? null,
    fechaCancelacion: raw.fechaCancelacion ?? null,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  }
}

export function mapApplicationToRespuesta(data) {
  return {
    tipoAyuda: (data.helpType || 'OTROS').toUpperCase(),
    mensaje: data.message || '',
    disponibilidad: data.availability || '',
  }
}

export function mapApadrinamientoToSponsorship(raw) {
  return {
    id: String(raw.id ?? ''),
    animalId: String(raw.animalId ?? ''),
    animalName: raw.animalNombre ?? '',
    shelterId: String(raw.refugioId ?? ''),
    shelterName: raw.refugioNombre ?? '',
    userId: String(raw.padrinoId ?? ''),
    userName: raw.padrinoNombre ?? '',
    userEmail: raw.padrinoEmail ?? '',
    supportType: (raw.tipoApoyo ?? '').toLowerCase(),
    commitment: raw.compromiso ?? '',
    status: raw.activo !== false ? 'activo' : 'cancelado',
    createdAt: raw.fechaInicio ?? new Date().toISOString(),
  }
}

export function mapSponsorshipDataToApadrinarRequest(data) {
  return {
    animalId: Number(data.animalId),
    tipoApoyo: (data.supportType || 'OTRO').toUpperCase(),
    compromiso: data.commitment || '',
  }
}

export function mapAdoptionSolicitudFromBackend(raw) {
  const housing = HOUSING_REVERSE[raw.tipoVivienda] || { housingType: raw.tipoVivienda || '', hasOutdoorSpace: '' }
  return {
    id: String(raw.id ?? ''),
    estado: raw.estado ?? 'pendiente',
    fechaCreacion: raw.fechaCreacion ?? new Date().toISOString(),
    fechaActualizacion: raw.fechaActualizacion ?? null,
    animalId: String(raw.animalId ?? ''),
    animalName: raw.animalNombre ?? '',
    animalFoto: raw.animalFoto ?? null,
    adoptanteId: String(raw.adoptanteId ?? ''),
    refugioId: String(raw.refugioId ?? ''),
    refugioName: raw.refugioNombre ?? '',
    nombreCompleto: raw.nombreCompleto ?? '',
    email: raw.email ?? raw.correo ?? '',
    numeroContacto: raw.numeroContacto ?? '',
    direccion: raw.direccion ?? '',
    region: raw.region ?? '',
    comuna: raw.comuna ?? '',
    nivelActividad: raw.nivelActividad ?? '',
    horasSolo: raw.horasSolo ?? 0,
    cuidadoVacaciones: raw.cuidadoVacaciones ?? '',
    housingType: housing.housingType,
    hasOutdoorSpace: housing.hasOutdoorSpace,
    descripcionEspacio: raw.descripcionEspacio ?? '',
    tieneNinos: raw.tieneNinos ?? false,
    tieneOtrasMascotas: raw.tieneOtrasMascotas ?? false,
  }
}
