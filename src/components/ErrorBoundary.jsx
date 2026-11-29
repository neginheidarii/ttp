import { Component } from 'react';
import { site } from '../content/site.js';

// Keeps a runtime error in one page from blanking the whole site.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Page crashed', error, info.componentStack);
  }

  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section className="section thanks" aria-labelledby="error-title">
        <div className="container thanks__inner">
          <h1 id="error-title" className="display-2">
            Something went wrong
          </h1>
          <p className="lede">
            This page didn't load properly. Please refresh, or email <a href={`mailto:${site.email}`}>{site.email}</a>{' '}
            if it keeps happening.
          </p>
          <div className="thanks__actions">
            <button type="button" className="btn btn--navy btn--lg" onClick={() => window.location.reload()}>
              Refresh the page
            </button>
            <a href="/" className="text-link">
              Go to the home page
            </a>
          </div>
        </div>
      </section>
    );
  }
}
