import {Component} from 'react'
import Cookies from 'js-cookie'
import {Redirect} from 'react-router-dom'

const url =
  'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/auth/signin'

class LoginForm extends Component {
  state = {
    email: 'admin@example.com',
    password: 'admin123',
    errorMsg: '',
  }

  onChangeEmail = e => {
    this.setState({email: e.target.value})
  }

  onChangePassword = e => {
    this.setState({password: e.target.value})
  }

  onSubmitSuccess = token => {
    console.log(` Saving token:${token.substring(0, 20)}`)
    Cookies.set('jwt_token', token, {
      expires: 30,
      path: '/',
    })
    const savedToken = Cookies.get('jwt_token')
    console.log('Token saved?', savedToken ? 'Yes' : 'No')
    const {history} = this.props
    history.replace('/')
  }

  onSubmitFailure = msg => {
    this.setState({errorMsg: msg})
  }

  handleSignIn = async () => {
    const {email, password} = this.state
    const userDetails = {email, password}
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userDetails),
    }

    try {
      const response = await fetch(url, options)
      const data = await response.json()

      console.log('Login Response:', data)

      if (response.ok === true) {
        const token = data.token || data.jwt_token || data.data?.token
        if (token) {
          this.onSubmitSuccess(token)
        } else {
          console.error(' No token found in response:', data)
          this.onSubmitFailure('No token received from server')
        }
      } else {
        const errorMsg =
          data.error_msg || data.message || 'Invalid email or password'
        this.onSubmitFailure(errorMsg)
      }
    } catch (error) {
      console.error(' Network error:', error)
      this.onSubmitFailure('Network error. Please try again.')
    }
  }

  render() {
    const {email, password, errorMsg} = this.state
    const token = Cookies.get('jwt_token')

    if (token !== undefined) {
      return <Redirect to="/" />
    }

    return (
      <div className="login-page">
        <div className="login-box">
          <h1 className="login-brand">Go Business</h1>
          <p className="login-tagline">
            Sign in to open your referral dashboard.
          </p>
          <label htmlFor="email-input">Email</label>
          <input
            type="email"
            id="email-input"
            placeholder="you@example.com"
            value={email}
            onChange={this.onChangeEmail}
          />
          <label htmlFor="password-input">Password</label>
          <input
            type="password"
            id="password-input"
            placeholder="Enter your password"
            value={password}
            onChange={this.onChangePassword}
          />
          <button
            type="button"
            className="login-btn"
            onClick={this.handleSignIn}
          >
            Sign in
          </button>
          {errorMsg && <div className="error-msg">{errorMsg}</div>}
        </div>
      </div>
    )
  }
}

export default LoginForm
