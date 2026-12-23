import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('SkillUp UI Error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090D1F] text-[#F4F2FF] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#121833] border border-[#F43F5E]/40 p-7 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-[#F43F5E]/20 text-[#FB7185] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-[#F4F2FF]">დაფიქსირდა შეცდომა</h1>
            <p className="mt-2 text-sm text-[#B8C0E0] leading-relaxed">
              გვერდზე დროებითი ხარვეზი მოხდა. სცადე გვერდის განახლება — შენი პროგრესი შენახულია.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 min-h-[46px] px-6 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>გვერდის განახლება</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
