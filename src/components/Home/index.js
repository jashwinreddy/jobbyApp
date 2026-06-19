import {Component} from 'react'
import {withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import Header from '../Header'
import './index.css'

const BASE_URL =
  'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'
const ROWS_PER_PAGE = 10

class Home extends Component {
  state = {
    dashData: null,
    referralsList: [],
    loading: true,
    errorMsg: '',
    searchText: '',
    sortOrder: 'desc',
    currentPage: 1,
  }

  componentDidMount() {
    this.fetchReferrals()
  }

  fetchReferrals = async () => {
    this.setState({loading: true, errorMsg: ''})

    const {searchText, sortOrder} = this.state
    const token = Cookies.get('jwt_token')

    if (!token) {
      const {history} = this.props
      history.replace('/login')
      return
    }

    let url = BASE_URL
    const params = []
    if (searchText) params.push(`search=${encodeURIComponent(searchText)}`)
    if (sortOrder) params.push(`sort=${sortOrder}`)
    if (params.length > 0) url = `${url}?${params.join('&')}`

    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }

    try {
      const response = await fetch(url, options)

      if (response.status === 401) {
        Cookies.remove('jwt_token')
        const {history} = this.props
        history.replace('/login')
        return
      }

      const json = await response.json()

      if (response.ok === true) {
        this.setState({
          dashData: json.data,
          referralsList: json.data.referrals || [],
          loading: false,
          currentPage: 1,
        })
      } else {
        this.setState({
          errorMsg: `Error ${response.status}: ${
            json.message || 'Failed to load data'
          }`,
          loading: false,
        })
      }
    } catch (error) {
      this.setState({
        errorMsg: 'Network error. Please try again.',
        loading: false,
      })
    }
  }

  onChangeSearch = e => {
    this.setState({searchText: e.target.value}, () => {
      this.fetchReferrals()
    })
  }

  onChangeSort = e => {
    this.setState({sortOrder: e.target.value}, () => {
      this.fetchReferrals()
    })
  }

  onClickPrev = () => {
    this.setState(prev => ({currentPage: prev.currentPage - 1}))
  }

  onClickNext = () => {
    this.setState(prev => ({currentPage: prev.currentPage + 1}))
  }

  onClickRow = id => {
    const {history} = this.props
    history.push(`/referral/${id}`)
  }

  onClickCopy = text => {
    navigator.clipboard.writeText(text).catch(() => {})
  }

  formatDate = dateStr => {
    if (!dateStr) return ''
    return dateStr.replace(/-/g, '/')
  }

  formatProfit = profit =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(profit)

  renderReferralsList = () => {
    const {referralsList, currentPage} = this.state

    const totalPages = Math.ceil(referralsList.length / ROWS_PER_PAGE)
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE
    const endIndex = startIndex + ROWS_PER_PAGE
    const currentRows = referralsList.slice(startIndex, endIndex)

    return (
      <>
        <ul className="referrals-table">
          <li className="referrals-table-header-row">
            <span className="referrals-table th">Name</span>
            <span className="referrals-table th">Service</span>
            <span className="referrals-table th">Date</span>
            <span className="referrals-table th">Profit</span>
          </li>

          {currentRows.length === 0 ? (
            <li className="no-data-msg">No matching entries</li>
          ) : (
            currentRows.map(row => (
              <li
                key={row.id}
                className="referrals-table-row"
                onClick={() => this.onClickRow(row.id)}
              >
                <span className="referrals-table td">{row.name}</span>
                <span className="referrals-table td">{row.serviceName}</span>
                <span className="referrals-table td">
                  {this.formatDate(row.date)}
                </span>
                <span className="referrals-table td">
                  {this.formatProfit(row.profit)}
                </span>
              </li>
            ))
          )}
        </ul>

        {referralsList.length > 0 && (
          <div className="pagination-section">
            <span className="pagination-info">
              Showing {startIndex + 1}–
              {Math.min(endIndex, referralsList.length)} of{' '}
              {referralsList.length} entries
            </span>
            <div className="pagination-btns">
              <button
                type="button"
                className="page-btn"
                onClick={this.onClickPrev}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <button
                type="button"
                className="page-btn"
                onClick={this.onClickNext}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </>
    )
  }

  render() {
    const {dashData, loading, errorMsg, searchText, sortOrder} = this.state

    const metrics = dashData ? dashData.metrics || [] : []
    const serviceSummary = dashData ? dashData.serviceSummary || {} : {}
    const referralLink =
      dashData && dashData.referral ? dashData.referral.link : ''
    const referralCode =
      dashData && dashData.referral ? dashData.referral.code : ''

    return (
      <>
        <Header />
        <div className="main-content">
          <div className="dashboard-header">
            <h1>Referral Dashboard</h1>
            <p>
              Track your referrals, earnings, and partner activity in one place.
            </p>
          </div>

          {loading && <p className="loading-text">Loading...</p>}

          {!loading && errorMsg !== '' && (
            <div className="error-msg" role="alert">
              {errorMsg}
            </div>
          )}

          {!loading && errorMsg === '' && dashData !== null && (
            <>
              <section aria-label="Overview metrics">
                <h2 className="section-title">Overview</h2>
                <div className="overview-cards">
                  {metrics.map(item => (
                    <div className="overview-card" key={item.id}>
                      <div className="card-label">{item.label}</div>
                      <div className="card-value">{item.value}</div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="service-summary" aria-label="Service summary">
                <h2 className="section-title">Service summary</h2>
                <div className="summary-grid">
                  <div className="summary-item">
                    <div className="s-label">Service</div>
                    <div className="s-value">{serviceSummary.service}</div>
                  </div>
                  <div className="summary-item">
                    <div className="s-label">Your Referrals</div>
                    <div className="s-value">
                      {serviceSummary.yourReferrals}
                    </div>
                  </div>
                  <div className="summary-item">
                    <div className="s-label">Active Referrals</div>
                    <div className="s-value">
                      {serviceSummary.activeReferrals}
                    </div>
                  </div>
                  <div className="summary-item">
                    <div className="s-label">Total Ref. Earnings</div>
                    <div className="s-value">
                      {serviceSummary.totalRefEarnings}
                    </div>
                  </div>
                </div>
              </section>

              <section className="share-referral" aria-label="Share referral">
                <h2 className="section-title">Refer friends and earn more</h2>
                <div className="share-row">
                  <label htmlFor="referral-link">Your Referral Link</label>
                  <input
                    id="referral-link"
                    type="text"
                    readOnly
                    value={referralLink}
                  />
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => this.onClickCopy(referralLink)}
                  >
                    Copy
                  </button>
                </div>
                <div className="share-row">
                  <label htmlFor="referral-code">Your Referral Code</label>
                  <input
                    id="referral-code"
                    type="text"
                    readOnly
                    value={referralCode}
                  />
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => this.onClickCopy(referralCode)}
                  >
                    Copy
                  </button>
                </div>
              </section>

              <section className="table-section">
                <h2 className="section-title">All referrals</h2>
                <div className="table-controls">
                  <input
                    className="search-input"
                    type="text"
                    placeholder="Name or service..."
                    aria-label="Search referrals"
                    value={searchText}
                    onChange={this.onChangeSearch}
                  />
                  <label className="sort-label" htmlFor="sort-select">
                    Sort by date:
                    <select
                      id="sort-select"
                      className="sort-select"
                      value={sortOrder}
                      onChange={this.onChangeSort}
                    >
                      <option value="desc">Newest first</option>
                      <option value="asc">Oldest first</option>
                    </select>
                  </label>
                </div>
                {this.renderReferralsList()}
              </section>
            </>
          )}
        </div>

        <footer aria-label="Footer">
          <div className="footer-inner">
            <span className="footer-brand">Go Business</span>
            <span className="footer-copyright">© 2024 Go Business</span>
            <nav className="footer-links">
              <a href="/about">About</a>
              <a href="/privacy">Privacy</a>
            </nav>
          </div>
        </footer>
      </>
    )
  }
}

export default withRouter(Home)
