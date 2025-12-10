catalog__container (HTML div)
└── PrimeCatalogContainer (Root Component)
    ├── ALMErrorBoundary
    │   └── Provider (Adobe Spectrum)
    │       └── pageContainer (div)
    │           ├── headerContainer (div)
    │           │   ├── Heading (h1) - Page Title
    │           │   ├── PrimeCatalogSearch (if data-show-search="true")
    │           │   │   ├── TextField (Adobe Spectrum)
    │           │   │   ├── Search suggestions dropdown
    │           │   │   ├── Checkbox (for auto-complete)
    │           │   │   └── History/Popular suggestions
    │           │   ├── descriptionContainer
    │           │   │   ├── Catalog description
    │           │   │   └── Search result links
    │           │   ├── sortAndChangeLayoutContainer (Desktop)
    │           │   │   ├── ALMCustomPicker (Sort dropdown)
    │           │   │   └── View toggle buttons (Grid/List)
    │           │   └── mobileButtonsContainer (Mobile/Tablet)
    │           │       ├── View toggle buttons
    │           │       ├── Filter button
    │           │       ├── Sort button
    │           │       └── ALMDialog (for mobile sort)
    │           │           └── ListBox
    │           │
    │           ├── filtersAndListContainer (div)
    │           │   ├── PrimeCatalogFilters (if data-show-filters="true")
    │           │   │   ├── PrimeCatalogFilterListItem (multiple, Desktop)
    │           │   │   │   ├── Accordion header
    │           │   │   │   ├── Search input (for searchable filters)
    │           │   │   │   └── PrimeCheckBox (multiple options)
    │           │   │   ├── PrimeCatalogFiltersMobile (Mobile/Tablet)
    │           │   │   │   └── ALMDialog
    │           │   │   │       ├── ALMDialogHeader
    │           │   │   │       ├── PrimeCatalogFilterListItem
    │           │   │   │       └── Apply/Clear buttons
    │           │   │   ├── RangeSlider (for price filter)
    │           │   │   └── NumberField (for price inputs)
    │           │   │
    │           │   └── listContainer (div)
    │           │       ├── PrimeSelectedFiltersList (Desktop only)
    │           │       │   └── Selected filter chips with remove buttons
    │           │       │
    │           │       ├── PrimeTrainingsContainer
    │           │       │   ├── PrimeFeedbackWrapper (conditional)
    │           │       │   │   └── L1 Feedback dialog
    │           │       │   │
    │           │       │   └── Trainings List/Grid
    │           │       │       ├── **List View:**
    │           │       │       │   └── PrimeTrainingList (multiple)
    │           │       │       │       ├── Training thumbnail
    │           │       │       │       ├── Training details
    │           │       │       │       ├── Skills, ratings, effectiveness
    │           │       │       │       ├── Snippets (search highlights)
    │           │       │       │       ├── Action buttons (Enroll, View, etc.)
    │           │       │       │       └── Job Aid download/view buttons
    │           │       │       │
    │           │       │       └── **Card View:**
    │           │       │           └── PrimeTrainingCardV2 (multiple)
    │           │       │               ├── Card image with format/price badges
    │           │       │               ├── Duration display
    │           │       │               ├── ProgressBar (if enrolled)
    │           │       │               ├── Training name & description
    │           │       │               ├── Skills display
    │           │       │               ├── Author info
    │           │       │               ├── Rating & effectiveness
    │           │       │               ├── PRL info (Products/Roles/Levels)
    │           │       │               ├── Action buttons
    │           │       │               ├── Bookmark button
    │           │       │               ├── Three-dot menu (more options)
    │           │       │               └── Job Aid specific UI
    │           │       │
    │           │       └── Load more trigger element
    │           │       └── ALMLoader (while loading)
    │           │
    │           └── ALMGoToTop (Scroll to top button)