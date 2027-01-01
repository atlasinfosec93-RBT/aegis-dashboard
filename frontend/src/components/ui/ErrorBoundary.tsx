import { Component, ErrorInfo, ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import { Link } from 'react-router-dom'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (_error: Error, _errorInfo: ErrorInfo) => void
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', _error, _errorInfo)
    this.props.onError?.(_error, _errorInfo)
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, error: null })
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div
          className={cn(
            'glass-card p-8 text-center',
            'flex flex-col items-center justify-center gap-4',
            'min-h-[300px]'
          )}
          role="alert"
          aria-live="assertive"
        >
          <div className="w-16 h-16 rounded-full bg-aegis-danger/10 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-aegis-danger" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-heading-md font-semibold text-aegis-text-primary mb-2">
              Something went wrong
            </h2>
            <p className="text-body text-aegis-text-secondary mb-6 max-w-md">
              We encountered an unexpected error. Please try refreshing the page or
              navigate back to the dashboard.
            </p>
            {this.state.error && (
              <details className="text-left max-w-md w-full mb-4">
                <summary className="text-caption text-aegis-text-muted cursor-pointer select-none">
                  Error details
                </summary>
                <pre className="mt-2 p-3 bg-aegis-bg-tertiary rounded text-caption text-aegis-text-secondary overflow-auto max-h-40 font-mono">
                  {this.state.error.message}
                  {this.state.error.stack && `\n\n${this.state.error.stack}`}
                </pre>
              </details>
            )}
            <div className="flex items-center justify-center gap-3">
              <Button variant="primary" onClick={this.handleRetry} className="gap-2">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try Again
              </Button>
              <Link to="/" className="btn-secondary gap-2">
                <Home className="h-4 w-4" aria-hidden="true" />
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export function withErrorBoundary<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
): React.FC<P> {
  return function WithErrorBoundary(props: P) {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    )
  }
}