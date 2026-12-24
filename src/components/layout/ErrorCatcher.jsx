import { Component } from "react";
import Button from "@/components/ui/Button.jsx";

// Catches a mistake in the code of a page. Without it, one small mistake would leave the whole screen empty.
//   <ErrorCatcher place={location.pathname}> ... </ErrorCatcher>
// When you go to another place it tries again, so the other pages still work.
//
// This is the only class in the project: React can catch errors only with a class.

function reload() {
  window.location.reload();
}

export default class ErrorCatcher extends Component {
  constructor(props) {
    super(props);
    this.state = { broken: false };
  }

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidUpdate(before) {
    if (this.state.broken && before.place !== this.props.place) {
      this.setState({ broken: false });
    }
  }

  render() {
    if (!this.state.broken) {
      return this.props.children;
    }

    var title = "Something broke on this page";
    var text = "This is our mistake, not yours. Loading the page again often helps.";
    if (!navigator.onLine) {
      title = "This page needs the internet";
      text = "We don't have it on your device yet. Try again when you are online.";
    }

    return (
      <div role="alert" className="grid min-h-[60svh] place-items-center px-6 text-center">
        <div className="flex max-w-sm flex-col items-center">
          <h1 className="font-display text-2xl font-semibold">{title}</h1>
          <p className="mt-2 text-muted">{text}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={reload}>Load it again</Button>
            <Button href="/" variant="outline">
              Go to the front page
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
