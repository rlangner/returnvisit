import type { AppLanguage, PersonStatus } from '../types/models';

export interface Translations {
  common: {
    appName: string;
    loading: string;
    cancel: string;
    close: string;
    save: string;
    saving: string;
    done: string;
    select: string;
    selectAll: string;
    clear: string;
    undo: string;
    unnamedContact: string;
    noAddressSaved: string;
    never: string;
    justNow: string;
    yesterday: string;
    minutesAgo: (n: number) => string;
    hoursAgo: (n: number) => string;
    daysAgo: (n: number) => string;
    personCount: (n: number) => string;
    recordCount: (n: number) => string;
    visitCount: (n: number) => string;
  };
  tabs: {
    people: string;
    map: string;
    data: string;
    addButton: string;
    addAriaLabel: string;
    primaryNav: string;
  };
  status: Record<PersonStatus, string>;
  filters: {
    active: string;
    all: string;
    filterByStatus: string;
  };
  people: {
    title: string;
    savedOnDevice: (n: number) => string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    clearSearch: string;
    showingCount: (n: number) => string;
    locateMe: string;
    sortAriaLabel: string;
    sortNearest: string;
    sortRecent: string;
    sortOldest: string;
    sortName: string;
    emptyTitle: string;
    emptyBodyPrefix: string;
    emptyBodySuffix: string;
    addFirstPerson: string;
    noMatchesTitle: string;
    noMatchesBody: string;
    showAllRecords: string;
    nextPrefix: string;
    selectedCount: (n: number) => string;
    copyJsonTitle: string;
    deleteSelectedTitle: string;
    confirmDeleteBatch: (n: number) => string;
    deleteConfirmButton: string;
    shareCount: (n: number) => string;
  };
  form: {
    editTitle: string;
    newTitle: string;
    locationSection: string;
    useGps: string;
    detectingGps: string;
    gpsUnavailable: string;
    gpsLockedLookup: string;
    addressFilledFromGps: string;
    gpsSavedNoAddress: string;
    gpsLocked: string;
    gettingFreshGps: string;
    gpsReadFailed: string;
    gpsUpdatedLookup: string;
    addressUpdatedFromGps: string;
    gpsUpdatedOffline: string;
    enterAddressPrompt: string;
    noMapMatches: string;
    mapPinPlaced: (addr: string) => string;
    selectMatchingAddress: string;
    addressLookupFailed: string;
    gpsCleared: string;
    invalidCoords: string;
    manualCoordsApplied: string;
    addressRefreshedFromPin: string;
    pinReverseFailed: string;
    pinAdjusted: string;
    requireOneField: string;
    streetAddress: string;
    streetAddressPlaceholder: string;
    pinButton: string;
    pinButtonTitle: string;
    aptUnitDoor: string;
    aptPlaceholder: string;
    gpsLatLng: string;
    hideMapPicker: string;
    adjustPinOnMap: string;
    refreshAddressFromPin: string;
    miniMapHint: string;
    personDetailsSection: string;
    nameOptional: string;
    namePlaceholder: string;
    statusLabel: string;
    aboutLabel: string;
    aboutPlaceholder: string;
    bestTimeLabel: string;
    bestTimePlaceholder: string;
    initialVisitSection: string;
    dateTimeLabel: string;
    discussedLabel: string;
    discussedPlaceholder: string;
    nextTopicLabel: string;
    nextTopicPlaceholder: string;
    saveChanges: string;
    saveReturnVisit: string;
  };
  detail: {
    away: (dist: string) => string;
    editRecord: string;
    logVisit: string;
    oneTapNotHome: string;
    editVisitTitle: string;
    logNewVisitTitle: string;
    dateTime: string;
    visitOutcome: string;
    outcomeSpoke: string;
    outcomeNotHome: string;
    discussionNotes: string;
    discussionPlaceholder: string;
    nextTopic: string;
    nextTopicPlaceholder: string;
    updateStatus: string;
    saveVisitChanges: string;
    saveVisit: string;
    locationAndProfile: string;
    bestTimePrefix: string;
    directions: string;
    viewOnMap: string;
    shareJson: string;
    copyJson: string;
    visitHistory: (n: number) => string;
    noVisitsYet: string;
    visitBadge: string;
    notHomeBadge: string;
    editVisitAria: string;
    deleteVisitAria: string;
    stoppedByNoAnswer: string;
    noDiscussionNotes: string;
    nextTopicPrefix: string;
    deletePersonRecord: string;
    deleteConfirmText: (visits: number) => string;
    yesDelete: string;
  };
  map: {
    layerModeAria: string;
    pins: string;
    heatmap: string;
    both: string;
    centerOnMe: string;
    fitAllPins: string;
    nearbyAria: string;
    closestToYou: string;
    mappedReturnVisits: string;
    closestSummary: (name: string, dist: string) => string;
    pinnedCount: (n: number) => string;
    locate: string;
    noGeoMatches: string;
    missingGpsParenthetical: (n: number) => string;
    missingGpsFooter: (n: number) => string;
    topClosestTitle: (rank: number) => string;
    rankTitle: (rank: number) => string;
    panToPin: string;
    directionsAppleMaps: string;
  };
  data: {
    title: string;
    subtitle: string;
    statPeople: string;
    statVisits: string;
    statMapPins: string;
    backupSection: string;
    lastBackup: (rel: string) => string;
    backupReminder: string;
    exportFullBackup: string;
    importJson: string;
    copyAllJson: string;
    storageIndexedDb: string;
    storagePersistedSuffix: string;
    storageAddHomeSuffix: string;
    languageTitle: string;
    languageSubtitle: string;
    unitsTitle: string;
    unitsSubtitle: string;
    appearanceTitle: string;
    appearanceSubtitle: string;
    themeAuto: string;
    themeLight: string;
    themeDark: string;
    tryItOutTitle: string;
    tryItOutDesc: string;
    loadSampleButton: string;
    tipsTitle: string;
    tipInstallLabel: string;
    tipInstallBodyBeforeShare: string;
    tipInstallShare: string;
    tipInstallMiddle: string;
    tipInstallAddHome: string;
    tipShareLabel: string;
    tipShareBodyBeforeEm: string;
    tipShareEm: string;
    tipShareBodyAfterEm: string;
    tipImportLabel: string;
    tipImportBodyBeforeCode: string;
    tipImportBodyMiddle: string;
    tipImportAction: string;
    tipImportBodyEnd: string;
  };
  importModal: {
    title: string;
    step1Title: string;
    chooseJsonFile: string;
    paste: string;
    loadedFile: string;
    pasteLabel: string;
    readFileError: string;
    step2Title: (n: number) => string;
    statNewPeople: string;
    statExistingMatch: string;
    statMergedVisits: string;
    smartMergeTitle: string;
    smartMergeDesc: string;
    replaceAllTitle: string;
    replaceAllDesc: (existingCount: number) => string;
    replaceWarning: (existingCount: number) => string;
    badgeMergeVisits: (n: number) => string;
    badgeMatchUpdate: string;
    badgeNew: (visits: number) => string;
    importing: string;
    confirmReplace: (n: number) => string;
    confirmMerge: (n: number) => string;
  };
  toasts: {
    recordUpdated: string;
    returnVisitSaved: string;
    recordDeleted: string;
    deletedRecords: (n: number) => string;
    loggedNotHome: string;
    sharedRecords: (n: number) => string;
    downloadedRecords: (n: number) => string;
    copiedJson: (n: number) => string;
    copyFailed: string;
    restoredRecords: (n: number) => string;
    mergedRecords: (n: number) => string;
    loadedSample: string;
  };
  geoErrors: {
    notSupported: string;
    generic: string;
    permissionDenied: string;
    positionUnavailable: string;
    timeout: string;
    offlineGeocode: string;
    geocodeServiceError: string;
  };
}

const en: Translations = {
  common: {
    appName: 'Return Visit',
    loading: 'Loading Return Visit…',
    cancel: 'Cancel',
    close: 'Close',
    save: 'Save',
    saving: 'Saving…',
    done: 'Done',
    select: 'Select',
    selectAll: 'Select All',
    clear: 'Clear',
    undo: 'Undo',
    unnamedContact: 'Unnamed Contact',
    noAddressSaved: 'No address saved',
    never: 'Never',
    justNow: 'Just now',
    yesterday: 'Yesterday',
    minutesAgo: (n) => `${n}m ago`,
    hoursAgo: (n) => `${n}h ago`,
    daysAgo: (n) => `${n}d ago`,
    personCount: (n) => (n === 1 ? '1 person' : `${n} people`),
    recordCount: (n) => (n === 1 ? '1 record' : `${n} records`),
    visitCount: (n) => (n === 1 ? '1 visit' : `${n} visits`),
  },
  tabs: {
    people: 'People',
    map: 'Map',
    data: 'Data',
    addButton: 'Add',
    addAriaLabel: 'Add return visit',
    primaryNav: 'Primary navigation',
  },
  status: {
    interested: 'Interested',
    follow_up: 'Follow-up',
    not_home: 'Not Home',
    archived: 'Archived',
  },
  filters: {
    active: 'Active',
    all: 'All',
    filterByStatus: 'Filter by status',
  },
  people: {
    title: 'Return Visits',
    savedOnDevice: (n) => `${n} ${n === 1 ? 'person' : 'people'} saved on this device`,
    searchPlaceholder: 'Search name, address, notes, next topic…',
    searchAriaLabel: 'Search records',
    clearSearch: 'Clear search',
    showingCount: (n) => `Showing ${n} ${n === 1 ? 'record' : 'records'}`,
    locateMe: 'Locate Me',
    sortAriaLabel: 'Sort records',
    sortNearest: 'Sort: Nearest',
    sortRecent: 'Sort: Most Recent',
    sortOldest: 'Sort: Needs Follow-up (Oldest)',
    sortName: 'Sort: Name (A–Z)',
    emptyTitle: 'No return visits yet',
    emptyBodyPrefix: 'Tap ',
    emptyBodySuffix:
      ' right after knocking on a door to auto-fill their address from GPS, jot down notes, and log your visit time.',
    addFirstPerson: 'Add First Person',
    noMatchesTitle: 'No matching records',
    noMatchesBody: 'Try clearing your search or switching the status filter.',
    showAllRecords: 'Show All Records',
    nextPrefix: 'Next: ',
    selectedCount: (n) => `${n} selected`,
    copyJsonTitle: 'Copy JSON',
    deleteSelectedTitle: 'Delete selected',
    confirmDeleteBatch: (n) => `Delete ${n} ${n === 1 ? 'record' : 'records'}?`,
    deleteConfirmButton: 'Delete',
    shareCount: (n) => `Share (${n})`,
  },
  form: {
    editTitle: 'Edit Record',
    newTitle: 'New Return Visit',
    locationSection: 'Location & Address',
    useGps: 'Use GPS',
    detectingGps: 'Detecting current GPS location…',
    gpsUnavailable: 'GPS unavailable — type an address or enter coordinates manually.',
    gpsLockedLookup: 'GPS locked. Looking up street address…',
    addressFilledFromGps: 'Address filled from GPS. Edit house # or drag pin if needed.',
    gpsSavedNoAddress:
      'GPS saved. Address lookup unavailable (offline or no street match) — type address if known.',
    gpsLocked: 'GPS locked.',
    gettingFreshGps: 'Getting fresh GPS fix…',
    gpsReadFailed: 'Could not read GPS. Check Location Services or enter manually.',
    gpsUpdatedLookup: 'GPS updated. Looking up street address…',
    addressUpdatedFromGps: 'Address updated from current GPS.',
    gpsUpdatedOffline: 'GPS coordinates updated (offline or no street match).',
    enterAddressPrompt: 'Enter a street address to look up on the map.',
    noMapMatches: 'No map matches found for that address. Try adding city/state or drop a pin.',
    mapPinPlaced: (addr) => `Map pin placed at: ${addr}`,
    selectMatchingAddress: 'Select the matching address below to place the map pin:',
    addressLookupFailed: 'Address lookup failed.',
    gpsCleared: 'GPS coordinates cleared.',
    invalidCoords: 'Invalid GPS coordinates. Use format like: 37.7749, -122.4194',
    manualCoordsApplied: 'Manual GPS coordinates applied.',
    addressRefreshedFromPin: 'Address refreshed from pin location.',
    pinReverseFailed: 'Could not look up address for this pin (offline or no street match).',
    pinAdjusted: 'Pin adjusted. Tap "Refresh Address" if you want to update the street address.',
    requireOneField: 'Add at least a name, address, GPS location, or note.',
    streetAddress: 'Street Address',
    streetAddressPlaceholder: '123 Oak St, Springfield',
    pinButton: 'Pin',
    pinButtonTitle: 'Find address on map',
    aptUnitDoor: 'Apt / Unit / Door',
    aptPlaceholder: 'Apt 2B, Blue door',
    gpsLatLng: 'GPS (Lat, Lng)',
    hideMapPicker: 'Hide Map Pin Picker',
    adjustPinOnMap: 'Adjust Pin on Map',
    refreshAddressFromPin: 'Refresh Address from Pin',
    miniMapHint: 'Tap the map or drag the blue pin to mark the exact house.',
    personDetailsSection: 'Person Details',
    nameOptional: 'Name (optional)',
    namePlaceholder: "Leave blank if they didn't share their name",
    statusLabel: 'Status',
    aboutLabel: 'About Person / House',
    aboutPlaceholder:
      'Helpful details to remember them (e.g., friendly retired teacher, red porch, has two dogs)…',
    bestTimeLabel: 'Best Time to Visit',
    bestTimePlaceholder: 'e.g., Saturday mornings, weekdays after 5pm',
    initialVisitSection: 'Visit #1 (Logged Automatically)',
    dateTimeLabel: 'Date & Time',
    discussedLabel: 'What We Discussed',
    discussedPlaceholder: 'Key points from your conversation…',
    nextTopicLabel: 'Next Topic / Follow-up Question',
    nextTopicPlaceholder: 'What to bring up on the next visit',
    saveChanges: 'Save Changes',
    saveReturnVisit: 'Save Return Visit',
  },
  detail: {
    away: (dist) => `${dist} away`,
    editRecord: 'Edit record',
    logVisit: 'Log Visit',
    oneTapNotHome: '1-Tap Not Home',
    editVisitTitle: 'Edit Visit',
    logNewVisitTitle: 'Log New Visit',
    dateTime: 'Date & Time',
    visitOutcome: 'Visit Outcome',
    outcomeSpoke: 'Spoke / Visit',
    outcomeNotHome: 'Not Home',
    discussionNotes: 'Discussion Notes',
    discussionPlaceholder: 'What did you talk about?',
    nextTopic: 'Next Topic',
    nextTopicPlaceholder: 'What to follow up on next time',
    updateStatus: 'Update Person Status',
    saveVisitChanges: 'Save Visit Changes',
    saveVisit: 'Save Visit',
    locationAndProfile: 'Location & Profile',
    bestTimePrefix: 'Best time: ',
    directions: 'Directions',
    viewOnMap: 'View on Map',
    shareJson: 'Share JSON',
    copyJson: 'Copy JSON',
    visitHistory: (n) => `Visit History (${n})`,
    noVisitsYet: 'No visits logged yet.',
    visitBadge: 'Visit',
    notHomeBadge: 'Not Home',
    editVisitAria: 'Edit visit',
    deleteVisitAria: 'Delete visit',
    stoppedByNoAnswer: 'Stopped by — no answer.',
    noDiscussionNotes: 'No discussion notes added.',
    nextTopicPrefix: 'Next topic:',
    deletePersonRecord: 'Delete Person Record',
    deleteConfirmText: (visits) =>
      `Delete this person and all ${visits} logged ${visits === 1 ? 'visit' : 'visits'}? This cannot be undone.`,
    yesDelete: 'Yes, Delete',
  },
  map: {
    layerModeAria: 'Map layer mode',
    pins: 'Pins',
    heatmap: 'Heatmap',
    both: 'Both',
    centerOnMe: 'Center on my location',
    fitAllPins: 'Fit all pins',
    nearbyAria: 'Nearby return visits',
    closestToYou: 'Closest to You',
    mappedReturnVisits: 'Mapped Return Visits',
    closestSummary: (name, dist) => `Closest: ${name} (${dist})`,
    pinnedCount: (n) => `${n} pinned on map`,
    locate: 'Locate',
    noGeoMatches: 'No people with GPS coordinates match this filter yet.',
    missingGpsParenthetical: (n) =>
      ` (${n} ${n === 1 ? 'record' : 'records'} missing GPS pin.)`,
    missingGpsFooter: (n) =>
      `${n} active ${n === 1 ? 'record has' : 'records have'} no GPS pin yet.`,
    topClosestTitle: (rank) => `Top ${rank} closest`,
    rankTitle: (rank) => `Rank ${rank}`,
    panToPin: 'Pan to pin',
    directionsAppleMaps: 'Directions in Apple Maps',
  },
  data: {
    title: 'Data & Settings',
    subtitle: 'All records stay locally on this device in portable JSON format',
    statPeople: 'People',
    statVisits: 'Visits',
    statMapPins: 'Map Pins',
    backupSection: 'JSON Backup & Sharing',
    lastBackup: (rel) => `Last backup: ${rel}`,
    backupReminder:
      'Tip: Export a JSON backup to Files / iCloud Drive periodically so your records are safe if you switch phones or clear Safari data.',
    exportFullBackup: 'Export / AirDrop Full Backup (.json)',
    importJson: 'Import JSON',
    copyAllJson: 'Copy All JSON',
    storageIndexedDb: 'On-device IndexedDB storage',
    storagePersistedSuffix: ' (persistent storage granted).',
    storageAddHomeSuffix: '. Add to iPhone Home Screen for best persistence.',
    languageTitle: 'Language / Idioma',
    languageSubtitle: 'Switch interface between English and Spanish',
    unitsTitle: 'Distance Units',
    unitsSubtitle: 'Used for proximity badges & Nearby list',
    appearanceTitle: 'Appearance',
    appearanceSubtitle: 'Light mode is high-contrast for outdoors',
    themeAuto: 'Auto',
    themeLight: 'Light',
    themeDark: 'Dark',
    tryItOutTitle: 'Try It Out',
    tryItOutDesc:
      'Want to preview the proximity map, heatmap, and JSON sharing right away? Load 5 sample return visits near your current location (or default area).',
    loadSampleButton: 'Load Sample Return Visits',
    tipsTitle: 'iPhone Setup & AirDrop Tips',
    tipInstallLabel: 'Install as an App:',
    tipInstallBodyBeforeShare: ' Open this page in Safari on your iPhone, tap the ',
    tipInstallShare: 'Share',
    tipInstallMiddle: ' button, and choose ',
    tipInstallAddHome: 'Add to Home Screen',
    tipShareLabel: 'Share via AirDrop or Messages:',
    tipShareBodyBeforeEm: ' Tap ',
    tipShareEm: 'Share JSON',
    tipShareBodyAfterEm:
      ' on any person, select a batch on the People tab, or export a full backup above. The iPhone Share Sheet opens directly to AirDrop, Messages, and Files.',
    tipImportLabel: 'Importing a received file:',
    tipImportBodyBeforeCode: ' Save the AirDropped or texted ',
    tipImportBodyMiddle: ' file to Files, then tap ',
    tipImportAction: 'Import JSON',
    tipImportBodyEnd: ' here to preview and Smart Merge it.',
  },
  importModal: {
    title: 'Import Shared JSON',
    step1Title: '1. Load JSON File or Paste Text',
    chooseJsonFile: 'Choose .json File',
    paste: 'Paste',
    loadedFile: 'Loaded file:',
    pasteLabel: 'Or paste JSON from Messages',
    readFileError: 'Could not read the selected file.',
    step2Title: (n) => `2. Preview (${n} Found)`,
    statNewPeople: 'New People',
    statExistingMatch: 'Existing Match',
    statMergedVisits: 'Merged Visits',
    smartMergeTitle: 'Smart Merge (Recommended)',
    smartMergeDesc:
      'Adds new people and merges visit logs for matching records without deleting existing data.',
    replaceAllTitle: 'Replace All Existing Data',
    replaceAllDesc: (count) =>
      `Overwrites all ${count} records currently on this device (best for restoring a full backup).`,
    replaceWarning: (count) =>
      `This will permanently replace your current ${count} local ${count === 1 ? 'record' : 'records'}.`,
    badgeMergeVisits: (n) => `Merge (+${n} visits)`,
    badgeMatchUpdate: 'Match (update)',
    badgeNew: (visits) => `New (${visits}v)`,
    importing: 'Importing…',
    confirmReplace: (n) => `Replace All (${n})`,
    confirmMerge: (n) => `Merge ${n} ${n === 1 ? 'Record' : 'Records'}`,
  },
  toasts: {
    recordUpdated: 'Record updated',
    returnVisitSaved: 'Return visit saved',
    recordDeleted: 'Record deleted',
    deletedRecords: (n) => `Deleted ${n} ${n === 1 ? 'record' : 'records'}`,
    loggedNotHome: 'Logged "Not Home" visit',
    sharedRecords: (n) =>
      `Shared ${n} ${n === 1 ? 'record' : 'records'} via JSON`,
    downloadedRecords: (n) =>
      `Downloaded JSON (${n} ${n === 1 ? 'record' : 'records'})`,
    copiedJson: (n) =>
      `Copied JSON for ${n} ${n === 1 ? 'record' : 'records'}`,
    copyFailed: 'Could not copy to clipboard',
    restoredRecords: (n) =>
      `Restored ${n} ${n === 1 ? 'record' : 'records'}`,
    mergedRecords: (n) =>
      `Merged ${n} ${n === 1 ? 'record' : 'records'}`,
    loadedSample: 'Loaded 5 sample return visits',
  },
  geoErrors: {
    notSupported: 'Geolocation is not supported on this device.',
    generic: 'Could not get your location.',
    permissionDenied:
      'Location access was denied. Enable Location Services for Safari in iPhone Settings.',
    positionUnavailable: 'Current GPS location is unavailable right now.',
    timeout:
      'Location lookup timed out. Try again outdoors or enter the address manually.',
    offlineGeocode: 'Offline: connect to the internet to look up an address.',
    geocodeServiceError: 'Address lookup service returned an error. Try again shortly.',
  },
};

const es: Translations = {
  common: {
    appName: 'Revisitas',
    loading: 'Cargando Revisitas…',
    cancel: 'Cancelar',
    close: 'Cerrar',
    save: 'Guardar',
    saving: 'Guardando…',
    done: 'Listo',
    select: 'Seleccionar',
    selectAll: 'Seleccionar todo',
    clear: 'Limpiar',
    undo: 'Deshacer',
    unnamedContact: 'Contacto sin nombre',
    noAddressSaved: 'Sin dirección guardada',
    never: 'Nunca',
    justNow: 'Ahora mismo',
    yesterday: 'Ayer',
    minutesAgo: (n) => `hace ${n} min`,
    hoursAgo: (n) => `hace ${n} h`,
    daysAgo: (n) => `hace ${n} d`,
    personCount: (n) => (n === 1 ? '1 persona' : `${n} personas`),
    recordCount: (n) => (n === 1 ? '1 registro' : `${n} registros`),
    visitCount: (n) => (n === 1 ? '1 visita' : `${n} visitas`),
  },
  tabs: {
    people: 'Personas',
    map: 'Mapa',
    data: 'Datos',
    addButton: 'Añadir',
    addAriaLabel: 'Añadir revisita',
    primaryNav: 'Navegación principal',
  },
  status: {
    interested: 'Interesado',
    follow_up: 'Seguimiento',
    not_home: 'No en casa',
    archived: 'Archivado',
  },
  filters: {
    active: 'Activos',
    all: 'Todos',
    filterByStatus: 'Filtrar por estado',
  },
  people: {
    title: 'Revisitas',
    savedOnDevice: (n) =>
      `${n} ${n === 1 ? 'persona guardada' : 'personas guardadas'} en este dispositivo`,
    searchPlaceholder: 'Buscar nombre, dirección, notas, próximo tema…',
    searchAriaLabel: 'Buscar registros',
    clearSearch: 'Borrar búsqueda',
    showingCount: (n) => `Mostrando ${n} ${n === 1 ? 'registro' : 'registros'}`,
    locateMe: 'Ubicarme',
    sortAriaLabel: 'Ordenar registros',
    sortNearest: 'Orden: Más cercanos',
    sortRecent: 'Orden: Más recientes',
    sortOldest: 'Orden: Pendientes (más antiguos)',
    sortName: 'Orden: Nombre (A–Z)',
    emptyTitle: 'Aún no hay revisitas',
    emptyBodyPrefix: 'Toca ',
    emptyBodySuffix:
      ' justo después de hablar con alguien para completar su dirección por GPS, anotar detalles y registrar la fecha y hora.',
    addFirstPerson: 'Añadir primera persona',
    noMatchesTitle: 'Sin resultados',
    noMatchesBody: 'Prueba a borrar tu búsqueda o cambiar el filtro de estado.',
    showAllRecords: 'Mostrar todos',
    nextPrefix: 'Próximo tema: ',
    selectedCount: (n) => `${n} ${n === 1 ? 'seleccionado' : 'seleccionados'}`,
    copyJsonTitle: 'Copiar JSON',
    deleteSelectedTitle: 'Eliminar seleccionados',
    confirmDeleteBatch: (n) => `¿Eliminar ${n} ${n === 1 ? 'registro' : 'registros'}?`,
    deleteConfirmButton: 'Eliminar',
    shareCount: (n) => `Compartir (${n})`,
  },
  form: {
    editTitle: 'Editar registro',
    newTitle: 'Nueva revisita',
    locationSection: 'Ubicación y dirección',
    useGps: 'Usar GPS',
    detectingGps: 'Detectando ubicación GPS actual…',
    gpsUnavailable: 'GPS no disponible — escribe la dirección o coordenadas manualmente.',
    gpsLockedLookup: 'GPS obtenido. Buscando dirección…',
    addressFilledFromGps:
      'Dirección completada por GPS. Edita el número o mueve el pin si es necesario.',
    gpsSavedNoAddress:
      'GPS guardado. Búsqueda de dirección no disponible (sin conexión o sin resultado) — escríbela si la sabes.',
    gpsLocked: 'GPS fijado.',
    gettingFreshGps: 'Obteniendo señal GPS actualizada…',
    gpsReadFailed:
      'No se pudo leer el GPS. Revisa los permisos de ubicación o ingrésalo manualmente.',
    gpsUpdatedLookup: 'GPS actualizado. Buscando dirección…',
    addressUpdatedFromGps: 'Dirección actualizada con el GPS actual.',
    gpsUpdatedOffline: 'Coordenadas GPS actualizadas (sin conexión o sin resultado).',
    enterAddressPrompt: 'Ingresa una dirección para buscarla en el mapa.',
    noMapMatches:
      'No se encontraron coincidencias en el mapa. Prueba añadiendo ciudad/estado o coloca el pin.',
    mapPinPlaced: (addr) => `Pin colocado en: ${addr}`,
    selectMatchingAddress: 'Selecciona la dirección correcta abajo para colocar el pin:',
    addressLookupFailed: 'No se pudo buscar la dirección.',
    gpsCleared: 'Coordenadas GPS borradas.',
    invalidCoords: 'Coordenadas GPS inválidas. Usa el formato: 40.8101, -73.9265',
    manualCoordsApplied: 'Coordenadas GPS aplicadas manualmente.',
    addressRefreshedFromPin: 'Dirección actualizada según la posición del pin.',
    pinReverseFailed:
      'No se pudo obtener la dirección para este pin (sin conexión o sin resultado).',
    pinAdjusted:
      'Pin ajustado. Toca "Actualizar dirección" si deseas actualizar el texto de la dirección.',
    requireOneField: 'Agrega al menos un nombre, dirección, ubicación GPS o nota.',
    streetAddress: 'Dirección',
    streetAddressPlaceholder: '300 E 138th St, Bronx, NY',
    pinButton: 'Pin',
    pinButtonTitle: 'Buscar dirección en el mapa',
    aptUnitDoor: 'Apto / Unidad / Puerta',
    aptPlaceholder: 'Apto 2B, puerta azul',
    gpsLatLng: 'GPS (Lat, Lng)',
    hideMapPicker: 'Ocultar mapa de pin',
    adjustPinOnMap: 'Ajustar pin en el mapa',
    refreshAddressFromPin: 'Actualizar dirección desde el pin',
    miniMapHint: 'Toca el mapa o arrastra el pin azul para marcar el edificio exacto.',
    personDetailsSection: 'Detalles de la persona',
    nameOptional: 'Nombre (opcional)',
    namePlaceholder: 'Déjalo vacío si no dio su nombre',
    statusLabel: 'Estado',
    aboutLabel: 'Sobre la persona / vivienda',
    aboutPlaceholder:
      'Detalles útiles para recordarla (ej. señora amable, puerta roja, vive con su familia)…',
    bestTimeLabel: 'Mejor horario para visitar',
    bestTimePlaceholder: 'ej. Sábados por la mañana, entre semana después de las 5pm',
    initialVisitSection: 'Visita #1 (registrada automáticamente)',
    dateTimeLabel: 'Fecha y hora',
    discussedLabel: 'De qué hablamos',
    discussedPlaceholder: 'Puntos clave de la conversación…',
    nextTopicLabel: 'Próximo tema / pregunta pendiente',
    nextTopicPlaceholder: 'Qué comentar en la siguiente visita',
    saveChanges: 'Guardar cambios',
    saveReturnVisit: 'Guardar revisita',
  },
  detail: {
    away: (dist) => `a ${dist}`,
    editRecord: 'Editar registro',
    logVisit: 'Registrar visita',
    oneTapNotHome: 'No en casa (1 toque)',
    editVisitTitle: 'Editar visita',
    logNewVisitTitle: 'Registrar nueva visita',
    dateTime: 'Fecha y hora',
    visitOutcome: 'Resultado',
    outcomeSpoke: 'Conversación / Visita',
    outcomeNotHome: 'No en casa',
    discussionNotes: 'Notas de la conversación',
    discussionPlaceholder: '¿De qué hablaron?',
    nextTopic: 'Próximo tema',
    nextTopicPlaceholder: 'Qué tratar en la próxima visita',
    updateStatus: 'Actualizar estado',
    saveVisitChanges: 'Guardar cambios',
    saveVisit: 'Guardar visita',
    locationAndProfile: 'Ubicación y perfil',
    bestTimePrefix: 'Mejor horario: ',
    directions: 'Cómo llegar',
    viewOnMap: 'Ver en el mapa',
    shareJson: 'Compartir JSON',
    copyJson: 'Copiar JSON',
    visitHistory: (n) => `Historial de visitas (${n})`,
    noVisitsYet: 'Aún no hay visitas registradas.',
    visitBadge: 'Visita',
    notHomeBadge: 'No en casa',
    editVisitAria: 'Editar visita',
    deleteVisitAria: 'Eliminar visita',
    stoppedByNoAnswer: 'Pasé — no contestaron.',
    noDiscussionNotes: 'Sin notas de conversación.',
    nextTopicPrefix: 'Próximo tema:',
    deletePersonRecord: 'Eliminar registro',
    deleteConfirmText: (visits) =>
      `¿Eliminar a esta persona y sus ${visits} ${visits === 1 ? 'visita registrada' : 'visitas registradas'}? Esta acción no se puede deshacer.`,
    yesDelete: 'Sí, eliminar',
  },
  map: {
    layerModeAria: 'Modo de capa del mapa',
    pins: 'Pines',
    heatmap: 'Mapa de calor',
    both: 'Ambos',
    centerOnMe: 'Centrar en mi ubicación',
    fitAllPins: 'Mostrar todos los pines',
    nearbyAria: 'Revisitas cercanas',
    closestToYou: 'Más cercanos a ti',
    mappedReturnVisits: 'Revisitas en el mapa',
    closestSummary: (name, dist) => `Más cercano: ${name} (${dist})`,
    pinnedCount: (n) => `${n} en el mapa`,
    locate: 'Ubicar',
    noGeoMatches: 'Ninguna persona con GPS coincide con este filtro todavía.',
    missingGpsParenthetical: (n) =>
      ` (${n} ${n === 1 ? 'registro sin' : 'registros sin'} pin GPS.)`,
    missingGpsFooter: (n) =>
      `${n} ${n === 1 ? 'registro activo aún no tiene' : 'registros activos aún no tienen'} pin GPS.`,
    topClosestTitle: (rank) => `Top ${rank} más cercano`,
    rankTitle: (rank) => `Posición ${rank}`,
    panToPin: 'Ir al pin',
    directionsAppleMaps: 'Cómo llegar en Apple Maps',
  },
  data: {
    title: 'Datos y ajustes',
    subtitle: 'Todos los registros se guardan localmente en tu dispositivo en formato JSON',
    statPeople: 'Personas',
    statVisits: 'Visitas',
    statMapPins: 'Pines',
    backupSection: 'Copia de seguridad y envío JSON',
    lastBackup: (rel) => `Última copia: ${rel}`,
    backupReminder:
      'Consejo: Exporta una copia JSON a Archivos / iCloud Drive de vez en cuando para no perder tus datos si cambias de iPhone o borras los datos de Safari.',
    exportFullBackup: 'Exportar / AirDrop copia completa (.json)',
    importJson: 'Importar JSON',
    copyAllJson: 'Copiar todo el JSON',
    storageIndexedDb: 'Almacenamiento local IndexedDB',
    storagePersistedSuffix: ' (almacenamiento persistente activo).',
    storageAddHomeSuffix: '. Añádela a la pantalla de inicio del iPhone para mayor estabilidad.',
    languageTitle: 'Idioma / Language',
    languageSubtitle: 'Cambia la interfaz entre inglés y español',
    unitsTitle: 'Unidades de distancia',
    unitsSubtitle: 'Usadas en etiquetas de distancia y lista Cercanos',
    appearanceTitle: 'Apariencia',
    appearanceSubtitle: 'El modo claro ofrece mayor contraste al aire libre',
    themeAuto: 'Auto',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    tryItOutTitle: 'Probar la app',
    tryItOutDesc:
      '¿Quieres probar el mapa, mapa de calor y envío JSON ahora? Carga 5 revisitas de ejemplo cerca de tu ubicación actual.',
    loadSampleButton: 'Cargar revisitas de ejemplo',
    tipsTitle: 'Consejos para iPhone y AirDrop',
    tipInstallLabel: 'Instalar como app:',
    tipInstallBodyBeforeShare: ' Abre esta página en Safari en tu iPhone, toca el botón ',
    tipInstallShare: 'Compartir',
    tipInstallMiddle: ' y elige ',
    tipInstallAddHome: 'Añadir a pantalla de inicio',
    tipShareLabel: 'Compartir por AirDrop o Mensajes:',
    tipShareBodyBeforeEm: ' Toca ',
    tipShareEm: 'Compartir JSON',
    tipShareBodyAfterEm:
      ' en cualquier persona, selecciona varias en la pestaña Personas o exporta una copia completa arriba. Se abrirá el menú nativo del iPhone para AirDrop, Mensajes y Archivos.',
    tipImportLabel: 'Importar un archivo recibido:',
    tipImportBodyBeforeCode: ' Guarda el archivo ',
    tipImportBodyMiddle: ' recibido en Archivos y luego toca ',
    tipImportAction: 'Importar JSON',
    tipImportBodyEnd: ' aquí para previsualizarlo y combinarlo con Fusión inteligente.',
  },
  importModal: {
    title: 'Importar JSON compartido',
    step1Title: '1. Cargar archivo JSON o pegar texto',
    chooseJsonFile: 'Elegir archivo .json',
    paste: 'Pegar',
    loadedFile: 'Archivo cargado:',
    pasteLabel: 'O pega el JSON desde Mensajes',
    readFileError: 'No se pudo leer el archivo seleccionado.',
    step2Title: (n) => `2. Vista previa (${n} ${n === 1 ? 'encontrado' : 'encontrados'})`,
    statNewPeople: 'Nuevas personas',
    statExistingMatch: 'Coincidencias',
    statMergedVisits: 'Visitas a unir',
    smartMergeTitle: 'Fusión inteligente (Recomendado)',
    smartMergeDesc:
      'Añade personas nuevas y combina historiales de visitas de registros existentes sin perder datos.',
    replaceAllTitle: 'Reemplazar todos los datos',
    replaceAllDesc: (count) =>
      `Sobrescribe los ${count} registros actuales en este dispositivo (ideal para restaurar una copia completa).`,
    replaceWarning: (count) =>
      `Esto reemplazará permanentemente tus ${count} ${count === 1 ? 'registro local actual' : 'registros locales actuales'}.`,
    badgeMergeVisits: (n) => `Unir (+${n} visitas)`,
    badgeMatchUpdate: 'Coincide (actualizar)',
    badgeNew: (visits) => `Nuevo (${visits}v)`,
    importing: 'Importando…',
    confirmReplace: (n) => `Reemplazar todo (${n})`,
    confirmMerge: (n) => `Combinar ${n} ${n === 1 ? 'registro' : 'registros'}`,
  },
  toasts: {
    recordUpdated: 'Registro actualizado',
    returnVisitSaved: 'Revisita guardada',
    recordDeleted: 'Registro eliminado',
    deletedRecords: (n) =>
      `${n} ${n === 1 ? 'registro eliminado' : 'registros eliminados'}`,
    loggedNotHome: 'Visita "No en casa" registrada',
    sharedRecords: (n) =>
      `${n} ${n === 1 ? 'registro compartido' : 'registros compartidos'} en JSON`,
    downloadedRecords: (n) =>
      `JSON descargado (${n} ${n === 1 ? 'registro' : 'registros'})`,
    copiedJson: (n) =>
      `JSON copiado (${n} ${n === 1 ? 'registro' : 'registros'})`,
    copyFailed: 'No se pudo copiar al portapapeles',
    restoredRecords: (n) =>
      `${n} ${n === 1 ? 'registro restaurado' : 'registros restaurados'}`,
    mergedRecords: (n) =>
      `${n} ${n === 1 ? 'registro combinado' : 'registros combinados'}`,
    loadedSample: 'Se cargaron 5 revisitas de ejemplo',
  },
  geoErrors: {
    notSupported: 'La geolocalización no es compatible con este dispositivo.',
    generic: 'No se pudo obtener tu ubicación.',
    permissionDenied:
      'Se denegó el acceso a la ubicación. Activa Localización para Safari en Ajustes del iPhone.',
    positionUnavailable: 'La ubicación GPS actual no está disponible en este momento.',
    timeout:
      'Se agotó el tiempo buscando el GPS. Inténtalo al aire libre o escribe la dirección manualmente.',
    offlineGeocode: 'Sin conexión: conéctate a internet para buscar una dirección.',
    geocodeServiceError:
      'El servicio de búsqueda de direcciones devolvió un error. Inténtalo de nuevo pronto.',
  },
};

export const TRANSLATIONS: Record<AppLanguage, Translations> = { en, es };

export function getTranslations(lang: AppLanguage): Translations {
  return TRANSLATIONS[lang] ?? en;
}

export function getLocale(lang: AppLanguage): string {
  return lang === 'es' ? 'es-ES' : 'en-US';
}
