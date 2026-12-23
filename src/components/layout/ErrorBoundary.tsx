import { Component, type ErrorInfo, type ReactNode } from 'react';
import { translate } from '../../i18n';
import { usePrefs } from '../../store/prefsStore';

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { lang } = usePrefs.getState();
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold">{translate(lang, 'crash.title')}</h1>
          <p className="mt-3">{translate(lang, 'crash.sub')}</p>
          <button type="button" className="btn-primary mt-6" onClick={() => window.location.reload()}>
            {translate(lang, 'crash.reload')}
          </button>
        </div>
      </main>
    );
  }
}
