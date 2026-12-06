import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('mock job search', () => {
  it('keeps only the search box and three category tabs in the header', () => {
    render(<App />)
    const header = screen.getByRole('banner')
    expect(within(header).getByRole('textbox', { name: 'Search jobs' })).toBeVisible()
    expect(within(header).queryByRole('link')).not.toBeInTheDocument()
    expect(within(header).queryByRole('navigation')).not.toBeInTheDocument()
    const tabs = within(header).getAllByRole('tab')
    expect(tabs.map(tab => tab.textContent)).toEqual(['Jobs', 'Shop', 'Cart'])
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
  })

  it('selects a listing and omits removed header/detail elements', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    expect(container.querySelector('.results-heading')).toBeNull()
    expect(container.querySelector('.work-mode')).toBeNull()
    expect(container.querySelector('.job-actions')).toBeNull()
    expect(container.querySelector('.people-section')).toBeNull()
    expect(container.querySelector('.social-proof')).toBeNull()
    expect(container.querySelector('.dismiss')).toBeNull()
    expect(container.querySelector('.job-timestamp')).toBeNull()
    expect(container.querySelector('.job-benefits')).toBeNull()
    expect(container.querySelector('.verified')).toBeNull()
    expect(container.querySelector('.more-wrapper')).toBeNull()
    expect(container.querySelector('.match-avatars')).toBeNull()
    expect(container.querySelector('.feedback-row span')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Easy Apply' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'In my network' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Under 10 applicants' })).not.toBeInTheDocument()
    expect(container.querySelectorAll('.detail-meta')).toHaveLength(1)
    expect(container.querySelector('.detail-meta')).toHaveTextContent('Zurich, Zurich, Switzerland · Reposted 1 week ago')
    expect(container.querySelector('.detail-meta')?.textContent).not.toMatch(/applicants|clicked apply/i)

    await user.click(screen.getByRole('button', { name: 'Agentic Software Engineer I, New York, NY (Hybrid)' }))
    const detail = screen.getByRole('region', { name: 'Job details' })
    expect(within(detail).getByRole('heading', { name: 'Agentic Software Engineer I' })).toBeVisible()
    expect(within(detail).queryByText('Stand out from the competition')).not.toBeInTheDocument()
  })

  it('combines filters and resets an empty search', async () => {
    const user = userEvent.setup()
    render(<App />)
    const results = screen.getByRole('region', { name: 'Job results' })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Date posted' }), '7')
    expect(within(results).getAllByRole('article')).toHaveLength(5)
    await user.selectOptions(screen.getByRole('combobox', { name: 'Date posted' }), '1')
    expect(within(results).getAllByRole('article')).toHaveLength(1)
    await user.type(screen.getByRole('textbox', { name: 'Search jobs' }), 'no-such-company')
    expect(screen.getByRole('heading', { name: 'No matching jobs' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Reset search' }))
    expect(within(results).getAllByRole('article')).toHaveLength(7)
    expect(screen.getByRole('textbox', { name: 'Search jobs' })).toHaveValue('')
  })

  it('shows mock match details and records thumbs feedback', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Show match details' }))
    expect(screen.getByText('Illustrative match only, based on a mock profile.')).toBeVisible()
    const helpfulButton = screen.getByRole('button', { name: 'Match information is helpful' })
    await user.click(helpfulButton)
    expect(helpfulButton).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Match information is not helpful' })).toBeVisible()
  })

  it('switches to the shop tab with domain filters and item details', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('tab', { name: 'Shop' }))
    expect(screen.getByRole('textbox', { name: 'Search clothes' })).toHaveAttribute('placeholder', 'Describe the outfit or piece you want')

    const results = screen.getByRole('region', { name: 'Clothing results' })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Price range' }), '50')
    await user.click(screen.getByRole('button', { name: 'On sale' }))
    await user.click(screen.getByRole('button', { name: 'Express delivery' }))
    expect(within(results).getAllByRole('article')).toHaveLength(2)

    const detail = screen.getByRole('region', { name: 'Item details' })
    expect(within(detail).getByRole('heading', { name: 'Relaxed Selvedge Denim Jeans — Raw Indigo' })).toBeVisible()
  })

  it('switches to the cart tab, filters by aisle, and preserves per-tab state', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('tab', { name: 'Shop' }))
    await user.click(screen.getByRole('button', { name: 'On sale' }))

    await user.click(screen.getByRole('tab', { name: 'Cart' }))
    expect(screen.getByRole('textbox', { name: 'Search supermarket items' })).toHaveAttribute('placeholder', 'Describe the groceries you need')

    const results = screen.getByRole('region', { name: 'Grocery results' })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Aisle' }), 'Fresh produce')
    await user.click(screen.getByRole('button', { name: 'Organic' }))
    await user.click(screen.getByRole('button', { name: 'Weekly offer' }))
    expect(within(results).getAllByRole('article')).toHaveLength(1)

    const detail = screen.getByRole('region', { name: 'Product details' })
    expect(within(detail).getByRole('heading', { name: 'Honeycrisp Apples — 1kg Bag' })).toBeVisible()

    await user.click(screen.getByRole('tab', { name: 'Shop' }))
    expect(screen.getByRole('button', { name: 'On sale' })).toHaveAttribute('aria-pressed', 'true')
  })
})
