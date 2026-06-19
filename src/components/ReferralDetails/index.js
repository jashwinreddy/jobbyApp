import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import Header from '../Header'
import './index.css'

const BASE_URL =
  'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'

class ReferralDetails extends Component {
  state = {
    referral: null,
    loading: true,
    notFound: false,
  }

  componentDidMount() {
    this.fetchReferralById()
  }

  fetchReferralById = async () => {
    this.setState({loading: true, notFound: false})

    const {match} = this.props
    const {id} = match.params
    const token = Cookies.get('jwt_token')

    const url = `${BASE_URL}?id=${id}`
    const options = {
      method: 'GET',
      headers: {Authorization: `Bearer ${token}`},
    }

    const response = await fetch(url, options)
    const json = await response.json()

    if (response.ok !== true) {
      this.setState({notFound: true, loading: false})
      return
    }

    const {data} = json
    if (!data) {
      this.setState({notFound: true, loading: false})
      return
    }

    let found = null

    if (data.id && String(data.id) === String(id)) {
      found = data
    } else if (Array.isArray(data.referrals)) {
      found = data.referrals.find(r => String(r.id) === String(id))
    } else if (data.referrals && data.referrals.id) {
      if (String(data.referrals.id) === String(id)) {
        found = data.referrals
      }
    }

    if (!found) {
      this.setState({notFound: true, loading: false})
    } else {
      this.setState({referral: found, loading: false})
    }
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

  render() {
    const {referral, loading, notFound} = this.state

    if (loading) {
      return (
        <>
          <Header />
          <p className="loading-text">Loading referral details...</p>
        </>
      )
    }

    if (notFound || referral === null) {
      return (
        <>
          <Header />
          <div className="detail-page">
            <div className="detail-card">
              <h1>Referral not found</h1>
              <Link to="/" className="back-link">
                ← Back to dashboard
              </Link>
            </div>
          </div>
        </>
      )
    }

    return (
      <>
        <Header />
        <div className="detail-page">
          <div className="detail-card">
            <h1>Referral Details</h1>
            <h2>{referral.name}</h2>
            <ul className="detail-list">
              <li>
                <span className="d-label">Referral ID</span>
                <span className="d-value">{referral.id}</span>
              </li>
              <li>
                <span className="d-label">Service Name</span>
                <span className="d-value">{referral.serviceName}</span>
              </li>
              <li>
                <span className="d-label">Date</span>
                <span className="d-value">
                  {this.formatDate(referral.date)}
                </span>
              </li>
              <li>
                <span className="d-label">Profit</span>
                <span className="d-value">
                  {this.formatProfit(referral.profit)}
                </span>
              </li>
            </ul>
            <Link to="/" className="back-link">
              ← Back to dashboard
            </Link>
          </div>
        </div>
      </>
    )
  }
}

export default ReferralDetails
