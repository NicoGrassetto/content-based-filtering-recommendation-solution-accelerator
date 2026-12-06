import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, BriefcaseBusiness, Check, ChevronDown,
  Search, ShoppingCart, Sparkles, ThumbsDown, ThumbsUp, X,
} from 'lucide-react'
import {
  tabList, tabs, type BrandName, type CatalogItem, type TabId,
} from './catalog'

function BrandLogo({ brand, small = false }: { brand: BrandName; small?: boolean }) {
  const size = small ? 'small' : ''
  switch (brand) {
    case 'Deloitte':
      return <span className={`company-logo ${size}`} aria-label={`${brand} logo`}><span className="deloitte">D<span>.</span></span></span>
    case 'Palantir Technologies':
      return <span className={`company-logo ${size}`} aria-label={`${brand} logo`}><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="10" /><path d="m9 29 11 6 11-6" /></svg></span>
    case 'Genesys':
      return <span className={`company-logo ${size} genesys`} aria-label={`${brand} logo`}><span className="genesys-mark"><i /><i /><i /></span></span>
    case 'NewRocket':
      return <span className={`company-logo ${size}`} aria-label={`${brand} logo`}><svg className="rocket" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12" /><path d="M9 34 31 6M11 11l18 18M16 24l-2-9 11-2-2 11Z" /></svg></span>
    case 'COS':
      return <span className={`company-logo ${size} brand-cos`} aria-label={`${brand} logo`}><span className="brand-wordmark cos">COS</span></span>
    case 'ARKET':
      return <span className={`company-logo ${size} brand-arket`} aria-label={`${brand} logo`}><span className="brand-wordmark arket">ARKET</span></span>
    case 'UNIQLO':
      return <span className={`company-logo ${size} brand-uniqlo`} aria-label={`${brand} logo`}><span className="uniqlo-grid"><span>UNI</span><span>QLO</span></span></span>
    case 'Massimo Dutti':
      return <span className={`company-logo ${size} brand-dutti`} aria-label={`${brand} logo`}><span className="brand-wordmark dutti">MD</span></span>
    case 'Patagonia':
      return (
        <span className={`company-logo ${size} brand-patagonia`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M5 29 14 14l6 9 6-12 9 18Z" />
            <path d="M5 33h30" />
          </svg>
        </span>
      )
    case 'Carhartt WIP':
      return (
        <span className={`company-logo ${size} brand-carhartt`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M29 14c-4-4-11-4-15 1-3 4-3 10 1 13 4 3 10 3 14-1" />
            <path d="M12 22c3-5 11-6 17-3" />
          </svg>
        </span>
      )
    case 'Village Bakery':
      return (
        <span className={`company-logo ${size} brand-bakery`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M9 24c0-7 5-12 11-12s11 5 11 12v4H9Z" />
            <path d="M15 16l3 6M21 15l3 7M26 17l2 5" />
          </svg>
        </span>
      )
    case 'Meadow Farm':
      return (
        <span className={`company-logo ${size} brand-farm`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 8c6 0 10 9 10 15a10 10 0 0 1-20 0c0-6 4-15 10-15Z" />
            <path d="M16 25c1 2 4 3 7 1" />
          </svg>
        </span>
      )
    case 'Colle Verde':
      return (
        <span className={`company-logo ${size} brand-olive`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 8c5 7 9 12 9 17a9 9 0 1 1-18 0c0-5 4-10 9-17Z" />
            <path d="M17 25a4 4 0 0 0 4 4" />
          </svg>
        </span>
      )
    case 'Alpine Dairy':
      return (
        <span className={`company-logo ${size} brand-dairy`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M16 8h8v5l4 5v14H12V18l4-5Z" />
            <path d="M12 23h16" />
          </svg>
        </span>
      )
    case 'Orchard Co-op':
      return (
        <span className={`company-logo ${size} brand-orchard`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 14c-6-2-11 3-10 10 1 6 5 9 10 8 5 1 9-2 10-8 1-7-4-12-10-10Z" />
            <path d="M20 13c0-4 3-6 6-6" />
          </svg>
        </span>
      )
    case 'Pastificio Roma':
      return (
        <span className={`company-logo ${size} brand-pasta`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <rect x="11" y="10" width="6" height="20" rx="2" />
            <rect x="23" y="10" width="6" height="20" rx="2" />
            <path d="M14 14v12M26 14v12" />
          </svg>
        </span>
      )
    case 'Sunfield Growers':
      return (
        <span className={`company-logo ${size} brand-tomato`} aria-label={`${brand} logo`}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="23" r="10" />
            <path d="M20 13V8M15 13l5 2 5-2" />
          </svg>
        </span>
      )
  }
}

function TabIcon({ tabId }: { tabId: TabId }) {
  if (tabId === 'jobs') return <BriefcaseBusiness size={18} />
  if (tabId === 'clothes') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8.5 9V7.5a3.5 3.5 0 0 1 7 0V9" />
        <path d="M4.5 9h15l-1.6 11H6.1L4.5 9Z" />
      </svg>
    )
  }
  return <ShoppingCart size={18} />
}

const regionLabels: Record<TabId, { results: string; detail: string }> = {
  jobs: { results: 'Job results', detail: 'Job details' },
  clothes: { results: 'Clothing results', detail: 'Item details' },
  supermarket: { results: 'Grocery results', detail: 'Product details' },
}

function ResultCard({
  item, selected, onSelect,
}: {
  item: CatalogItem
  selected: boolean
  onSelect: () => void
}) {
  return (
    <article className={`job-card ${selected ? 'selected' : ''}`}>
      <button className="job-card-main" onClick={onSelect} aria-pressed={selected} aria-label={`${item.title}, ${item.cardMeta}`}>
        <BrandLogo brand={item.brand} />
        <span className="job-card-content">
          <span className="job-card-title">{item.title}</span>
          <span className="company-name">{item.cardSubtitle}</span>
          <span className="muted job-location">{item.cardMeta}</span>
        </span>
      </button>
    </article>
  )
}

interface TabState {
  query: string
  selectValue: string
  toggle1: boolean
  toggle2: boolean
  toggle3: boolean
  selectedId: number
}

const initialTabState: Record<TabId, TabState> = {
  jobs: { query: '', selectValue: 'any', toggle1: false, toggle2: false, toggle3: false, selectedId: 1 },
  clothes: { query: '', selectValue: 'any', toggle1: false, toggle2: false, toggle3: false, selectedId: 101 },
  supermarket: { query: '', selectValue: 'any', toggle1: false, toggle2: false, toggle3: false, selectedId: 201 },
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('jobs')
  const [tabStates, setTabStates] = useState<Record<TabId, TabState>>(initialTabState)
  const [matchExpanded, setMatchExpanded] = useState(false)
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null)
  const [mobileDetail, setMobileDetail] = useState(false)
  const detailRef = useRef<HTMLElement>(null)

  const tab = tabs[activeTab]
  const state = tabStates[activeTab]

  function updateState(patch: Partial<TabState>) {
    setTabStates(prev => ({ ...prev, [activeTab]: { ...prev[activeTab], ...patch } }))
  }

  const normalizedQuery = state.query.toLowerCase()
  const visibleItems = tab.items.filter(item =>
    item.searchHaystack.includes(normalizedQuery)
    && (state.selectValue === 'any'
      || (tab.selectMode === 'maxNumber'
        ? Number(item.selectValue) <= Number(state.selectValue)
        : item.selectValue === state.selectValue))
    && (!state.toggle1 || item.toggle1)
    && (!state.toggle2 || item.toggle2)
    && (!state.toggle3 || item.toggle3),
  )
  const selected = visibleItems.find(item => item.id === state.selectedId) ?? visibleItems[0]

  useEffect(() => {
    document.title = tab.pageTitle
  }, [tab.pageTitle])

  useEffect(() => {
    detailRef.current?.scrollTo?.({ top: 0 })
    setMatchExpanded(false)
    setFeedback(null)
  }, [activeTab, selected?.id])

  function switchTab(nextTab: TabId) {
    setActiveTab(nextTab)
    setMobileDetail(false)
  }

  function resetFilters() {
    updateState({
      query: '',
      selectValue: 'any',
      toggle1: false,
      toggle2: false,
      toggle3: false,
    })
  }

  const hasActiveFilters = state.selectValue !== 'any' || state.toggle1 || state.toggle2 || state.toggle3

  return (
    <div className="app">
      <header className="topbar">
        <label className="search-box">
          <Search size={20} />
          <input
            aria-label={tab.searchLabel}
            placeholder={tab.searchPlaceholder}
            value={state.query}
            onChange={event => updateState({ query: event.target.value })}
          />
          {state.query && (
            <button className="icon-button" aria-label="Clear search" onClick={() => updateState({ query: '' })}>
              <X size={18} />
            </button>
          )}
        </label>

        <div className="domain-tabs" role="tablist" aria-label="Browse categories">
          {tabList.map(tabItem => (
            <button
              key={tabItem.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tabItem.id}
              className={`domain-tab ${activeTab === tabItem.id ? 'active' : ''}`}
              onClick={() => switchTab(tabItem.id)}
            >
              <TabIcon tabId={tabItem.id} />
              <span>{tabItem.label}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="filter-bar">
        <div className="filter-inner">
          <label className={`filter-pill date-filter ${state.selectValue !== 'any' ? 'filter-active' : ''}`}>
            <select
              aria-label={tab.selectLabel}
              value={state.selectValue}
              onChange={event => updateState({ selectValue: event.target.value })}
            >
              {tab.selectOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <ChevronDown size={16} />
          </label>
          {tab.toggle1Label && (
            <button
              className={`filter-pill ${state.toggle1 ? 'filter-active' : ''}`}
              aria-pressed={state.toggle1}
              onClick={() => updateState({ toggle1: !state.toggle1 })}
            >
              {tab.toggle1Label}
            </button>
          )}
          {tab.toggle2Label && (
            <button
              className={`filter-pill ${state.toggle2 ? 'filter-active' : ''}`}
              aria-pressed={state.toggle2}
              onClick={() => updateState({ toggle2: !state.toggle2 })}
            >
              {tab.toggle2Label}
            </button>
          )}
          {tab.toggle3Label && (
            <button
              className={`filter-pill ${state.toggle3 ? 'filter-active' : ''}`}
              aria-pressed={state.toggle3}
              onClick={() => updateState({ toggle3: !state.toggle3 })}
            >
              {tab.toggle3Label}
            </button>
          )}
          {hasActiveFilters && <button className="text-button reset-button" onClick={resetFilters}>Reset</button>}
        </div>
      </div>

      <main className={`workspace ${mobileDetail ? 'mobile-detail-open' : ''}`}>
        <section className="results-panel" aria-label={regionLabels[activeTab].results}>
          <div className="job-list">
            {visibleItems.map(item => (
              <ResultCard
                key={item.id}
                item={item}
                selected={selected?.id === item.id}
                onSelect={() => { updateState({ selectedId: item.id }); setMobileDetail(true) }}
              />
            ))}
            {visibleItems.length === 0 && (
              <div className="empty-state">
                <Search size={32} />
                <h2>{tab.emptyTitle}</h2>
                <p>{tab.emptyBody}</p>
                <button className="primary-button" onClick={resetFilters}>Reset search</button>
              </div>
            )}
          </div>
        </section>

        <section className="detail-panel" ref={detailRef} aria-label={regionLabels[activeTab].detail}>
          <button className="text-button back-button" onClick={() => setMobileDetail(false)}>
            <ArrowLeft size={18} /> {tab.backLabel}
          </button>
          {selected ? <>
            <div className="job-detail-heading">
              <div className="company-row">
                <BrandLogo brand={selected.brand} small />
                <span>{selected.brand}</span>
              </div>
              <h2 className="detail-title">{selected.title}</h2>
              <p className="detail-meta">{selected.detailMeta}</p>
            </div>

            <div className="match-card bordered-card">
              <div className="match-header">
                <h3>{selected.matchHeadingPrefix} <span>match</span> {selected.matchHeadingSuffix}</h3>
              </div>
              <button className="match-button" aria-expanded={matchExpanded} onClick={() => setMatchExpanded(!matchExpanded)}>
                <Sparkles size={18} fill="currentColor" />
                {matchExpanded ? 'Hide match details' : 'Show match details'}
              </button>
              {matchExpanded && (
                <div className="match-details">
                  {selected.matchReasons.map(reason => <p key={reason}><Check size={16} /> {reason}</p>)}
                  <small>{selected.matchDisclaimer}</small>
                </div>
              )}
              <div className="feedback-row">
                <div>
                  <button
                    className={`icon-button ${feedback === 'up' ? 'feedback-selected' : ''}`}
                    aria-label="Match information is helpful"
                    aria-pressed={feedback === 'up'}
                    onClick={() => setFeedback(feedback === 'up' ? null : 'up')}
                  >
                    <ThumbsUp size={19} />
                  </button>
                  <button
                    className={`icon-button ${feedback === 'down' ? 'feedback-selected' : ''}`}
                    aria-label="Match information is not helpful"
                    aria-pressed={feedback === 'down'}
                    onClick={() => setFeedback(feedback === 'down' ? null : 'down')}
                  >
                    <ThumbsDown size={19} />
                  </button>
                </div>
              </div>
            </div>

            <section className="about-section">
              <h3>{selected.aboutHeading}</h3>
              <h4>{selected.aboutSubheading}</h4>
              <p><strong>{selected.aboutKeyLabel}</strong> {selected.aboutKeyValue}</p>
              <p>{selected.description}</p>
              <h4>{selected.bulletsHeading}</h4>
              <ul>{selected.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
              <h4>{selected.closingHeading}</h4>
              <p>{selected.closingText}</p>
              <p className="mock-note">{tab.mockNote}</p>
            </section>
          </> : (
            <div className="empty-state">
              <TabIcon tabId={activeTab} />
              <h2>{tab.emptyDetailTitle}</h2>
              <p>{tab.emptyDetailBody}</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
