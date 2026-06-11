import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './src/App.tsx';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<App />);
}
