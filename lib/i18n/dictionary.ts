export const LOCALE_COOKIE_NAME = "relieflink_lang";

export type Locale = "en" | "bn";

export function normalizeLocale(value: string | undefined | null): Locale {
  if (!value) return "en";
  return value.toLowerCase().startsWith("bn") ? "bn" : "en";
}

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const;

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => {
    const idx = Number(digit);
    return BENGALI_DIGITS[idx] ?? digit;
  });
}

export function formatNumber(value: number, locale: Locale): string {
  const formatted = new Intl.NumberFormat(
    locale === "bn" ? "bn-BD" : "en-US",
  ).format(value);
  return locale === "bn" ? toBengaliDigits(formatted) : formatted;
}

export function formatDigits(value: string | number, locale: Locale): string {
  return locale === "bn" ? toBengaliDigits(value) : String(value);
}

export function formatMessage(
  template: string,
  vars: Record<string, string | number>,
  locale: Locale = "en",
): string {
  const interpolated = template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!Object.prototype.hasOwnProperty.call(vars, key)) {
      return `{${key}}`;
    }
    const raw = vars[key];
    if (typeof raw === "number") {
      return formatNumber(raw, locale);
    }
    return String(raw);
  });
  return locale === "bn" ? toBengaliDigits(interpolated) : interpolated;
}

export interface Dictionary {
  common: {
    brandName: string;
    brandTagline: string;
    home: string;
    loading: string;
    cancel: string;
    save: string;
    submit: string;
    close: string;
    edit: string;
    delete: string;
    refresh: string;
    search: string;
    all: string;
    none: string;
    yes: string;
    no: string;
    householdsShort: string;
    householdsLabel: string;
    plannedLabel: string;
    byLabel: string;
    status: {
      uncovered: string;
      partial: string;
      covered: string;
      planned: string;
      delivered: string;
      cancelled: string;
      open: string;
      claimed: string;
      fulfilled: string;
    };
    roles: {
      admin: string;
      coordinator: string;
      volunteer: string;
    };
    categories: {
      food: string;
      water: string;
      medicine: string;
      hygiene: string;
      shelter: string;
      clothing: string;
      other: string;
    };
  };
  nav: {
    overview: string;
    dashboard: string;
    adminDashboard: string;
    deliveries: string;
    exchange: string;
    activity: string;
    coverageMap: string;
    docs: string;
    signIn: string;
    signOut: string;
    signingOut: string;
    signedInAs: string;
    adminConsole: string;
    adminWorkspace: string;
    fieldPortal: string;
    menuTitle: string;
    menuSubtitle: string;
    openMenuAria: string;
    languageToggleAria: string;
    switchToBnAria: string;
    switchToEnAria: string;
    noOrgAssigned: string;
  };
  breadcrumbs: {
    home: string;
    map: string;
    login: string;
    dashboard: string;
    deliveries: string;
    exchange: string;
    activity: string;
    docs: string;
    admin: string;
    areas: string;
    organizations: string;
    users: string;
  };
  footer: {
    eyebrow: string;
    description: string;
    sdgBadge: string;
    platformHeading: string;
    partnerHeading: string;
    transparencyHeading: string;
    transparencyBody: string;
    viewDocsCta: string;
    copyright: string;
    regionNote: string;
    statusHealthy: string;
    linkOverview: string;
    linkCoverageMap: string;
    linkDeliveries: string;
    linkExchange: string;
    linkPartnerSignIn: string;
    linkDocs: string;
  };
  home: {
    eyebrow: string;
    liveStatusPill: string;
    titleLine1: string;
    titleAccent: string;
    heroTagline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    signedInCta: string;
    partnerGroupsActiveFormat: string;
    zonesCountFormat: string;
    windowDaysFormat: string;
    heroShelterBadge: string;
    heroAlt: string;
    snapshotLiveCoverage: string;
    snapshotWindowFormat: string;
    snapshotZonesFormat: string;
    snapshotDuplicateActive: string;
    metricsDispatchesTitleFormat: string;
    metricsDispatchesDetailFormat: string;
    metricsHouseholdsReached: string;
    metricsHouseholdsOfFormat: string;
    metricsMonitoredUnions: string;
    metricsActiveOrgs: string;
    metricsActiveOrgsHint: string;
    mapSectionEyebrow: string;
    mapSectionTitle: string;
    mapSectionExploreFormat: string;
    uncoveredQueueTitleFormat: string;
    uncoveredQueueEmptyTitle: string;
    uncoveredQueueEmptyDesc: string;
    noDispatchLabel: string;
    partnersEyebrow: string;
    partnersSubtitleFormat: string;
    storyEyebrow: string;
    storyTitle: string;
    storySubtitle: string;
    lessonBadge: string;
    lessonHeadline: string;
    lessonBody: string;
    breakdownEyebrow: string;
    breakdownTitle: string;
    breakdownSubtitle: string;
    breakdownMetaFormat: string;
    breakdownOfFormat: string;
    breakdownPriorityUncoveredFormat: string;
    breakdownFilterLink: string;
    safeguardEyebrow: string;
    safeguardTitle: string;
    safeguardSubtitle: string;
    safeguardOverlapAdvisory: string;
    safeguardPartnerPlanned: string;
    safeguardPlannedMetaFormat: string;
    safeguardPickBtn: string;
    safeguardLogDispatchBtn: string;
    safeguardOpenPortalBtn: string;
    safeguardNonBlocking: string;
    safeguardAutoNote: string;
    safeguardFlaggedLabel: string;
    safeguardRedirectStep: string;
    safeguardPriorityTargetLabel: string;
    safeguardDispatchTargetBtn: string;
    exchangeBadge: string;
    exchangeHeadline: string;
    exchangeBody: string;
    workflowEyebrow: string;
    workflowTitle: string;
    workflowSubtitle: string;
    step1Role: string;
    step1Title: string;
    step1Desc: string;
    step1Hint: string;
    step2Role: string;
    step2Title: string;
    step2Desc: string;
    step2Hint: string;
    step3Role: string;
    step3Title: string;
    step3Desc: string;
    step3Hint: string;
    closingBadge: string;
    closingTitle: string;
    closingBody: string;
    closingSignedInCta: string;
    closingSignedOutCta: string;
    closingDocsCta: string;
    errorTitle: string;
    errorFallbackDesc: string;
    supabaseMissingTitle: string;
    supabaseMissingDesc: string;
  };
  mapPage: {
    title: string;
    subtitle: string;
    metaUnionsFormat: string;
    metaWindowFormat: string;
    logDeliveryBtn: string;
    coordinatorSignInBtn: string;
    filterStatusLabel: string;
    filterDistrictLabel: string;
    searchLabel: string;
    searchPlaceholder: string;
    allStatusesFormat: string;
    statusUncoveredOption: string;
    statusPartialOptionFormat: string;
    statusCoveredOptionFormat: string;
    allDistricts: string;
    showingAreasFormat: string;
    resetBtn: string;
    mobileMapTab: string;
    mobileListTabFormat: string;
    legendTitle: string;
    legendZeroReached: string;
    legendPartialReachedFormat: string;
    legendCoveredReachedFormat: string;
    locateOnMap: string;
    focusedOnMap: string;
    dispatchHereBtn: string;
    reachedLabel: string;
    plannedCountFormat: string;
    deliveredByLabel: string;
    plannedByLabel: string;
    noneYet: string;
    noMatchingTitle: string;
    noMatchingDesc: string;
    resetFiltersBtn: string;
    supabaseMissingTitle: string;
    supabaseMissingDesc: string;
    errorTitle: string;
    errorFallbackDesc: string;
    fitAllZonesBtn: string;
    scrollZoomHint: string;
  };
  login: {
    supabaseMissingTitle: string;
    signInFailedTitle: string;
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    showPasswordAria: string;
    hidePasswordAria: string;
    submitBtn: string;
    submittingBtn: string;
    needSetupNotes: string;
    platformGuideLink: string;
    quickAccessEyebrow: string;
    quickAccessTitle: string;
    quickAccessHint: string;
    selectedBadge: string;
    useAccountBtn: string;
    loadedPasswordLabel: string;
    clickCardHint: string;
    rlsSecurityNote: string;
  };
  dashboard: {
    pageTitleFallback: string;
    supabaseMissingTitle: string;
    supabaseMissingDesc: string;
    backToOverviewBtn: string;
    errorWelcomeFormat: string;
    errorTitle: string;
    errorFallbackDesc: string;
    partnerAgencyFallback: string;
    welcomeBackFormat: string;
    coordMissionSummary: string;
    volunteerMissionSummary: string;
    logDeliveryBtn: string;
    logFieldDeliveryBtn: string;
    resourceExchangeBtn: string;
    coverageMapBtn: string;
    coordKpiDispatchesTitle: string;
    coordKpiDispatchesDetailFormat: string;
    coordKpiHouseholdsTitle: string;
    coordKpiHouseholdsHint: string;
    coordKpiUncoveredTitle: string;
    coordKpiUncoveredHint: string;
    coordKpiInspectLink: string;
    coordKpiExchangeTitle: string;
    coordKpiExchangeClaimedFormat: string;
    coordKpiBoardLink: string;
    volKpiPendingTitle: string;
    volKpiPendingHint: string;
    volKpiConfirmLink: string;
    volKpiDeliveredTitle: string;
    volKpiDeliveredHint: string;
    volKpiHouseholdsTitle: string;
    volKpiHouseholdsHint: string;
    volKpiTargetsTitle: string;
    volKpiTargetsHint: string;
    volKpiMapLink: string;
    chartTeamMixTitle: string;
    chartRegionalMixTitle: string;
    chartTeamMixSubtitleFormat: string;
    chartRegionalMixSubtitle: string;
    feedEyebrow: string;
    feedVolunteerTitle: string;
    feedCoordTitle: string;
    feedVolunteerSubtitle: string;
    feedCoordSubtitle: string;
    confirmInDeliveriesLink: string;
    viewAllLink: string;
    feedEmptyTitle: string;
    feedEmptyDesc: string;
    logFirstDeliveryBtn: string;
    unitsFormat: string;
    exchangeEyebrow: string;
    exchangeTitle: string;
    exchangeSubtitle: string;
    exchangeEmptyTitle: string;
    exchangeEmptyDesc: string;
    openExchangeBoardBtn: string;
    targetsEyebrow: string;
    targetsTitle: string;
    targetsSubtitle: string;
    targetsEmptyTitle: string;
    targetsEmptyDesc: string;
    locateOnMapBtn: string;
    dispatchBtn: string;
  };
  deliveries: {
    pageTitle: string;
    pageSubtitle: string;
    supabaseMissingTitle: string;
    supabaseMissingDesc: string;
    goToSignInBtn: string;
    errorTitle: string;
    errorFallbackDesc: string;
    formTitle: string;
    formSubtitle: string;
    badgePlanned: string;
    badgeDelivered: string;
    cannotSaveTitle: string;
    savedTitle: string;
    savedEntryPrefix: string;
    group1Title: string;
    orgLabel: string;
    orgPlaceholder: string;
    orgRequiredError: string;
    orgSubmitError: string;
    areaLabel: string;
    areaPlaceholder: string;
    areaDescription: string;
    statusHeading: string;
    statusPlannedTitle: string;
    statusPlannedDesc: string;
    statusDeliveredTitle: string;
    statusDeliveredDesc: string;
    group2Title: string;
    categoryLabel: string;
    deliveryDateLabel: string;
    quantityLabel: string;
    householdsLabel: string;
    previewEyebrow: string;
    previewTitle: string;
    previewAlreadyCovered: string;
    previewPlannedActiveFormat: string;
    previewOverlapRuns: string;
    previewEmptyHint: string;
    summaryTitle: string;
    summarySupply: string;
    summaryQuantity: string;
    summaryUnitsFormat: string;
    summaryTargetReach: string;
    summaryHouseholdsFormat: string;
    summaryDate: string;
    summaryNotSet: string;
    checkingOverlapBtn: string;
    savingBtn: string;
    submitPlannedBtn: string;
    submitDeliveredBtn: string;
    failedSaveError: string;
    networkSaveError: string;
    checkFieldsError: string;
    conflictVerifyError: string;
    networkConflictError: string;
    conflictHeadingFormat: string;
    conflictCurrentCoverage: string;
    conflictAlreadyCoveredMsg: string;
    conflictPlannedListTitle: string;
    conflictEntryFormat: string;
    conflictAdvisoryNote: string;
    conflictCancelBtn: string;
    conflictSavingBtn: string;
    conflictContinueBtn: string;
    emptyTableTitle: string;
    emptyTableDesc: string;
    tableAdminTitle: string;
    tableOrgTitle: string;
    tableDesc: string;
    updateFailedTitle: string;
    updateFailedMsg: string;
    updateNetworkMsg: string;
    colArea: string;
    colOrganization: string;
    colItem: string;
    colQty: string;
    colHouseholds: string;
    colDate: string;
    colStatus: string;
    colAction: string;
    markDelivered: string;
    updating: string;
    exportCsvBtn: string;
    preselectedBannerFormat: string;
    searchPlaceholder: string;
    noMatchingTitle: string;
    noMatchingDesc: string;
    clearSearchBtn: string;
    showingCountFormat: string;
  };
  exchange: {
    pageTitle: string;
    pageSubtitle: string;
    supabaseMissingTitle: string;
    supabaseMissingDesc: string;
    goToSignInBtn: string;
    errorTitle: string;
    errorFallbackDesc: string;
    volunteerBannerTitle: string;
    volunteerBannerDesc: string;
    formTitle: string;
    formDesc: string;
    postErrorTitle: string;
    postSuccessTitle: string;
    offerPublishedMsg: string;
    requestPublishedMsg: string;
    unablePostError: string;
    postTypeLabel: string;
    offerOption: string;
    requestOption: string;
    categoryLabel: string;
    quantityLabel: string;
    targetAreaLabel: string;
    optionalAreaPlaceholder: string;
    anyDistrictOption: string;
    postingOrgLabel: string;
    submitBtn: string;
    submittingBtn: string;
    filterTypeLabel: string;
    allPostsFormat: string;
    offersOnly: string;
    requestsOnly: string;
    filterStatusLabel: string;
    allStatuses: string;
    showingPostsFormat: string;
    actionErrorTitle: string;
    actionFailedMsg: string;
    emptyTitle: string;
    emptyDesc: string;
    cardTitleFormat: string;
    postedByLabel: string;
    anyDistrictSuffix: string;
    claimedByLabel: string;
    typeOffer: string;
    typeRequest: string;
    claimBtn: string;
    claimingBtn: string;
    fulfillBtn: string;
    fulfillingBtn: string;
    newPostBtn: string;
    kpiOpenOffers: string;
    kpiOpenRequests: string;
    kpiClaimedActive: string;
    kpiFulfilled: string;
    kpiUnitsFormat: string;
    searchPlaceholder: string;
    resetBtn: string;
    offerCardDesc: string;
    requestCardDesc: string;
    quantityPresetsLabel: string;
    previewLabel: string;
    yourOrgBadge: string;
    lifecycleOpen: string;
    lifecycleClaimed: string;
    lifecycleFulfilled: string;
    claimOfferBtn: string;
    claimRequestBtn: string;
    emptyActionBtn: string;
    resetFiltersBtn: string;
  };
  admin: {
    layoutTitle: string;
    layoutSubtitle: string;
    supabaseMissingTitle: string;
    supabaseMissingDesc: string;
    publicMapBtn: string;
    logDeliveryBtn: string;
    errorTitle: string;
    errorFallbackDesc: string;
    tabsOverview: string;
    tabsAreas: string;
    tabsOrganizations: string;
    tabsUsers: string;
    tabsDeliveries: string;
    tabsExchange: string;
    tabsActivity: string;
    kpiZonesTitle: string;
    kpiZonesDetailFormat: string;
    kpiManageLink: string;
    kpiHouseholdsTitle: string;
    kpiHouseholdsDetailFormat: string;
    kpiMapLink: string;
    kpiDispatchesTitle: string;
    kpiDispatchesDetailFormat: string;
    kpiModerateLink: string;
    kpiNetworkTitle: string;
    kpiNetworkDetailFormat: string;
    kpiUsersLink: string;
    uncoveredEyebrow: string;
    uncoveredTitleFormat: string;
    uncoveredSubtitle: string;
    allCoveredTitle: string;
    allCoveredDesc: string;
    rulesSummaryFormat: string;
    tuneRulesLink: string;
    ledgerEyebrow: string;
    ledgerTitle: string;
    ledgerSubtitle: string;
    ledgerModerateAllLink: string;
    ledgerEmptyTitle: string;
    ledgerEmptyDesc: string;
    controlCenterEyebrow: string;
    controlCenterTitle: string;
    controlCenterSubtitle: string;
    modAreasTitle: string;
    modAreasDesc: string;
    modOrgsTitle: string;
    modOrgsDesc: string;
    modUsersTitle: string;
    modUsersDesc: string;
    modDeliveriesTitle: string;
    modDeliveriesDesc: string;
    modExchangeTitle: string;
    modExchangeDesc: string;
    modActivityTitle: string;
    modActivityDesc: string;
    dispatchBtn: string;
  };
  activity: {
    pageTitle: string;
    pageSubtitle: string;
    adminSectionTitle: string;
    adminSectionSubtitle: string;
    supabaseMissingTitle: string;
    supabaseMissingDesc: string;
    tableMissingTitle: string;
    tableMissingDesc: string;
    goToSignInBtn: string;
    errorTitle: string;
    errorFallbackDesc: string;
    viewModeGrouped: string;
    viewModeFeed: string;
    filterEntityLabel: string;
    filterOrgLabel: string;
    allOrgs: string;
    allEntities: string;
    entityDelivery: string;
    entityExchange: string;
    entityArea: string;
    entityOrganization: string;
    entityUser: string;
    entitySettings: string;
    searchLabel: string;
    searchPlaceholder: string;
    resetFiltersBtn: string;
    showingEventsFormat: string;
    platformGovernanceGroup: string;
    platformGovernanceType: string;
    orgEventsCountFormat: string;
    orgMembersCountFormat: string;
    latestActivityPrefix: string;
    expandGroupBtn: string;
    collapseGroupBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    noOrgNotice: string;
    appendOnlyBadge: string;
    exportCsvBtn: string;
  };
  charts: {
    coverageMixEyebrow: string;
    coverageStatusTitle: string;
    coverageStatusSubtitle: string;
    reachedCenterLabel: string;
    zonesCountFormat: string;
    noZonesLabel: string;
    timelineEyebrow: string;
    timelineDefaultTitle: string;
    timelineDefaultSubtitle: string;
    timelineEmptyMsg: string;
    categoryEyebrow: string;
    categoryDefaultTitle: string;
    categoryDefaultSubtitle: string;
    categoryEmptyMsg: string;
    tooltipDispatchesLabel: string;
    tooltipDispatchSingular: string;
    tooltipDispatchPlural: string;
    tooltipHouseholdsLabel: string;
    tooltipUnitsLabel: string;
  };
  notFound: {
    badge: string;
    code: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    quickLinksHeading: string;
    linkDeliveriesTitle: string;
    linkDeliveriesDesc: string;
    linkExchangeTitle: string;
    linkExchangeDesc: string;
    linkPortalSignedOutTitle: string;
    linkPortalSignedOutDesc: string;
    linkPortalSignedInTitle: string;
    linkPortalSignedInDesc: string;
  };
  docsPage: {
    title: string;
    subtitle: string;
    englishSpecNotice: string;
    openSignInBtn: string;
    openMapBtn: string;
    tocHeading: string;
    copyBtn: string;
    copiedBtn: string;
    navOverview: string;
    navCredentials: string;
    navFeatures: string;
    navArchitecture: string;
    navSetup: string;
    navSyntheticData: string;
    navDisclosures: string;
    navLimitations: string;
  };
}

const en: Dictionary = {
  common: {
    brandName: "ReliefLink",
    brandTagline: "Feni & Noakhali Relief Grid",
    home: "Home",
    loading: "Loading...",
    cancel: "Cancel",
    save: "Save",
    submit: "Submit",
    close: "Close",
    edit: "Edit",
    delete: "Delete",
    refresh: "Refresh",
    search: "Search",
    all: "All",
    none: "None",
    yes: "Yes",
    no: "No",
    householdsShort: "hh",
    householdsLabel: "households",
    plannedLabel: "planned",
    byLabel: "by",
    status: {
      uncovered: "Uncovered",
      partial: "Partial",
      covered: "Covered",
      planned: "Planned",
      delivered: "Delivered",
      cancelled: "Cancelled",
      open: "Open",
      claimed: "Claimed",
      fulfilled: "Fulfilled",
    },
    roles: {
      admin: "Admin",
      coordinator: "Coordinator",
      volunteer: "Volunteer",
    },
    categories: {
      food: "Food Packs",
      water: "Clean Water",
      medicine: "Medicine & First Aid",
      hygiene: "Hygiene Kits",
      shelter: "Shelter & Tarps",
      clothing: "Clothing",
      other: "Other",
    },
  },
  nav: {
    overview: "Overview",
    dashboard: "Dashboard",
    adminDashboard: "Admin Dashboard",
    deliveries: "Deliveries",
    exchange: "Exchange",
    activity: "Activity",
    coverageMap: "Coverage Map",
    docs: "Docs",
    signIn: "Sign in",
    signOut: "Sign out",
    signingOut: "Signing out...",
    signedInAs: "Signed in as",
    adminConsole: "Admin Control Center",
    adminWorkspace: "Platform Governance · Admin",
    fieldPortal: "Field Coordination Portal",
    menuTitle: "Navigation",
    menuSubtitle: "Feni & Noakhali Relief Grid",
    openMenuAria: "Open navigation menu",
    languageToggleAria: "Switch language between English and Bangla",
    switchToBnAria: "Switch language to Bangla",
    switchToEnAria: "Switch language to English",
    noOrgAssigned: "Platform Administration",
  },
  breadcrumbs: {
    home: "Home",
    map: "Coverage Map",
    login: "Partner Sign In",
    dashboard: "Dashboard",
    deliveries: "Deliveries",
    exchange: "Resource Exchange",
    activity: "Activity",
    docs: "Docs & Disclosures",
    admin: "Admin",
    areas: "Areas",
    organizations: "Organizations",
    users: "Users",
  },
  footer: {
    eyebrow: "SDG 17 · Relief Coordination",
    description:
      "Multi-organization disaster relief coordination across Feni and Noakhali. Live village coverage visibility, duplicate-aid alerts, and resource sharing.",
    sdgBadge: "UN SDG 17 · Target 17.17",
    platformHeading: "Platform",
    partnerHeading: "Partner Portal",
    transparencyHeading: "Transparency & Docs",
    transparencyBody:
      "All public map coordinates, district coverage calculations, and platform disclosures are openly documented for hackathon judges and partner teams.",
    viewDocsCta: "Read Docs & Disclosures",
    copyright: "ReliefLink Coordination Platform · SEU CS Spark 2026",
    regionNote: "Feni & Noakhali Flood Response Grid",
    statusHealthy: "Live Database Connected",
    linkOverview: "Overview",
    linkCoverageMap: "Coverage Map",
    linkDeliveries: "Relief Deliveries",
    linkExchange: "Resource Exchange",
    linkPartnerSignIn: "Partner Sign In",
    linkDocs: "Docs & Disclosures",
  },
  home: {
    eyebrow: "Bangladesh Relief Coordination",
    liveStatusPill: "Feni & Noakhali Response",
    titleLine1: "Send flood relief",
    titleAccent: "where it hasn't reached.",
    heroTagline: "ত্রাণ সমন্বয়, এক প্ল্যাটফর্মে",
    subtitle:
      "One shared coordination map for NGOs, volunteer teams, and local administrators to stop overlap and reach unserved unions fast.",
    primaryCta: "Open Coverage Map",
    secondaryCta: "Partner Sign In",
    signedInCta: "Log a Delivery",
    partnerGroupsActiveFormat: "{count} partner groups active",
    zonesCountFormat: "{count} zones",
    windowDaysFormat: "{days}d window",
    heroShelterBadge: "Noakhali Relief Shelter",
    heroAlt:
      "Flood relief distribution among affected families at Noakhali High School Shelter Center in September 2024",
    snapshotLiveCoverage: "Live Coverage",
    snapshotWindowFormat: "{days}-day window",
    snapshotZonesFormat: "{count} zones",
    snapshotDuplicateActive: "Duplicate warnings active",
    metricsDispatchesTitleFormat: "Dispatches Logged ({days}d)",
    metricsDispatchesDetailFormat: "{delivered} delivered · {planned} planned",
    metricsHouseholdsReached: "Households Reached",
    metricsHouseholdsOfFormat: "of {total} affected",
    metricsMonitoredUnions: "Monitored Unions",
    metricsActiveOrgs: "Partner Agencies",
    metricsActiveOrgsHint: "NGOs, volunteer & student teams",
    mapSectionEyebrow: "Regional Situation Map",
    mapSectionTitle: "Coverage Map & Priority Uncovered Unions",
    mapSectionExploreFormat: "Explore all {count} zones",
    uncoveredQueueTitleFormat: "Uncovered Areas ({count})",
    uncoveredQueueEmptyTitle: "All tracked areas have received aid",
    uncoveredQueueEmptyDesc:
      "Every mapped area has partial or covered status in this window.",
    noDispatchLabel: "No dispatch",
    partnersEyebrow: "Participating Relief Agencies",
    partnersSubtitleFormat: "Shared field ledger across {count} partner groups",
    storyEyebrow: "Field Operations & Safeguards",
    storyTitle: "Built to Stop Relief Overlap",
    storySubtitle:
      "District-level coverage tracking, pre-dispatch overlap warnings, and inter-agency resource sharing.",
    lessonBadge: "Field Context · Begumganj, Noakhali",
    lessonHeadline: "Roadside hubs see repeat aid while remote chars wait.",
    lessonBody:
      "Shared delivery visibility helps convoys route beyond highway shelters into unserved rural unions.",
    breakdownEyebrow: "District Breakdown",
    breakdownTitle: "Coverage by District",
    breakdownSubtitle: "Live household reach across monitored flood zones.",
    breakdownMetaFormat: "{total} unions · {planned} planned",
    breakdownOfFormat: "{reached} of {affected} households",
    breakdownPriorityUncoveredFormat: "{count} priority unions uncovered",
    breakdownFilterLink: "Filter by district",
    safeguardEyebrow: "Smart Safeguard",
    safeguardTitle: "Duplicate-Aid Alert",
    safeguardSubtitle:
      "Flags overlapping partner dispatches before a convoy leaves.",
    safeguardOverlapAdvisory: "Overlap Advisory",
    safeguardPartnerPlanned: "Partner Planned",
    safeguardPlannedMetaFormat: "{planned} planned · {pct}% covered",
    safeguardPickBtn: "Pick uncovered union",
    safeguardLogDispatchBtn: "Log dispatch",
    safeguardOpenPortalBtn: "Open portal",
    safeguardNonBlocking: "Non-blocking check",
    safeguardAutoNote: "Runs automatically on every plan",
    safeguardFlaggedLabel: "Overlap flagged",
    safeguardRedirectStep: "Redirects convoy to an uncovered village",
    safeguardPriorityTargetLabel: "Priority uncovered gap",
    safeguardDispatchTargetBtn: "Dispatch here",
    exchangeBadge: "Inter-Agency Resource Exchange",
    exchangeHeadline: "Move surplus supplies to teams facing shortages.",
    exchangeBody:
      "Coordinators post spare food packs, boats, and medical kits so nearby groups can claim and deploy them fast.",
    workflowEyebrow: "How Teams Work Together",
    workflowTitle: "Three Roles, One Shared Rhythm",
    workflowSubtitle:
      "Clear permissions keep field logging fast while Admin guards data integrity.",
    step1Role: "Coordinator",
    step1Title: "Spot gaps & check overlap",
    step1Desc:
      "Inspect uncovered unions, trigger duplicate warnings, and trade surplus stock.",
    step1Hint: "Map & Exchange",
    step2Role: "Field Volunteer",
    step2Title: "Log & confirm deliveries",
    step2Desc:
      "Record aid from the field and mark planned dispatches delivered.",
    step2Hint: "Deliveries Log",
    step3Role: "District Admin",
    step3Title: "Govern zones & thresholds",
    step3Desc:
      "Onboard areas and partner groups, moderate entries, and tune rules.",
    step3Hint: "Admin Console",
    closingBadge: "UN SDG 17 · Target 17.17 Multi-Agency Partnership",
    closingTitle: "Coordinate Your Next Field Dispatch",
    closingBody:
      "Check union-level coverage gaps before mobilizing vehicles, prevent cross-agency overlap, and share surplus supplies from one live ledger.",
    closingSignedInCta: "Open Workspace",
    closingSignedOutCta: "Partner Portal Sign In",
    closingDocsCta: "Platform Guide & Access",
    errorTitle: "Could not load public dashboard",
    errorFallbackDesc: "Please try refreshing the page.",
    supabaseMissingTitle: "Supabase environment not configured",
    supabaseMissingDesc:
      "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to display live public relief coverage.",
  },
  mapPage: {
    title: "Coverage Map & Area List",
    subtitle:
      "Inspect uncovered, partial, and covered flood zones across Feni and Noakhali.",
    metaUnionsFormat: "{count} monitored unions",
    metaWindowFormat: "Last {days} days · Target ≥{threshold}%",
    logDeliveryBtn: "Log delivery",
    coordinatorSignInBtn: "Coordinator sign in",
    filterStatusLabel: "Coverage status",
    filterDistrictLabel: "District",
    searchLabel: "Search area or upazila",
    searchPlaceholder: "e.g. Parshuram, Hatiya...",
    allStatusesFormat: "All statuses ({count})",
    statusUncoveredOption: "Uncovered (0%)",
    statusPartialOptionFormat: "Partial (1–{max}%)",
    statusCoveredOptionFormat: "Covered (≥{threshold}%)",
    allDistricts: "All districts",
    showingAreasFormat: "Showing {shown} of {total} zones",
    resetBtn: "Reset",
    mobileMapTab: "Map view",
    mobileListTabFormat: "Area list ({count})",
    legendTitle: "Coverage key:",
    legendZeroReached: "0% reached",
    legendPartialReachedFormat: "1–{max}% reached",
    legendCoveredReachedFormat: "≥{threshold}% reached",
    locateOnMap: "Locate on map",
    focusedOnMap: "Focused on map",
    dispatchHereBtn: "Dispatch Here",
    reachedLabel: "Reached:",
    plannedCountFormat: "{count} planned",
    deliveredByLabel: "Delivered by:",
    plannedByLabel: "Planned by:",
    noneYet: "None yet",
    noMatchingTitle: "No areas match these filters",
    noMatchingDesc:
      "Clear your district, status, or search filter to inspect all areas.",
    resetFiltersBtn: "Reset filters",
    supabaseMissingTitle: "Supabase environment not configured",
    supabaseMissingDesc:
      "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to load live area coverage.",
    errorTitle: "Could not load coverage map",
    errorFallbackDesc: "Please try refreshing the page.",
    fitAllZonesBtn: "Fit all zones",
    scrollZoomHint: "Scroll to zoom · Click marker for details",
  },
  login: {
    supabaseMissingTitle: "Supabase not configured yet",
    signInFailedTitle: "Sign-in failed",
    title: "Partner Portal Sign In",
    subtitle:
      "Access the shared relief ledger to log deliveries, verify coverage overlap, and coordinate surplus supplies.",
    emailLabel: "Work or agency email",
    emailPlaceholder: "coord.a@relieflink.demo",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    showPassword: "Show",
    hidePassword: "Hide",
    showPasswordAria: "Show password",
    hidePasswordAria: "Hide password",
    submitBtn: "Sign in to Portal",
    submittingBtn: "Signing in...",
    needSetupNotes: "Need setup notes or evaluator credentials?",
    platformGuideLink: "Platform Guide",
    quickAccessEyebrow: "Quick Access · Role Accounts",
    quickAccessTitle: "Select a Role Account",
    quickAccessHint:
      "Choose an account below to pre-fill credentials and inspect role permissions.",
    selectedBadge: "Selected",
    useAccountBtn: "Use account",
    loadedPasswordLabel: "Loaded password:",
    clickCardHint:
      "Click any role card above to pre-fill its email and password.",
    rlsSecurityNote:
      "Role permissions enforced server-side .",
  },
  dashboard: {
    pageTitleFallback: "Dashboard",
    supabaseMissingTitle: "Supabase environment not configured",
    supabaseMissingDesc:
      "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to enable authentication and dashboard access.",
    backToOverviewBtn: "Back to overview",
    errorWelcomeFormat: "Welcome, {name}",
    errorTitle: "Could not load workspace dashboard",
    errorFallbackDesc: "Please try refreshing the page.",
    partnerAgencyFallback: "Partner Agency",
    welcomeBackFormat: "Welcome back, {name}",
    coordMissionSummary:
      "Track your agency's relief footprint, avoid duplicate dispatches, and match surplus items on the exchange board.",
    volunteerMissionSummary:
      "Log field deliveries fast, confirm planned arrivals on site, and target uncovered unions that still need first aid.",
    logDeliveryBtn: "Log Delivery",
    logFieldDeliveryBtn: "Log Field Delivery",
    resourceExchangeBtn: "Resource Exchange",
    coverageMapBtn: "Coverage Map",
    coordKpiDispatchesTitle: "Organization Dispatches",
    coordKpiDispatchesDetailFormat: "{delivered} delivered · {planned} planned",
    coordKpiHouseholdsTitle: "Households Reached by Agency",
    coordKpiHouseholdsHint: "Across completed agency deliveries",
    coordKpiUncoveredTitle: "Uncovered Priority Unions",
    coordKpiUncoveredHint: "Needs immediate dispatch",
    coordKpiInspectLink: "Inspect",
    coordKpiExchangeTitle: "Open Exchange Opportunities",
    coordKpiExchangeClaimedFormat: "{claimed} claimed active",
    coordKpiBoardLink: "Board",
    volKpiPendingTitle: "Pending Confirmations",
    volKpiPendingHint: "Planned dispatches to verify",
    volKpiConfirmLink: "Confirm",
    volKpiDeliveredTitle: "Team Delivered Count",
    volKpiDeliveredHint: "Verified field arrivals logged",
    volKpiHouseholdsTitle: "Team Households Reached",
    volKpiHouseholdsHint: "Families assisted by your unit",
    volKpiTargetsTitle: "Uncovered Field Targets",
    volKpiTargetsHint: "Zones awaiting first relief",
    volKpiMapLink: "Map",
    chartTeamMixTitle: "Team Supply Mix by Category",
    chartRegionalMixTitle: "Regional Supply Composition",
    chartTeamMixSubtitleFormat: "{org} supply mix by category",
    chartRegionalMixSubtitle: "Regional supply mix (no organization entries yet)",
    feedEyebrow: "Agency Activity",
    feedVolunteerTitle: "Field Confirmations & Recent Deliveries",
    feedCoordTitle: "Recent Deliveries",
    feedVolunteerSubtitle:
      "Planned dispatches appear first so field teams can mark arrivals delivered.",
    feedCoordSubtitle:
      "Latest planned and delivered dispatches from your organization.",
    confirmInDeliveriesLink: "Confirm in Deliveries",
    viewAllLink: "View all",
    feedEmptyTitle: "No deliveries logged yet",
    feedEmptyDesc:
      "Record a planned dispatch or completed field delivery to get started.",
    logFirstDeliveryBtn: "Log first delivery",
    unitsFormat: "{count} units",
    exchangeEyebrow: "Inter-Agency Sharing",
    exchangeTitle: "Resource Exchange Opportunities",
    exchangeSubtitle:
      "Claim spare supplies or respond to urgent partner requests.",
    exchangeEmptyTitle: "No active exchange posts",
    exchangeEmptyDesc:
      "Post surplus items or request field supplies for partner teams.",
    openExchangeBoardBtn: "Open Exchange Board",
    targetsEyebrow: "Field Targets",
    targetsTitle: "Priority Uncovered Unions",
    targetsSubtitle: "Highest-need unions with no completed deliveries yet.",
    targetsEmptyTitle: "All tracked areas reached",
    targetsEmptyDesc:
      "Every zone has partial or full coverage in this window.",
    locateOnMapBtn: "Locate on Map",
    dispatchBtn: "Dispatch",
  },
  deliveries: {
    pageTitle: "Relief Deliveries",
    pageSubtitle:
      "Record planned dispatches or completed deliveries with automatic overlap checks.",
    supabaseMissingTitle: "Supabase environment not configured",
    supabaseMissingDesc:
      "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, apply migrations in supabase/migrations/, and seed demo data before recording deliveries.",
    goToSignInBtn: "Go to sign in",
    errorTitle: "Could not load deliveries",
    errorFallbackDesc:
      "Check that database migrations and seed data are applied.",
    formTitle: "Log Relief Delivery",
    formSubtitle:
      "Schedule a dispatch with automatic duplicate-aid checks or log a completed field arrival.",
    badgePlanned: "Planned · Overlap Check Active",
    badgeDelivered: "Delivered · Immediate Coverage Update",
    cannotSaveTitle: "Cannot save delivery",
    savedTitle: "Delivery saved",
    savedEntryPrefix: "Entry recorded",
    group1Title: "1. Destination & Dispatch Mode",
    orgLabel: "Organization",
    orgPlaceholder: "Select organization",
    orgRequiredError: "Select an organization.",
    orgSubmitError: "Select an organization for this delivery.",
    areaLabel: "Target Area",
    areaPlaceholder: "Choose a Feni or Noakhali area",
    areaDescription:
      "Shows live coverage status across all coordinating groups.",
    statusHeading: "Delivery Status",
    statusPlannedTitle: "Planned Dispatch",
    statusPlannedDesc: "Runs cross-agency overlap check before saving",
    statusDeliveredTitle: "Already Delivered",
    statusDeliveredDesc:
      "Updates zone coverage and map markers immediately",
    group2Title: "2. Supplies & Schedule",
    categoryLabel: "Item Category",
    deliveryDateLabel: "Delivery Date",
    quantityLabel: "Quantity (units)",
    householdsLabel: "Households Reached",
    previewEyebrow: "Live Zone Preview",
    previewTitle: "Target Area Status",
    previewAlreadyCovered: "Zone already meets the coverage threshold.",
    previewPlannedActiveFormat: "{count} planned dispatch(es) active.",
    previewOverlapRuns: "Overlap check runs when you submit.",
    previewEmptyHint:
      "Select a target union on the left to inspect live coverage and planned overlap status.",
    summaryTitle: "Dispatch Summary",
    summarySupply: "Supply",
    summaryQuantity: "Quantity",
    summaryUnitsFormat: "{count} units",
    summaryTargetReach: "Target Reach",
    summaryHouseholdsFormat: "{count} households",
    summaryDate: "Date",
    summaryNotSet: "Not set",
    checkingOverlapBtn: "Checking duplicate coverage...",
    savingBtn: "Saving delivery...",
    submitPlannedBtn: "Check overlap & save",
    submitDeliveredBtn: "Save delivered entry",
    failedSaveError: "Failed to save delivery.",
    networkSaveError: "Network error while saving delivery.",
    checkFieldsError: "Check the highlighted fields.",
    conflictVerifyError: "Could not verify area conflicts.",
    networkConflictError: "Network error while checking duplicate coverage.",
    conflictHeadingFormat: "Possible duplicate relief in {area}",
    conflictCurrentCoverage: "Current coverage:",
    conflictAlreadyCoveredMsg:
      "This area has already reached the covered threshold. Please check whether uncovered areas nearby need this delivery more.",
    conflictPlannedListTitle:
      "Planned deliveries from partner organizations:",
    conflictEntryFormat:
      "{category} · Qty {qty} · Target {households} households",
    conflictAdvisoryNote:
      "This warning is advisory. You can cancel to pick an uncovered area, or continue anyway if additional supplies are needed.",
    conflictCancelBtn: "Cancel",
    conflictSavingBtn: "Saving...",
    conflictContinueBtn: "Continue anyway",
    emptyTableTitle: "No deliveries recorded yet",
    emptyTableDesc:
      "Use the form above to log your organization's first planned or completed relief delivery.",
    tableAdminTitle: "Recent Deliveries (All Organizations)",
    tableOrgTitle: "Your Organization Deliveries",
    tableDesc:
      "Planned entries can be marked as Delivered once completed. Only Admin users can edit or delete existing records.",
    updateFailedTitle: "Status update failed",
    updateFailedMsg: "Unable to update delivery status.",
    updateNetworkMsg: "Network error while updating delivery status.",
    colArea: "Area",
    colOrganization: "Organization",
    colItem: "Item",
    colQty: "Qty",
    colHouseholds: "Households",
    colDate: "Date",
    colStatus: "Status",
    colAction: "Action",
    markDelivered: "Mark Delivered",
    updating: "Updating...",
    exportCsvBtn: "Export CSV",
    preselectedBannerFormat:
      "Target area pre-selected from coverage view: {area}",
    searchPlaceholder: "Search area, item, status, date...",
    noMatchingTitle: "No matching deliveries",
    noMatchingDesc:
      "Try a different area name, supply category, status, or date.",
    clearSearchBtn: "Clear search",
    showingCountFormat: "Showing {shown} of {total} deliveries",
  },
  exchange: {
    pageTitle: "Resource Exchange",
    pageSubtitle:
      "Share spare supplies or request urgent items across partner agencies.",
    supabaseMissingTitle: "Supabase environment not configured",
    supabaseMissingDesc:
      "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to access the resource exchange board.",
    goToSignInBtn: "Go to sign in",
    errorTitle: "Could not load exchange board",
    errorFallbackDesc: "Unable to load exchange posts right now.",
    volunteerBannerTitle: "Read-only view for Field Volunteers",
    volunteerBannerDesc:
      "Organization Coordinators can publish offers or requests, claim partner posts, and mark fulfilled exchanges.",
    formTitle: "Post Spare Resources or Requests",
    formDesc:
      "Offer surplus supplies to partner organizations or request urgent items for an affected area.",
    postErrorTitle: "Cannot publish post",
    postSuccessTitle: "Published",
    offerPublishedMsg: "Resource offer posted to the exchange board.",
    requestPublishedMsg: "Resource request posted to the exchange board.",
    unablePostError: "Unable to post right now. Please try again.",
    postTypeLabel: "Post Type",
    offerOption: "Offer (spare supplies)",
    requestOption: "Request (needed)",
    categoryLabel: "Item Category",
    quantityLabel: "Quantity (units)",
    targetAreaLabel: "Target Area (Optional)",
    optionalAreaPlaceholder: "Optional area",
    anyDistrictOption: "Any / General district",
    postingOrgLabel: "Posting Organization",
    submitBtn: "Publish to exchange board",
    submittingBtn: "Publishing...",
    filterTypeLabel: "Filter by type",
    allPostsFormat: "All posts ({count})",
    offersOnly: "Offers only",
    requestsOnly: "Requests only",
    filterStatusLabel: "Filter by status",
    allStatuses: "All statuses",
    showingPostsFormat: "Showing {shown} of {total} posts",
    actionErrorTitle: "Exchange action failed",
    actionFailedMsg: "Action failed. Please try again.",
    emptyTitle: "No exchange posts match",
    emptyDesc:
      "Adjust your filters or publish a new resource offer or request above.",
    cardTitleFormat: "{category} · {qty} units",
    postedByLabel: "Posted by",
    anyDistrictSuffix: "Any district",
    claimedByLabel: "Claimed by",
    typeOffer: "Offer",
    typeRequest: "Request",
    claimBtn: "Claim",
    claimingBtn: "Claiming...",
    fulfillBtn: "Mark Fulfilled",
    fulfillingBtn: "Updating...",
    newPostBtn: "New Post",
    kpiOpenOffers: "Open Offers",
    kpiOpenRequests: "Open Requests",
    kpiClaimedActive: "In Progress",
    kpiFulfilled: "Fulfilled",
    kpiUnitsFormat: "{count} units",
    searchPlaceholder: "Search org, item, or union...",
    resetBtn: "Reset",
    offerCardDesc: "Share surplus supplies with nearby partners",
    requestCardDesc: "Request urgent supplies for an affected zone",
    quantityPresetsLabel: "Quick quantity",
    previewLabel: "Board preview",
    yourOrgBadge: "Your organization",
    lifecycleOpen: "Open",
    lifecycleClaimed: "Claimed",
    lifecycleFulfilled: "Fulfilled",
    claimOfferBtn: "Claim Supplies",
    claimRequestBtn: "Fulfill Request",
    emptyActionBtn: "Publish first post",
    resetFiltersBtn: "Reset filters",
  },
  admin: {
    layoutTitle: "Platform Administration",
    layoutSubtitle:
      "Manage flood zones, partner agencies, accounts, deliveries, and coverage rules.",
    supabaseMissingTitle: "Supabase environment not configured",
    supabaseMissingDesc:
      "Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
    publicMapBtn: "Public Map",
    logDeliveryBtn: "Log Delivery",
    errorTitle: "Could not load admin overview",
    errorFallbackDesc: "Please try refreshing the page.",
    tabsOverview: "Overview",
    tabsAreas: "Areas",
    tabsOrganizations: "Organizations",
    tabsUsers: "Users",
    tabsDeliveries: "Deliveries",
    tabsExchange: "Exchange & Settings",
    tabsActivity: "Activity",
    kpiZonesTitle: "Monitored Zones",
    kpiZonesDetailFormat: "{uncovered} uncovered · {covered} covered",
    kpiManageLink: "Manage",
    kpiHouseholdsTitle: "Households Reached",
    kpiHouseholdsDetailFormat: "{pct}% of {total}",
    kpiMapLink: "Map",
    kpiDispatchesTitle: "Logged Dispatches",
    kpiDispatchesDetailFormat: "{delivered} delivered · {planned} planned",
    kpiModerateLink: "Moderate",
    kpiNetworkTitle: "Network & Exchange",
    kpiNetworkDetailFormat: "{users} accounts · {openPosts} open posts",
    kpiUsersLink: "Users",
    uncoveredEyebrow: "Priority Gaps",
    uncoveredTitleFormat: "Uncovered Unions ({count})",
    uncoveredSubtitle:
      "Highest-need flood zones with zero delivered aid yet.",
    allCoveredTitle: "All tracked unions have received relief",
    allCoveredDesc: "Zero uncovered areas remain under the active window.",
    rulesSummaryFormat:
      "Window: {days}d · Threshold: ≥{threshold}% · {claimed} claimed exchange",
    tuneRulesLink: "Tune rules",
    ledgerEyebrow: "Live Ledger",
    ledgerTitle: "Recent Deliveries Across Agencies",
    ledgerSubtitle:
      "Latest planned and completed dispatches awaiting verification or moderation.",
    ledgerModerateAllLink: "Moderate all",
    ledgerEmptyTitle: "No deliveries logged yet",
    ledgerEmptyDesc: "Dispatches recorded by partner agencies will appear here.",
    controlCenterEyebrow: "Control Center",
    controlCenterTitle: "Administration Modules",
    controlCenterSubtitle:
      "Jump directly into CRUD tables and governance settings.",
    modAreasTitle: "Areas & Unions",
    modAreasDesc:
      "Add flood zones, GPS coordinates, and household baselines",
    modOrgsTitle: "Partner Organizations",
    modOrgsDesc: "Onboard NGOs, student clubs, and volunteer collectives",
    modUsersTitle: "User Accounts",
    modUsersDesc: "Manage coordinator and volunteer access assignments",
    modDeliveriesTitle: "Deliveries Ledger",
    modDeliveriesDesc: "Inspect, edit, or moderate cross-agency aid entries",
    modExchangeTitle: "Exchange & Thresholds",
    modExchangeDesc: "Moderate exchange board posts and coverage window rules",
    modActivityTitle: "Activity & Audit Log",
    modActivityDesc:
      "Review organization-grouped and platform-wide audit history",
    dispatchBtn: "Dispatch",
  },
  activity: {
    pageTitle: "Organization Activity & Audit Log",
    pageSubtitle:
      "Transparent, append-only timeline of deliveries and resource exchanges across your agency.",
    adminSectionTitle: "Platform Audit & Activity Log",
    adminSectionSubtitle:
      "Review cross-organization coordination and platform governance grouped by agency.",
    supabaseMissingTitle: "Supabase environment not configured",
    supabaseMissingDesc:
      "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to view live audit history.",
    tableMissingTitle: "Activity log table not applied yet",
    tableMissingDesc:
      "Run supabase/migrations/20261231000001_activity_logs.sql in the Supabase SQL Editor to enable live audit logging and seeded entries.",
    goToSignInBtn: "Go to sign in",
    errorTitle: "Could not load activity log",
    errorFallbackDesc: "Unable to load organization audit trail right now.",
    viewModeGrouped: "Grouped by Organization",
    viewModeFeed: "Chronological Feed",
    filterEntityLabel: "Operation Type",
    filterOrgLabel: "Organization",
    allOrgs: "All organizations",
    allEntities: "All operations",
    entityDelivery: "Deliveries",
    entityExchange: "Resource Exchange",
    entityArea: "Flood Areas",
    entityOrganization: "Organizations",
    entityUser: "User Accounts",
    entitySettings: "Rules & Settings",
    searchLabel: "Search activity",
    searchPlaceholder: "Search actor, union, item, or agency...",
    resetFiltersBtn: "Reset",
    showingEventsFormat: "Showing {shown} of {total} audit events",
    platformGovernanceGroup: "Platform Governance",
    platformGovernanceType: "District Admin Actions",
    orgEventsCountFormat: "{count} events",
    orgMembersCountFormat: "{count} active members",
    latestActivityPrefix: "Latest:",
    expandGroupBtn: "Expand",
    collapseGroupBtn: "Collapse",
    emptyTitle: "No activity records found",
    emptyDesc:
      "Logged deliveries, exchange claims, and coordination actions will appear here automatically.",
    noOrgNotice:
      "Assign an organization in Admin so your agency activity timeline can populate.",
    appendOnlyBadge: "Immutable RLS Audit Trail",
    exportCsvBtn: "Export CSV",
  },
  charts: {
    coverageMixEyebrow: "Coverage Mix",
    coverageStatusTitle: "Zone Coverage Status",
    coverageStatusSubtitle: "Distribution across tracked flood unions",
    reachedCenterLabel: "Reached",
    zonesCountFormat: "{count} zones",
    noZonesLabel: "No zones",
    timelineEyebrow: "Dispatch Timeline",
    timelineDefaultTitle: "Delivery & Planned Reach",
    timelineDefaultSubtitle:
      "Households reached vs. planned dispatches by date",
    timelineEmptyMsg:
      "No delivery dates recorded yet. Logged dispatches will appear here.",
    categoryEyebrow: "Supply Composition",
    categoryDefaultTitle: "Households by Supply Category",
    categoryDefaultSubtitle: "Aid mix across logged relief deliveries",
    categoryEmptyMsg: "No categorized deliveries recorded yet.",
    tooltipDispatchesLabel: "Dispatches:",
    tooltipDispatchSingular: "dispatch",
    tooltipDispatchPlural: "dispatches",
    tooltipHouseholdsLabel: "Households:",
    tooltipUnitsLabel: "Units:",
  },
  notFound: {
    badge: "Error 404 · Route Unavailable",
    code: "404",
    title: "This relief route could not be found",
    description:
      "The page or coordination view you requested may have moved, expired, or does not exist. Live flood coverage and partner tools remain active below.",
    primaryCta: "Back to Overview",
    secondaryCta: "Open Coverage Map",
    quickLinksHeading: "Jump back into live coordination",
    linkDeliveriesTitle: "Relief Deliveries",
    linkDeliveriesDesc: "Log dispatches and run overlap checks",
    linkExchangeTitle: "Resource Exchange",
    linkExchangeDesc: "Share surplus supplies or claim requests",
    linkPortalSignedOutTitle: "Partner Sign In",
    linkPortalSignedOutDesc: "Access coordinator, volunteer, or admin tools",
    linkPortalSignedInTitle: "Your Workspace",
    linkPortalSignedInDesc: "Return directly to your live dashboard",
  },
  docsPage: {
    title: "Platform Documentation & Judge Guide",
    subtitle:
      "Architecture, SDG 17 alignment, setup steps, pre-created demo credentials, and full third-party disclosures for ReliefLink.",
    englishSpecNotice:
      "Technical specifications, API contracts, and audit disclosures below are written in English for hackathon judging clarity.",
    openSignInBtn: "Demo Sign In",
    openMapBtn: "Coverage Map",
    tocHeading: "Contents",
    copyBtn: "Copy",
    copiedBtn: "Copied",
    navOverview: "Overview & SDG 17",
    navCredentials: "Demo Accounts",
    navFeatures: "Features & Demo Flow",
    navArchitecture: "Architecture & Security",
    navSetup: "Setup & Stack",
    navSyntheticData: "Synthetic Data",
    navDisclosures: "Disclosures & AI",
    navLimitations: "Limits & Adoption",
  },
};

const bn: Dictionary = {
  common: {
    brandName: "ReliefLink",
    brandTagline: "ফেনী ও নোয়াখালী রিলিফ গ্রিড",
    home: "হোম",
    loading: "লোড হচ্ছে...",
    cancel: "বাতিল",
    save: "সংরক্ষণ",
    submit: "জমা দিন",
    close: "বন্ধ করুন",
    edit: "এডিট",
    delete: "মুছুন",
    refresh: "রিফ্রেশ",
    search: "খুঁজুন",
    all: "সব",
    none: "নেই",
    yes: "হ্যাঁ",
    no: "না",
    householdsShort: "পরিবার",
    householdsLabel: "টি পরিবার",
    plannedLabel: "পরিকল্পিত",
    byLabel: "—",
    status: {
      uncovered: "সহায়তা বাকি",
      partial: "আংশিক কাভার্ড",
      covered: "কাভার্ড",
      planned: "পরিকল্পিত",
      delivered: "ডেলিভার্ড",
      cancelled: "বাতিল",
      open: "ওপেন",
      claimed: "ক্লেইমড",
      fulfilled: "সম্পন্ন",
    },
    roles: {
      admin: "অ্যাডমিন",
      coordinator: "কোঅর্ডিনেটর",
      volunteer: "ভলান্টিয়ার",
    },
    categories: {
      food: "খাদ্য সামগ্রী",
      water: "বিশুদ্ধ পানি",
      medicine: "ওষুধ ও ফার্স্ট এইড",
      hygiene: "হাইজিন কিট",
      shelter: "আশ্রয় ও ত্রিপল",
      clothing: "পোশাক",
      other: "অন্যান্য",
    },
  },
  nav: {
    overview: "ওভারভিউ",
    dashboard: "ড্যাশবোর্ড",
    adminDashboard: "অ্যাডমিন ড্যাশবোর্ড",
    deliveries: "ডেলিভারি",
    exchange: "এক্সচেঞ্জ",
    activity: "কার্যক্রম",
    coverageMap: "কভারেজ ম্যাপ",
    docs: "Docs",
    signIn: "সাইন ইন",
    signOut: "সাইন আউট",
    signingOut: "সাইন আউট হচ্ছে...",
    signedInAs: "সাইন ইন করা অ্যাকাউন্ট",
    adminConsole: "অ্যাডমিন কন্ট্রোল সেন্টার",
    adminWorkspace: "প্ল্যাটফর্ম গভর্ন্যান্স · অ্যাডমিন",
    fieldPortal: "ফিল্ড কোঅর্ডিনেশন পোর্টাল",
    menuTitle: "নেভিগেশন",
    menuSubtitle: "ফেনী ও নোয়াখালী রিলিফ গ্রিড",
    openMenuAria: "মেনু খুলুন",
    languageToggleAria: "ইংরেজি এবং বাংলা ভাষার মধ্যে পরিবর্তন করুন",
    switchToBnAria: "বাংলা ভাষায় পরিবর্তন করুন",
    switchToEnAria: "ভাষা ইংরেজিতে পরিবর্তন করুন",
    noOrgAssigned: "প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেশন",
  },
  breadcrumbs: {
    home: "হোম",
    map: "কভারেজ ম্যাপ",
    login: "পার্টনার সাইন ইন",
    dashboard: "ড্যাশবোর্ড",
    deliveries: "ডেলিভারি",
    exchange: "রিসোর্স এক্সচেঞ্জ",
    activity: "কার্যক্রম",
    docs: "ডকস ও ডিসক্লোজার",
    admin: "অ্যাডমিন",
    areas: "এলাকা তালিকা",
    organizations: "পার্টনার সংস্থা",
    users: "ইউজার অ্যাকাউন্ট",
  },
  footer: {
    eyebrow: "এসডিজি ১৭ · রিলিফ কোঅর্ডিনেশন",
    description:
      "ফেনী ও নোয়াখালী জুড়ে একাধিক এনজিও ও স্বেচ্ছাসেবী দলের সমন্বিত ত্রাণ প্ল্যাটফর্ম। লাইভ এলাকা কভারেজ, ডুপ্লিকেট সতর্কতা এবং রিসোর্স শেয়ারিং।",
    sdgBadge: "জাতিসংঘ এসডিজি ১৭ · লক্ষ্য ১৭.১৭",
    platformHeading: "প্ল্যাটফর্ম",
    partnerHeading: "পার্টনার পোর্টাল",
    transparencyHeading: "তথ্য ও ডকুমেন্টেশন",
    transparencyBody:
      "ম্যাপের সব লোকেশন, জেলার কভারেজ হিসাব এবং প্ল্যাটফর্মের নিয়মাবলি জাজ ও পার্টনার টিমগুলোর জন্য উন্মুক্ত রাখা হয়েছে।",
    viewDocsCta: "ডকস ও ডিসক্লোজার দেখুন",
    copyright: "রিলিফলিংক কোঅর্ডিনেশন প্ল্যাটফর্ম · এসইইউ সিএস স্পার্ক ২০২৬",
    regionNote: "ফেনী ও নোয়াখালী বন্যা রেসপন্স গ্রিড",
    statusHealthy: "লাইভ ডাটাবেস সংযুক্ত",
    linkOverview: "ওভারভিউ",
    linkCoverageMap: "কভারেজ ম্যাপ",
    linkDeliveries: "ত্রাণ ডেলিভারি",
    linkExchange: "রিসোর্স এক্সচেঞ্জ",
    linkPartnerSignIn: "পার্টনার সাইন ইন",
    linkDocs: "ডকস ও ডিসক্লোজার",
  },
  home: {
    eyebrow: "বাংলাদেশ রিলিফ কোঅর্ডিনেশন",
    liveStatusPill: "ফেনী ও নোয়াখালী রেসপন্স",
    titleLine1: "সঠিক ত্রাণ পৌঁছে দিন",
    titleAccent: "বঞ্চিত প্রতিটি গ্রামে।",
    heroTagline: "সমন্বিত ত্রাণ কার্যক্রম · এক প্ল্যাটফর্মে",
    subtitle:
      "এনজিও, স্বেচ্ছাসেবী টিম ও স্থানীয় প্রশাসনের জন্য একটি শেয়ার্ড কভারেজ ম্যাপ—যাতে ডুপ্লিকেট ত্রাণ রোধ করে বাদ পড়া ইউনিয়নগুলোতে দ্রুত সহায়তা পৌঁছানো যায়।",
    primaryCta: "কভারেজ ম্যাপ দেখুন",
    secondaryCta: "পার্টনার সাইন ইন",
    signedInCta: "ডেলিভারি লগ করুন",
    partnerGroupsActiveFormat: "{count}টি পার্টনার গ্রুপ সক্রিয়",
    zonesCountFormat: "{count}টি এলাকা",
    windowDaysFormat: "{days} দিন",
    heroShelterBadge: "নোয়াখালী রিলিফ আশ্রয়কেন্দ্র",
    heroAlt:
      "সেপ্টেম্বর ২০২৪-এ নোয়াখালী উচ্চ বিদ্যালয় আশ্রয়কেন্দ্রে বন্যার্ত পরিবারগুলোর মাঝে ত্রাণ বিতরণ",
    snapshotLiveCoverage: "লাইভ কভারেজ",
    snapshotWindowFormat: "{days} দিনের উইন্ডো",
    snapshotZonesFormat: "{count}টি এলাকা",
    snapshotDuplicateActive: "ডুপ্লিকেট সতর্কতা সক্রিয়",
    metricsDispatchesTitleFormat: "মোট ডিসপ্যাচ ({days} দিন)",
    metricsDispatchesDetailFormat: "{delivered}টি সম্পন্ন · {planned}টি পরিকল্পিত",
    metricsHouseholdsReached: "সহায়তা পাওয়া পরিবার",
    metricsHouseholdsOfFormat: "মোট {total} ক্ষতিগ্রস্তের মধ্যে",
    metricsMonitoredUnions: "পর্যবেক্ষিত ইউনিয়ন",
    metricsActiveOrgs: "পার্টনার সংস্থা",
    metricsActiveOrgsHint: "এনজিও, স্বেচ্ছাসেবী ও ছাত্র দল",
    mapSectionEyebrow: "আঞ্চলিক পরিস্থিতি ম্যাপ",
    mapSectionTitle: "কভারেজ ম্যাপ ও অগ্রাধিকারভিত্তিক এলাকা",
    mapSectionExploreFormat: "সব {count}টি এলাকা দেখুন",
    uncoveredQueueTitleFormat: "সহায়তা বাকি এলাকা ({count})",
    uncoveredQueueEmptyTitle: "সব পর্যবেক্ষিত এলাকায় ত্রাণ পৌঁছেছে",
    uncoveredQueueEmptyDesc:
      "এই সময়সীমায় ম্যাপের প্রতিটি এলাকায় অন্তত আংশিক সহায়তা পৌঁছেছে।",
    noDispatchLabel: "ডিসপ্যাচ নেই",
    partnersEyebrow: "অংশগ্রহণকারী ত্রাণ সংস্থাসমূহ",
    partnersSubtitleFormat: "{count}টি পার্টনার টিমের শেয়ার্ড ফিল্ড লেজার",
    storyEyebrow: "ফিল্ড অপারেশন ও সেফগার্ড",
    storyTitle: "একই এলাকায় বারবার ত্রাণ রোধে কার্যকর সমাধান",
    storySubtitle:
      "জেলাভিত্তিক কভারেজ ট্র্যাকিং, ডিসপ্যাচের আগে ওভারল্যাপ সতর্কতা এবং সংস্থাদের মধ্যে রিসোর্স শেয়ারিং।",
    lessonBadge: "ফিল্ড বাস্তবতা · বেগমগঞ্জ, নোয়াখালী",
    lessonHeadline: "সড়কসংলগ্ন হাবে বারবার ত্রাণ, অথচ দুর্গম চর অপেক্ষায়।",
    lessonBody:
      "শেয়ার্ড ভিজিবিলিটি থাকলে কনভয়গুলো মহাসড়কের কেন্দ্র এড়িয়ে ভেতরের অবহেলিত ইউনিয়নে পৌঁছাতে পারে।",
    breakdownEyebrow: "জেলাভিত্তিক চিত্র",
    breakdownTitle: "জেলা অনুযায়ী কভারেজ",
    breakdownSubtitle: "পর্যবেক্ষিত বন্যা এলাকাগুলোতে লাইভ পরিবার কভারেজ।",
    breakdownMetaFormat: "{total}টি ইউনিয়ন · {planned}টি পরিকল্পিত",
    breakdownOfFormat: "মোট {affected} পরিবারের মধ্যে {reached}টি",
    breakdownPriorityUncoveredFormat: "{count}টি অগ্রাধিকার ইউনিয়ন সহায়তা বাকি",
    breakdownFilterLink: "জেলা অনুযায়ী ফিল্টার",
    safeguardEyebrow: "স্মার্ট সেফগার্ড",
    safeguardTitle: "ডুপ্লিকেট ত্রাণ সতর্কতা",
    safeguardSubtitle:
      "কনভয় ছাড়ার আগেই একই এলাকায় অন্য পার্টনারের শিডিউল থাকলে সতর্ক করে।",
    safeguardOverlapAdvisory: "ওভারল্যাপ পরামর্শ",
    safeguardPartnerPlanned: "পার্টনার পরিকল্পিত",
    safeguardPlannedMetaFormat: "{planned}টি পরিকল্পিত · {pct}% কাভার্ড",
    safeguardPickBtn: "সহায়তা বাকি এলাকা বাছুন",
    safeguardLogDispatchBtn: "ডিসপ্যাচ লগ",
    safeguardOpenPortalBtn: "পোর্টাল খুলুন",
    safeguardNonBlocking: "নন-ব্লকিং চেক",
    safeguardAutoNote: "প্রতিটি প্ল্যানে স্বয়ংক্রিয়ভাবে চলে",
    safeguardFlaggedLabel: "ওভারল্যাপ সতর্কতা",
    safeguardRedirectStep: "সহায়তাবঞ্চিত গ্রামে কনভয় দিকনির্দেশ",
    safeguardPriorityTargetLabel: "অগ্রাধিকার (সহায়তা বাকি)",
    safeguardDispatchTargetBtn: "এখানে পাঠান",
    exchangeBadge: "আন্তঃসংস্থা রিসোর্স এক্সচেঞ্জ",
    exchangeHeadline: "বাড়তি সামগ্রী পাঠিয়ে দিন সংকটে থাকা টিমের কাছে।",
    exchangeBody:
      "কোঅর্ডিনেটররা বাড়তি খাবার, নৌকা বা মেডিকেল কিট পোস্ট করলে কাছের টিম দ্রুত ক্লেইম করতে পারে।",
    workflowEyebrow: "টিমগুলো কীভাবে কাজ করে",
    workflowTitle: "তিনটি রোল, একটি সমন্বিত ছন্দ",
    workflowSubtitle:
      "স্পষ্ট অনুমতি কাঠামোর ফলে ফিল্ড লগিং দ্রুত হয় এবং অ্যাডমিন তথ্যের মান নিশ্চিত করেন।",
    step1Role: "কোঅর্ডিনেটর",
    step1Title: "গ্যাপ শনাক্ত ও ওভারল্যাপ চেক",
    step1Desc:
      "সহায়তা বাকি ইউনিয়ন দেখুন, ডুপ্লিকেট সতর্কতা যাচাই করুন এবং বাড়তি স্টক শেয়ার করুন।",
    step1Hint: "ম্যাপ ও এক্সচেঞ্জ",
    step2Role: "ফিল্ড ভলান্টিয়ার",
    step2Title: "ডেলিভারি লগ ও নিশ্চিতকরণ",
    step2Desc:
      "মাঠ পর্যায় থেকে ত্রাণ এন্ট্রি দিন এবং পরিকল্পিত ডিসপ্যাচকে ডেলিভার্ড হিসেবে আপডেট করুন।",
    step2Hint: "ডেলিভারি লগ",
    step3Role: "জেলা অ্যাডমিন",
    step3Title: "এলাকা ও থ্রেশহোল্ড পরিচালনা",
    step3Desc:
      "নতুন এলাকা ও পার্টনার সংস্থা যুক্ত করুন, এন্ট্রি পর্যালোচনা ও নিয়মাবলি সেট করুন।",
    step3Hint: "অ্যাডমিন কনসোল",
    closingBadge: "জাতিসংঘ এসডিজি ১৭ · লক্ষ্য ১৭.১৭ বহু-সংস্থা অংশীদারিত্ব",
    closingTitle: "আপনার পরবর্তী ফিল্ড ডিসপ্যাচ সমন্বয় করুন",
    closingBody:
      "গাড়ি বা নৌকা পাঠানোর আগেই ইউনিয়নের কভারেজ দেখুন, অন্য এনজিও-র সাথে ওভারল্যাপ এড়ান এবং এক লাইভ লেজার থেকে বাড়তি সামগ্রী শেয়ার করুন।",
    closingSignedInCta: "ওয়ার্কস্পেস খুলুন",
    closingSignedOutCta: "পার্টনার পোর্টালে সাইন ইন",
    closingDocsCta: "প্ল্যাটফর্ম গাইড ও অ্যাক্সেস",
    errorTitle: "পাবলিক ড্যাশবোর্ড লোড করা যায়নি",
    errorFallbackDesc: "অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।",
    supabaseMissingTitle: "সুপাবেস এনভায়রনমেন্ট সেট করা হয়নি",
    supabaseMissingDesc:
      "লাইভ পাবলিক কভারেজ দেখাতে NEXT_PUBLIC_SUPABASE_URL এবং NEXT_PUBLIC_SUPABASE_ANON_KEY যুক্ত করুন।",
  },
  mapPage: {
    title: "কভারেজ ম্যাপ ও এলাকা তালিকা",
    subtitle:
      "ফেনী ও নোয়াখালীর সহায়তা বাকি, আংশিক ও কাভার্ড বন্যা এলাকাগুলো দেখুন।",
    metaUnionsFormat: "{count}টি পর্যবেক্ষিত ইউনিয়ন",
    metaWindowFormat: "গত {days} দিন · লক্ষ্য ≥{threshold}%",
    logDeliveryBtn: "ডেলিভারি লগ করুন",
    coordinatorSignInBtn: "কোঅর্ডিনেটর সাইন ইন",
    filterStatusLabel: "কভারেজ স্ট্যাটাস",
    filterDistrictLabel: "জেলা",
    searchLabel: "এলাকা বা উপজেলা খুঁজুন",
    searchPlaceholder: "যেমন: পরশুরাম, হাতিয়া...",
    allStatusesFormat: "সব স্ট্যাটাস ({count})",
    statusUncoveredOption: "সহায়তা বাকি (০%)",
    statusPartialOptionFormat: "আংশিক কাভার্ড (১–{max}%)",
    statusCoveredOptionFormat: "কাভার্ড (≥{threshold}%)",
    allDistricts: "সব জেলা",
    showingAreasFormat: "মোট {total}টির মধ্যে {shown}টি এলাকা",
    resetBtn: "রিসেট",
    mobileMapTab: "ম্যাপ ভিউ",
    mobileListTabFormat: "এলাকা তালিকা ({count})",
    legendTitle: "কভারেজ নির্দেশিকা:",
    legendZeroReached: "০% পৌঁছেছে",
    legendPartialReachedFormat: "১–{max}% পৌঁছেছে",
    legendCoveredReachedFormat: "≥{threshold}% পৌঁছেছে",
    locateOnMap: "ম্যাপে দেখুন",
    focusedOnMap: "ম্যাপে ফোকাস করা আছে",
    dispatchHereBtn: "এখানে ত্রাণ পাঠান",
    reachedLabel: "পৌঁছেছে:",
    plannedCountFormat: "{count}টি পরিকল্পিত",
    deliveredByLabel: "পৌঁছে দিয়েছে:",
    plannedByLabel: "পরিকল্পিত টিম:",
    noneYet: "এখনো নেই",
    noMatchingTitle: "ফিল্টারের সাথে কোনো এলাকা মেলেনি",
    noMatchingDesc:
      "সব এলাকা দেখতে জেলা, স্ট্যাটাস বা সার্চ ফিল্টার মুছে ফেলুন।",
    resetFiltersBtn: "ফিল্টার রিসেট",
    supabaseMissingTitle: "সুপাবেস এনভায়রনমেন্ট সেট করা হয়নি",
    supabaseMissingDesc:
      "লাইভ এলাকা কভারেজ লোড করতে NEXT_PUBLIC_SUPABASE_URL এবং NEXT_PUBLIC_SUPABASE_ANON_KEY সেট করুন।",
    errorTitle: "কভারেজ ম্যাপ লোড করা যায়নি",
    errorFallbackDesc: "অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।",
    fitAllZonesBtn: "সব এলাকা দেখুন",
    scrollZoomHint: "জুম করতে স্ক্রল করুন · বিস্তারিত দেখতে মার্কারে ক্লিক করুন",
  },
  login: {
    supabaseMissingTitle: "সুপাবেস এখনো সেট করা হয়নি",
    signInFailedTitle: "সাইন ইন ব্যর্থ হয়েছে",
    title: "পার্টনার পোর্টাল সাইন ইন",
    subtitle:
      "ডেলিভারি লগ করতে, কভারেজ ওভারল্যাপ যাচাই করতে এবং বাড়তি সামগ্রী সমন্বয় করতে শেয়ার্ড লেজারে প্রবেশ করুন।",
    emailLabel: "সংস্থার ইমেইল",
    emailPlaceholder: "coord.a@relieflink.demo",
    passwordLabel: "পাসওয়ার্ড",
    passwordPlaceholder: "আপনার পাসওয়ার্ড লিখুন",
    showPassword: "দেখুন",
    hidePassword: "লুকান",
    showPasswordAria: "পাসওয়ার্ড দেখুন",
    hidePasswordAria: "পাসওয়ার্ড লুকান",
    submitBtn: "পোর্টালে সাইন ইন করুন",
    submittingBtn: "সাইন ইন হচ্ছে...",
    needSetupNotes: "সেটআপ নোট বা ডেমো অ্যাকাউন্ট তথ্য দরকার?",
    platformGuideLink: "প্ল্যাটফর্ম গাইড",
    quickAccessEyebrow: "দ্রুত অ্যাক্সেস · রোল অ্যাকাউন্ট",
    quickAccessTitle: "একটি রোল অ্যাকাউন্ট বেছে নিন",
    quickAccessHint:
      "নিচের যেকোনো কার্ডে ক্লিক করে ইমেইল ও পাসওয়ার্ড পূরণ করুন এবং রোল অনুমতি দেখুন।",
    selectedBadge: "নির্বাচিত",
    useAccountBtn: "ব্যবহার করুন",
    loadedPasswordLabel: "লোডকৃত পাসওয়ার্ড:",
    clickCardHint:
      "ইমেইল ও পাসওয়ার্ড পূরণ করতে উপরের যেকোনো রোল কার্ডে ক্লিক করুন।",
    rlsSecurityNote:
      "সুপাবেস আরএলএস দিয়ে সার্ভার-সাইডে রোল অনুমতি সুরক্ষিত।",
  },
  dashboard: {
    pageTitleFallback: "ড্যাশবোর্ড",
    supabaseMissingTitle: "সুপাবেস এনভায়রনমেন্ট সেট করা হয়নি",
    supabaseMissingDesc:
      "অথেনটিকেশন ও ড্যাশবোর্ড চালু করতে .env.local-এ NEXT_PUBLIC_SUPABASE_URL এবং NEXT_PUBLIC_SUPABASE_ANON_KEY যুক্ত করুন।",
    backToOverviewBtn: "ওভারভিউতে ফিরুন",
    errorWelcomeFormat: "স্বাগতম, {name}",
    errorTitle: "ওয়ার্কস্পেস ড্যাশবোর্ড লোড করা যায়নি",
    errorFallbackDesc: "অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।",
    partnerAgencyFallback: "পার্টনার সংস্থা",
    welcomeBackFormat: "স্বাগতম, {name}",
    coordMissionSummary:
      "আপনার সংস্থার ত্রাণ কার্যক্রম ট্র্যাক করুন, ডুপ্লিকেট ডিসপ্যাচ এড়ান এবং এক্সচেঞ্জ বোর্ডে বাড়তি সামগ্রী সমন্বয় করুন।",
    volunteerMissionSummary:
      "মাঠ পর্যায়ের ডেলিভারি দ্রুত লগ করুন, পরিকল্পিত ট্রিপ পৌঁছে গেলে নিশ্চিত করুন এবং সহায়তাবঞ্চিত এলাকায় প্রথম ত্রাণ পৌঁছে দিন।",
    logDeliveryBtn: "ডেলিভারি লগ করুন",
    logFieldDeliveryBtn: "ফিল্ড ডেলিভারি লগ করুন",
    resourceExchangeBtn: "রিসোর্স এক্সচেঞ্জ",
    coverageMapBtn: "কভারেজ ম্যাপ",
    coordKpiDispatchesTitle: "সংস্থার মোট ডিসপ্যাচ",
    coordKpiDispatchesDetailFormat: "{delivered}টি সম্পন্ন · {planned}টি পরিকল্পিত",
    coordKpiHouseholdsTitle: "সংস্থার মাধ্যমে উপকৃত পরিবার",
    coordKpiHouseholdsHint: "সম্পন্ন ডেলিভারি থেকে হিসাবকৃত",
    coordKpiUncoveredTitle: "সহায়তা বাকি ইউনিয়ন",
    coordKpiUncoveredHint: "জরুরি ডিসপ্যাচ প্রয়োজন",
    coordKpiInspectLink: "দেখুন",
    coordKpiExchangeTitle: "খোলা এক্সচেঞ্জ পোস্ট",
    coordKpiExchangeClaimedFormat: "{claimed}টি ক্লেইমড চলছে",
    coordKpiBoardLink: "বোর্ড",
    volKpiPendingTitle: "নিশ্চিতকরণের অপেক্ষায়",
    volKpiPendingHint: "যাচাই করার জন্য পরিকল্পিত ডিসপ্যাচ",
    volKpiConfirmLink: "নিশ্চিত করুন",
    volKpiDeliveredTitle: "টিমের সম্পন্ন ডেলিভারি",
    volKpiDeliveredHint: "যাচাইকৃত মাঠ পর্যায়ের বিতরণ",
    volKpiHouseholdsTitle: "টিমের মাধ্যমে উপকৃত পরিবার",
    volKpiHouseholdsHint: "আপনার ইউনিটের সহায়তাপ্রাপ্ত পরিবার",
    volKpiTargetsTitle: "সহায়তা বাকি ফিল্ড এলাকা",
    volKpiTargetsHint: "প্রথম ত্রাণের অপেক্ষায় থাকা ইউনিয়ন",
    volKpiMapLink: "ম্যাপ",
    chartTeamMixTitle: "টিমের সামগ্রী অনুযায়ী বিতরণ",
    chartRegionalMixTitle: "আঞ্চলিক সামগ্রী বিভাজন",
    chartTeamMixSubtitleFormat: "{org}-এর ক্যাটাগরিভিত্তিক সরবরাহ",
    chartRegionalMixSubtitle:
      "আঞ্চলিক সরবরাহ বিভাজন (সংস্থার এখনো কোনো এন্ট্রি নেই)",
    feedEyebrow: "সংস্থার কার্যক্রম",
    feedVolunteerTitle: "ফিল্ড নিশ্চিতকরণ ও সাম্প্রতিক ডেলিভারি",
    feedCoordTitle: "সাম্প্রতিক ডেলিভারি",
    feedVolunteerSubtitle:
      "পরিকল্পিত ডিসপ্যাচগুলো আগে দেখানো হচ্ছে যাতে মাঠ থেকে দ্রুত ডেলিভার্ড চিহ্নিত করা যায়।",
    feedCoordSubtitle:
      "আপনার সংস্থার সর্বশেষ পরিকল্পিত ও সম্পন্ন ডিসপ্যাচসমূহ।",
    confirmInDeliveriesLink: "ডেলিভারি পেজে নিশ্চিত করুন",
    viewAllLink: "সব দেখুন",
    feedEmptyTitle: "এখনো কোনো ডেলিভারি লগ হয়নি",
    feedEmptyDesc:
      "শুরু করতে একটি পরিকল্পিত ডিসপ্যাচ বা সম্পন্ন ফিল্ড ডেলিভারি রেকর্ড করুন।",
    logFirstDeliveryBtn: "প্রথম ডেলিভারি লগ করুন",
    unitsFormat: "{count} ইউনিট",
    exchangeEyebrow: "আন্তঃসংস্থা শেয়ারিং",
    exchangeTitle: "রিসোর্স এক্সচেঞ্জ সুযোগসমূহ",
    exchangeSubtitle:
      "বাড়তি সামগ্রী ক্লেইম করুন অথবা পার্টনার সংস্থার জরুরি চাহিদায় সাড়া দিন।",
    exchangeEmptyTitle: "সক্রিয় কোনো এক্সচেঞ্জ পোস্ট নেই",
    exchangeEmptyDesc:
      "অন্য টিমের জন্য বাড়তি সামগ্রী বা জরুরি চাহিদা পোস্ট করুন।",
    openExchangeBoardBtn: "এক্সচেঞ্জ বোর্ড খুলুন",
    targetsEyebrow: "ফিল্ড টার্গেট",
    targetsTitle: "অগ্রাধিকার (সহায়তা বাকি) ইউনিয়ন",
    targetsSubtitle:
      "যেসব সবচেয়ে ক্ষতিগ্রস্ত ইউনিয়নে এখনো কোনো ত্রাণ পৌঁছায়নি।",
    targetsEmptyTitle: "সব পর্যবেক্ষিত এলাকায় সহায়তা পৌঁছেছে",
    targetsEmptyDesc:
      "এই সময়সীমায় প্রতিটি এলাকায় অন্তত আংশিক কভারেজ রয়েছে।",
    locateOnMapBtn: "ম্যাপে দেখুন",
    dispatchBtn: "পাঠান",
  },
  deliveries: {
    pageTitle: "ত্রাণ ডেলিভারি",
    pageSubtitle:
      "স্বয়ংক্রিয় ওভারল্যাপ চেকসহ পরিকল্পিত ডিসপ্যাচ বা সম্পন্ন ডেলিভারি রেকর্ড করুন।",
    supabaseMissingTitle: "সুপাবেস এনভায়রনমেন্ট সেট করা হয়নি",
    supabaseMissingDesc:
      "ডেলিভারি রেকর্ড করার আগে .env.local-এ NEXT_PUBLIC_SUPABASE_URL ও NEXT_PUBLIC_SUPABASE_ANON_KEY যুক্ত করে মাইগ্রেশন ও ডেমো ডেটা প্রয়োগ করুন।",
    goToSignInBtn: "সাইন ইনে যান",
    errorTitle: "ডেলিভারি তথ্য লোড করা যায়নি",
    errorFallbackDesc:
      "ডাটাবেস মাইগ্রেশন এবং সিড ডেটা সঠিকভাবে প্রয়োগ হয়েছে কি না যাচাই করুন।",
    formTitle: "নতুন ডেলিভারি লগ করুন",
    formSubtitle:
      "স্বয়ংক্রিয় ডুপ্লিকেট ত্রাণ চেকসহ নতুন ডিসপ্যাচ শিডিউল করুন বা সম্পন্ন হওয়া বিতরণ সেভ করুন।",
    badgePlanned: "পরিকল্পিত · ওভারল্যাপ চেক সক্রিয়",
    badgeDelivered: "ডেলিভার্ড · সাথে সাথে ম্যাপ আপডেট",
    cannotSaveTitle: "ডেলিভারি সেভ করা যায়নি",
    savedTitle: "ডেলিভারি সেভ হয়েছে",
    savedEntryPrefix: "এন্ট্রি সংরক্ষিত হয়েছে",
    group1Title: "১. গন্তব্য ও ডিসপ্যাচের ধরন",
    orgLabel: "সংস্থা",
    orgPlaceholder: "সংস্থা নির্বাচন করুন",
    orgRequiredError: "একটি সংস্থা নির্বাচন করুন।",
    orgSubmitError: "এই ডেলিভারির জন্য একটি সংস্থা নির্বাচন করুন।",
    areaLabel: "লক্ষ্য এলাকা",
    areaPlaceholder: "ফেনী বা নোয়াখালীর একটি এলাকা বাছুন",
    areaDescription:
      "সব সমন্বয়কারী টিমের লাইভ কভারেজ স্ট্যাটাস দেখানো হচ্ছে।",
    statusHeading: "ডিসপ্যাচ স্ট্যাটাস",
    statusPlannedTitle: "পরিকল্পিত ডিসপ্যাচ",
    statusPlannedDesc: "সেভ করার আগে অন্য এনজিও-র সাথে ওভারল্যাপ যাচাই করে",
    statusDeliveredTitle: "ইতিমধ্যে ডেলিভার্ড",
    statusDeliveredDesc:
      "সাথে সাথে এলাকার কভারেজ ও ম্যাপ মার্কার আপডেট করে",
    group2Title: "২. সামগ্রী ও সময়সূচি",
    categoryLabel: "ত্রাণ সামগ্রীর ধরন",
    deliveryDateLabel: "ডেলিভারি তারিখ",
    quantityLabel: "পরিমাণ (ইউনিট)",
    householdsLabel: "উপকৃত পরিবার",
    previewEyebrow: "লাইভ জোন প্রিভিউ",
    previewTitle: "নির্বাচিত এলাকার অবস্থা",
    previewAlreadyCovered: "এলাকাটি ইতিমধ্যে কাভার্ড সীমায় পৌঁছেছে।",
    previewPlannedActiveFormat: "{count}টি পরিকল্পিত ডিসপ্যাচ সক্রিয় আছে।",
    previewOverlapRuns: "সাবমিট করার সময় ওভারল্যাপ চেক চলবে।",
    previewEmptyHint:
      "লাইভ কভারেজ এবং পরিকল্পিত ওভারল্যাপ দেখতে বাম পাশ থেকে একটি ইউনিয়ন বেছে নিন।",
    summaryTitle: "ডিসপ্যাচ সারসংক্ষেপ",
    summarySupply: "সামগ্রী",
    summaryQuantity: "পরিমাণ",
    summaryUnitsFormat: "{count} ইউনিট",
    summaryTargetReach: "লক্ষ্য পরিবার",
    summaryHouseholdsFormat: "{count} পরিবার",
    summaryDate: "তারিখ",
    summaryNotSet: "নির্ধারিত নয়",
    checkingOverlapBtn: "ডুপ্লিকেট কভারেজ যাচাই হচ্ছে...",
    savingBtn: "ডেলিভারি সেভ হচ্ছে...",
    submitPlannedBtn: "ওভারল্যাপ যাচাই ও সেভ",
    submitDeliveredBtn: "ডেলিভার্ড এন্ট্রি সেভ",
    failedSaveError: "ডেলিভারি সেভ করা ব্যর্থ হয়েছে।",
    networkSaveError: "ডেলিভারি সেভ করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।",
    checkFieldsError: "চিহ্নিত ঘরগুলো সঠিকভাবে যাচাই করুন।",
    conflictVerifyError: "এলাকার ওভারল্যাপ যাচাই করা যায়নি।",
    networkConflictError: "ডুপ্লিকেট কভারেজ যাচাইয়ে নেটওয়ার্ক ত্রুটি হয়েছে।",
    conflictHeadingFormat: "{area} এলাকায় সম্ভাব্য ডুপ্লিকেট ত্রাণ",
    conflictCurrentCoverage: "বর্তমান কভারেজ:",
    conflictAlreadyCoveredMsg:
      "এই এলাকা ইতিমধ্যে কাভার্ড পর্যায়ে পৌঁছেছে। অনুগ্রহ করে কাছের কোনো সহায়তাবঞ্চিত এলাকায় এটি বেশি দরকার কি না দেখুন।",
    conflictPlannedListTitle:
      "পার্টনার সংস্থাসমূহের পরিকল্পিত ডিসপ্যাচ:",
    conflictEntryFormat:
      "{category} · পরিমাণ {qty} · লক্ষ্য {households} পরিবার",
    conflictAdvisoryNote:
      "এই সতর্কতাটি পরামর্শমূলক। চাইলে বাতিল করে সহায়তাবঞ্চিত এলাকা বেছে নিতে পারেন, অথবা জরুরি হলে এগিয়ে যেতে পারেন।",
    conflictCancelBtn: "বাতিল",
    conflictSavingBtn: "সেভ হচ্ছে...",
    conflictContinueBtn: "তবুও এগিয়ে যান",
    emptyTableTitle: "এখনো কোনো ডেলিভারি রেকর্ড নেই",
    emptyTableDesc:
      "আপনার সংস্থার প্রথম পরিকল্পিত বা সম্পন্ন ত্রাণ ডিসপ্যাচ লগ করতে উপরের ফর্মটি ব্যবহার করুন।",
    tableAdminTitle: "সাম্প্রতিক ডেলিভারি (সব সংস্থা)",
    tableOrgTitle: "আপনার সংস্থার ডেলিভারি",
    tableDesc:
      "বিতরণ সম্পন্ন হলে পরিকল্পিত এন্ট্রিকে ডেলিভার্ড চিহ্নিত করুন। শুধুমাত্র অ্যাডমিন রেকর্ড এডিট বা ডিলিট করতে পারবেন।",
    updateFailedTitle: "স্ট্যাটাস আপডেট ব্যর্থ হয়েছে",
    updateFailedMsg: "ডেলিভারি স্ট্যাটাস আপডেট করা যায়নি।",
    updateNetworkMsg: "স্ট্যাটাস আপডেটের সময় নেটওয়ার্ক ত্রুটি হয়েছে।",
    colArea: "এলাকা",
    colOrganization: "সংস্থা",
    colItem: "সামগ্রী",
    colQty: "পরিমাণ",
    colHouseholds: "পরিবার",
    colDate: "তারিখ",
    colStatus: "স্ট্যাটাস",
    colAction: "অ্যাকশন",
    markDelivered: "ডেলিভার্ড করুন",
    updating: "আপডেট হচ্ছে...",
    exportCsvBtn: "সিএসভি ডাউনলোড",
    preselectedBannerFormat: "কভারেজ তালিকা থেকে নির্বাচিত এলাকা: {area}",
    searchPlaceholder: "এলাকা, সামগ্রী, স্ট্যাটাস বা তারিখ খুঁজুন...",
    noMatchingTitle: "কোনো ডেলিভারি মেলেনি",
    noMatchingDesc:
      "অন্য এলাকা, সামগ্রীর ধরন, স্ট্যাটাস বা তারিখ দিয়ে খুঁজুন।",
    clearSearchBtn: "সার্চ মুছুন",
    showingCountFormat: "মোট {total}টির মধ্যে {shown}টি ডেলিভারি",
  },
  exchange: {
    pageTitle: "রিসোর্স এক্সচেঞ্জ",
    pageSubtitle:
      "পার্টনার সংস্থাসমূহের মধ্যে বাড়তি সামগ্রী শেয়ার করুন অথবা জরুরি ঘাটতির চাহিদা জানান।",
    supabaseMissingTitle: "সুপাবেস এনভায়রনমেন্ট সেট করা হয়নি",
    supabaseMissingDesc:
      "রিসোর্স এক্সচেঞ্জ বোর্ড ব্যবহার করতে NEXT_PUBLIC_SUPABASE_URL এবং NEXT_PUBLIC_SUPABASE_ANON_KEY যুক্ত করুন।",
    goToSignInBtn: "সাইন ইনে যান",
    errorTitle: "এক্সচেঞ্জ বোর্ড লোড করা যায়নি",
    errorFallbackDesc: "এই মুহূর্তে এক্সচেঞ্জ পোস্ট লোড করা যাচ্ছে না।",
    volunteerBannerTitle: "ফিল্ড ভলান্টিয়ারদের জন্য শুধু দেখার মোড",
    volunteerBannerDesc:
      "সংস্থার কোঅর্ডিনেটররা অফার বা রিকোয়েস্ট পোস্ট করতে, পার্টনার পোস্ট ক্লেইম করতে এবং সম্পন্ন চিহ্নিত করতে পারেন।",
    formTitle: "বাড়তি সামগ্রী বা চাহিদা পোস্ট করুন",
    formDesc:
      "অন্য এনজিও-কে বাড়তি ত্রাণ অফার করুন অথবা ক্ষতিগ্রস্ত এলাকার জন্য জরুরি চাহিদা প্রকাশ করুন।",
    postErrorTitle: "পোস্ট প্রকাশ করা যায়নি",
    postSuccessTitle: "প্রকাশিত হয়েছে",
    offerPublishedMsg: "রিসোর্স অফারটি এক্সচেঞ্জ বোর্ডে পোস্ট হয়েছে।",
    requestPublishedMsg: "রিসোর্স চাহিদাটি এক্সচেঞ্জ বোর্ডে পোস্ট হয়েছে।",
    unablePostError: "এই মুহূর্তে পোস্ট করা যাচ্ছে না। আবার চেষ্টা করুন।",
    postTypeLabel: "পোস্টের ধরন",
    offerOption: "অফার (বাড়তি সামগ্রী)",
    requestOption: "রিকোয়েস্ট (জরুরি প্রয়োজন)",
    categoryLabel: "সামগ্রীর ধরন",
    quantityLabel: "পরিমাণ (ইউনিট)",
    targetAreaLabel: "লক্ষ্য এলাকা (ঐচ্ছিক)",
    optionalAreaPlaceholder: "ঐচ্ছিক এলাকা",
    anyDistrictOption: "যেকোনো / সমগ্র জেলা",
    postingOrgLabel: "পোস্টকারী সংস্থা",
    submitBtn: "এক্সচেঞ্জ বোর্ডে প্রকাশ করুন",
    submittingBtn: "প্রকাশ হচ্ছে...",
    filterTypeLabel: "ধরন অনুযায়ী ফিল্টার",
    allPostsFormat: "সব পোস্ট ({count})",
    offersOnly: "শুধু অফার",
    requestsOnly: "শুধু রিকোয়েস্ট",
    filterStatusLabel: "স্ট্যাটাস ফিল্টার",
    allStatuses: "সব স্ট্যাটাস",
    showingPostsFormat: "মোট {total}টির মধ্যে {shown}টি পোস্ট",
    actionErrorTitle: "এক্সচেঞ্জ অ্যাকশন ব্যর্থ হয়েছে",
    actionFailedMsg: "অ্যাকশনটি সম্পন্ন হয়নি। আবার চেষ্টা করুন।",
    emptyTitle: "কোনো এক্সচেঞ্জ পোস্ট পাওয়া যায়নি",
    emptyDesc:
      "ফিল্টার পরিবর্তন করুন অথবা উপরে নতুন একটি রিসোর্স অফার বা রিকোয়েস্ট পোস্ট করুন।",
    cardTitleFormat: "{category} · {qty} ইউনিট",
    postedByLabel: "পোস্ট করেছে",
    anyDistrictSuffix: "যেকোনো জেলা",
    claimedByLabel: "ক্লেইম করেছে",
    typeOffer: "অফার",
    typeRequest: "রিকোয়েস্ট",
    claimBtn: "ক্লেইম করুন",
    claimingBtn: "ক্লেইম হচ্ছে...",
    fulfillBtn: "সম্পন্ন করুন",
    fulfillingBtn: "আপডেট হচ্ছে...",
    newPostBtn: "নতুন পোস্ট",
    kpiOpenOffers: "খোলা অফার",
    kpiOpenRequests: "খোলা রিকোয়েস্ট",
    kpiClaimedActive: "চলমান",
    kpiFulfilled: "সম্পন্ন",
    kpiUnitsFormat: "{count} ইউনিট",
    searchPlaceholder: "সংস্থা, সামগ্রী বা ইউনিয়ন খুঁজুন...",
    resetBtn: "রিসেট",
    offerCardDesc: "বাড়তি সামগ্রী কাছের পার্টনারদের সাথে শেয়ার করুন",
    requestCardDesc: "ক্ষতিগ্রস্ত এলাকার জন্য জরুরি সামগ্রীর চাহিদা জানান",
    quantityPresetsLabel: "দ্রুত পরিমাণ",
    previewLabel: "বোর্ড প্রিভিউ",
    yourOrgBadge: "আপনার সংস্থা",
    lifecycleOpen: "খোলা",
    lifecycleClaimed: "ক্লেইমড",
    lifecycleFulfilled: "সম্পন্ন",
    claimOfferBtn: "সামগ্রী ক্লেইম করুন",
    claimRequestBtn: "সহায়তা গ্রহণ করুন",
    emptyActionBtn: "প্রথম পোস্ট প্রকাশ করুন",
    resetFiltersBtn: "ফিল্টার রিসেট করুন",
  },
  admin: {
    layoutTitle: "প্ল্যাটফর্ম অ্যাডমিন",
    layoutSubtitle:
      "বন্যা এলাকা, পার্টনার সংস্থা, ইউজার অ্যাকাউন্ট, ডেলিভারি এবং কভারেজ নীতিমালা পরিচালনা করুন।",
    supabaseMissingTitle: "সুপাবেস এনভায়রনমেন্ট সেট করা হয়নি",
    supabaseMissingDesc:
      ".env.local-এ NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY এবং SUPABASE_SERVICE_ROLE_KEY যুক্ত করুন।",
    publicMapBtn: "পাবলিক ম্যাপ",
    logDeliveryBtn: "ডেলিভারি লগ করুন",
    errorTitle: "অ্যাডমিন ওভারভিউ লোড করা যায়নি",
    errorFallbackDesc: "অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।",
    tabsOverview: "ওভারভিউ",
    tabsAreas: "এলাকা",
    tabsOrganizations: "সংস্থা",
    tabsUsers: "ইউজার",
    tabsDeliveries: "ডেলিভারি",
    tabsExchange: "এক্সচেঞ্জ ও সেটিংস",
    tabsActivity: "কার্যক্রম",
    kpiZonesTitle: "পর্যবেক্ষিত এলাকা",
    kpiZonesDetailFormat: "{uncovered}টি বাকি · {covered}টি কাভার্ড",
    kpiManageLink: "পরিচালনা",
    kpiHouseholdsTitle: "সহায়তাপ্রাপ্ত পরিবার",
    kpiHouseholdsDetailFormat: "মোট {total}-এর {pct}%",
    kpiMapLink: "ম্যাপ",
    kpiDispatchesTitle: "মোট লগকৃত ডিসপ্যাচ",
    kpiDispatchesDetailFormat: "{delivered}টি সম্পন্ন · {planned}টি পরিকল্পিত",
    kpiModerateLink: "মডারেশন",
    kpiNetworkTitle: "নেটওয়ার্ক ও এক্সচেঞ্জ",
    kpiNetworkDetailFormat: "{users}টি অ্যাকাউন্ট · {openPosts}টি খোলা পোস্ট",
    kpiUsersLink: "ইউজার",
    uncoveredEyebrow: "জরুরি গ্যাপ",
    uncoveredTitleFormat: "সহায়তা বাকি ইউনিয়ন ({count})",
    uncoveredSubtitle: "যেসব বন্যাদুর্গত এলাকায় এখনো কোনো ত্রাণ পৌঁছায়নি।",
    allCoveredTitle: "সব পর্যবেক্ষিত ইউনিয়নে ত্রাণ পৌঁছেছে",
    allCoveredDesc: "বর্তমান সময়সীমায় সহায়তাবঞ্চিত কোনো এলাকা নেই।",
    rulesSummaryFormat:
      "উইন্ডো: {days} দিন · লক্ষ্য: ≥{threshold}% · {claimed}টি ক্লেইমড এক্সচেঞ্জ",
    tuneRulesLink: "নিয়ম পরিবর্তন",
    ledgerEyebrow: "লাইভ লেজার",
    ledgerTitle: "সকল সংস্থার সাম্প্রতিক ডেলিভারি",
    ledgerSubtitle:
      "যাচাই বা মডারেশনের অপেক্ষায় থাকা সর্বশেষ পরিকল্পিত ও সম্পন্ন ডিসপ্যাচ।",
    ledgerModerateAllLink: "সব পরিচালনা",
    ledgerEmptyTitle: "এখনো কোনো ডেলিভারি লগ হয়নি",
    ledgerEmptyDesc: "পার্টনার সংস্থাসমূহের ডিসপ্যাচ এখানে দেখা যাবে।",
    controlCenterEyebrow: "কন্ট্রোল সেন্টার",
    controlCenterTitle: "অ্যাডমিন মডিউলসমূহ",
    controlCenterSubtitle:
      "সরাসরি সিআরইউডি টেবিল এবং গভর্ন্যান্স সেটিংসে প্রবেশ করুন।",
    modAreasTitle: "এলাকা ও ইউনিয়ন",
    modAreasDesc: "বন্যা এলাকা, জিপিএস লোকেশন এবং পরিবারের সংখ্যা যুক্ত করুন",
    modOrgsTitle: "পার্টনার সংস্থা",
    modOrgsDesc: "এনজিও, ছাত্র সংগঠন এবং স্বেচ্ছাসেবী টিম যুক্ত করুন",
    modUsersTitle: "ইউজার অ্যাকাউন্ট",
    modUsersDesc: "কোঅর্ডিনেটর ও ভলান্টিয়ার অ্যাক্সেস এবং সংস্থা নির্ধারণ করুন",
    modDeliveriesTitle: "ডেলিভারি লেজার",
    modDeliveriesDesc: "সংস্থাসমূহের ত্রাণ এন্ট্রি যাচাই ও এডিট করুন",
    modExchangeTitle: "এক্সচেঞ্জ ও থ্রেশহোল্ড",
    modExchangeDesc: "এক্সচেঞ্জ পোস্ট এবং কভারেজ উইন্ডোর নিয়মাবলি পরিবর্তন করুন",
    modActivityTitle: "কার্যক্রম ও অডিট লগ",
    modActivityDesc: "সংস্থাভিত্তিক ও প্ল্যাটফর্মব্যাপী অডিট ইতিহাস দেখুন",
    dispatchBtn: "পাঠান",
  },
  activity: {
    pageTitle: "সংস্থার কার্যক্রম ও অডিট লগ",
    pageSubtitle:
      "আপনার সংস্থার ডেলিভারি এবং রিসোর্স এক্সচেঞ্জের স্বচ্ছ ও অপরিবর্তনীয় টাইমলাইন।",
    adminSectionTitle: "প্ল্যাটফর্ম অডিট ও কার্যক্রম লগ",
    adminSectionSubtitle:
      "সকল পার্টনার সংস্থা এবং অ্যাডমিন কার্যক্রমের সংস্থাভিত্তিক সমন্বিত অডিট ইতিহাস।",
    supabaseMissingTitle: "সুপাবেস এনভায়রনমেন্ট সেট করা হয়নি",
    supabaseMissingDesc:
      "লাইভ অডিট ইতিহাস দেখতে NEXT_PUBLIC_SUPABASE_URL এবং NEXT_PUBLIC_SUPABASE_ANON_KEY যুক্ত করুন।",
    tableMissingTitle: "অডিট লগ টেবিল এখনো তৈরি করা হয়নি",
    tableMissingDesc:
      "লাইভ অডিট লগ চালু করতে সুপাবেস এসকিউএল এডিটরে supabase/migrations/20261231000001_activity_logs.sql ফাইলটি রান করুন।",
    goToSignInBtn: "সাইন ইনে যান",
    errorTitle: "কার্যক্রম লগ লোড করা যায়নি",
    errorFallbackDesc: "এই মুহূর্তে সংস্থার অডিট লগ লোড করা যাচ্ছে না।",
    viewModeGrouped: "সংস্থা অনুযায়ী গ্রুপ",
    viewModeFeed: "সময়ানুক্রমিক তালিকা",
    filterEntityLabel: "কার্যক্রমের ধরন",
    filterOrgLabel: "সংস্থা",
    allOrgs: "সব সংস্থা",
    allEntities: "সব কার্যক্রম",
    entityDelivery: "ডেলিভারি",
    entityExchange: "রিসোর্স এক্সচেঞ্জ",
    entityArea: "বন্যা এলাকা",
    entityOrganization: "পার্টনার সংস্থা",
    entityUser: "ইউজার অ্যাকাউন্ট",
    entitySettings: "নীতিমালা ও সেটিংস",
    searchLabel: "কার্যক্রম খুঁজুন",
    searchPlaceholder: "সদস্য, এলাকা, সামগ্রী বা সংস্থা লিখুন...",
    resetFiltersBtn: "রিসেট",
    showingEventsFormat: "মোট {total}টির মধ্যে {shown}টি কার্যক্রম",
    platformGovernanceGroup: "প্ল্যাটফর্ম গভর্ন্যান্স",
    platformGovernanceType: "জেলা অ্যাডমিন কার্যক্রম",
    orgEventsCountFormat: "{count}টি কার্যক্রম",
    orgMembersCountFormat: "{count} জন সক্রিয় সদস্য",
    latestActivityPrefix: "সর্বশেষ:",
    expandGroupBtn: "বিস্তারিত",
    collapseGroupBtn: "সংকুচিত",
    emptyTitle: "কোনো কার্যক্রম রেকর্ড পাওয়া যায়নি",
    emptyDesc:
      "ডেলিভারি লগ, এক্সচেঞ্জ ক্লেইম এবং সমন্বয় কার্যক্রম এখানে স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।",
    noOrgNotice:
      "সংস্থার কার্যক্রম টাইমলাইন দেখতে অ্যাডমিন থেকে আপনার প্রোফাইলে একটি সংস্থা যুক্ত করুন।",
    appendOnlyBadge: "অপরিবর্তনীয় অডিট ট্রেল",
    exportCsvBtn: "সিএসভি ডাউনলোড",
  },
  charts: {
    coverageMixEyebrow: "কভারেজ বিভাজন",
    coverageStatusTitle: "এলাকার কভারেজ স্ট্যাটাস",
    coverageStatusSubtitle: "পর্যবেক্ষিত বন্যা ইউনিয়নগুলোর বর্তমান চিত্র",
    reachedCenterLabel: "পৌঁছেছে",
    zonesCountFormat: "{count}টি এলাকা",
    noZonesLabel: "এলাকা নেই",
    timelineEyebrow: "ডিসপ্যাচ টাইমলাইন",
    timelineDefaultTitle: "ডেলিভার্ড বনাম পরিকল্পিত অগ্রগতি",
    timelineDefaultSubtitle: "তারিখ অনুযায়ী পৌঁছানো ও পরিকল্পিত পরিবার",
    timelineEmptyMsg:
      "এখনো কোনো ডেলিভারি তারিখ লগ হয়নি। লগ করা হলে এখানে দেখা যাবে।",
    categoryEyebrow: "সামগ্রীর বিন্যাস",
    categoryDefaultTitle: "সামগ্রী অনুযায়ী উপকৃত পরিবার",
    categoryDefaultSubtitle: "লগকৃত ত্রাণের ধরন অনুযায়ী বণ্টন",
    categoryEmptyMsg: "এখনো কোনো সামগ্রীভিত্তিক ডেলিভারি রেকর্ড হয়নি।",
    tooltipDispatchesLabel: "ডিসপ্যাচ:",
    tooltipDispatchSingular: "টি ডিসপ্যাচ",
    tooltipDispatchPlural: "টি ডিসপ্যাচ",
    tooltipHouseholdsLabel: "পরিবার:",
    tooltipUnitsLabel: "ইউনিট:",
  },
  notFound: {
    badge: "Error 404 · পেজ পাওয়া যায়নি",
    code: "404",
    title: "এই ত্রাণ সমন্বয় পেজটি খুঁজে পাওয়া যায়নি",
    description:
      "আপনি যে পেজ বা লিংকটি খুঁজছেন তা সরানো হয়েছে অথবা এটি বর্তমানে সক্রিয় নেই। নিচের লিংকগুলো থেকে লাইভ কভারেজ ম্যাপ ও সমন্বয় টুলসে ফিরে যেতে পারেন।",
    primaryCta: "হোম ওভারভিউতে ফিরুন",
    secondaryCta: "কভারেজ ম্যাপ দেখুন",
    quickLinksHeading: "লাইভ সমন্বয় কার্যক্রমে ফিরে যান",
    linkDeliveriesTitle: "ত্রাণ ডেলিভারি",
    linkDeliveriesDesc: "ডিসপ্যাচ লগ করুন ও ডুপ্লিকেট যাচাই করুন",
    linkExchangeTitle: "রিসোর্স এক্সচেঞ্জ",
    linkExchangeDesc: "বাড়তি সামগ্রী শেয়ার বা চাহিদা ক্লেইম করুন",
    linkPortalSignedOutTitle: "পার্টনার সাইন ইন",
    linkPortalSignedOutDesc: "কোঅর্ডিনেটর, ভলান্টিয়ার বা অ্যাডমিন পোর্টাল",
    linkPortalSignedInTitle: "আপনার ড্যাশবোর্ড",
    linkPortalSignedInDesc: "সরাসরি আপনার লাইভ কর্মক্ষেত্রে ফিরে যান",
  },
  docsPage: {
    title: "প্ল্যাটফর্ম ডকুমেন্টেশন ও বিচারক নির্দেশিকা",
    subtitle:
      "আর্কিটেকচার, এসডিজি ১৭ সমন্বয়, সেটআপ ধাপ, ডেমো অ্যাকাউন্ট তথ্য ও থার্ড-পার্টি বিবরণী।",
    englishSpecNotice:
      "প্রযুক্তিগত স্পেসিফিকেশন, এপিআই বিবরণ ও অডিট তথ্য বিচারকদের সুবিধার্থে ইংরেজিতে উপস্থাপিত হয়েছে।",
    openSignInBtn: "ডেমো সাইন ইন",
    openMapBtn: "কভারেজ ম্যাপ",
    tocHeading: "সূচিপত্র",
    copyBtn: "কপি",
    copiedBtn: "কপি হয়েছে",
    navOverview: "ওভারভিউ ও এসডিজি ১৭",
    navCredentials: "ডেমো অ্যাকাউন্ট",
    navFeatures: "বৈশিষ্ট্য ও ডেমো ধাপ",
    navArchitecture: "আর্কিটেকচার ও নিরাপত্তা",
    navSetup: "সেটআপ ও টেক স্ট্যাক",
    navSyntheticData: "কৃত্রিম ডেটা বিবৃতি",
    navDisclosures: "লাইব্রেরি ও এআই বিবৃতি",
    navLimitations: "সীমাবদ্ধতা ও প্রস্তাবনা",
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  bn,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}
